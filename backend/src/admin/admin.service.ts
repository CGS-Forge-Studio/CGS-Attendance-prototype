import { Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { calculateAttendanceSummary } from '../common/attendance-summary.helper';
import { UpsertAcademicRecordDto } from './dto/upsert-academic-record.dto';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const [totalStudents, totalClasses, totalAchievements, academicRecords, todayAttendances] =
      await Promise.all([
        this.prisma.student.count(),
        this.prisma.class.count(),
        this.prisma.achievement.count(),
        this.prisma.academicRecord.findMany({
          select: { marks: true, maxMarks: true },
        }),
        this.prisma.attendance.findMany({
          where: {
            date: new Date(new Date().toISOString().split('T')[0] + 'T00:00:00.000Z'),
          },
          select: { status: true },
        }),
      ]);

    const todaySummary = calculateAttendanceSummary(todayAttendances);

    let averageAcademicPercentage = 0;
    if (academicRecords.length > 0) {
      const totalPct = academicRecords.reduce((sum, rec) => {
        const max = rec.maxMarks > 0 ? rec.maxMarks : 100;
        return sum + (rec.marks / max) * 100;
      }, 0);
      averageAcademicPercentage = Number((totalPct / academicRecords.length).toFixed(1));
    }

    return {
      totalStudents,
      totalClasses,
      todaysAttendancePercentage: todaySummary.percentage,
      averageAcademicPercentage,
      totalAchievements,
    };
  }

  async searchStudents(q?: string) {
    const query = (q || '').trim();
    const students = await this.prisma.student.findMany({
      where: query
        ? {
            OR: [
              { rollNumber: { contains: query, mode: 'insensitive' } },
              { name: { contains: query, mode: 'insensitive' } },
            ],
          }
        : undefined,
      include: {
        class: { select: { name: true } },
        attendance: { select: { status: true } },
        _count: { select: { achievements: true } },
      },
      orderBy: { rollNumber: 'asc' },
      take: 50,
    });

    return students.map((s) => {
      const summary = calculateAttendanceSummary(s.attendance);
      return {
        id: s.id,
        rollNumber: s.rollNumber,
        name: s.name,
        className: s.class?.name ?? '11-C',
        attendancePercentage: summary.percentage,
        achievementCount: s._count.achievements,
      };
    });
  }

  async getReport360(rollNumber: string) {
    const student = await this.prisma.student.findFirst({
      where: {
        rollNumber: {
          equals: rollNumber.trim(),
          mode: 'insensitive',
        },
      },
      include: {
        class: true,
        attendance: {
          orderBy: { date: 'desc' },
        },
        academicRecords: {
          orderBy: [{ term: 'asc' }, { subject: 'asc' }],
        },
        achievements: {
          orderBy: { awardedDate: 'desc' },
        },
        vaultItems: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!student) {
      throw new NotFoundException(`Student "${rollNumber}" not found.`);
    }

    const attendanceSummary = calculateAttendanceSummary(student.attendance);

    let averageAcademicPercentage = 0;
    if (student.academicRecords.length > 0) {
      const totalPct = student.academicRecords.reduce((sum, rec) => {
        const max = rec.maxMarks > 0 ? rec.maxMarks : 100;
        return sum + (rec.marks / max) * 100;
      }, 0);
      averageAcademicPercentage = Number((totalPct / student.academicRecords.length).toFixed(1));
    }

    return {
      student: {
        id: student.id,
        rollNumber: student.rollNumber,
        name: student.name,
        className: student.class?.name ?? '11-C',
      },
      attendanceSummary,
      fullAttendanceHistory: student.attendance.map((a) => ({
        id: a.id,
        date: a.date.toISOString().split('T')[0],
        status: a.status,
        updatedAt: a.updatedAt.toISOString(),
      })),
      academicRecords: student.academicRecords,
      averageAcademicPercentage,
      achievements: student.achievements.map((ach) => ({
        ...ach,
        awardedDate: ach.awardedDate.toISOString().split('T')[0],
      })),
      vaultItems: student.vaultItems,
    };
  }

  async upsertAcademicRecord(rollNumber: string, dto: UpsertAcademicRecordDto) {
    const student = await this.prisma.student.findFirst({
      where: {
        rollNumber: {
          equals: rollNumber.trim(),
          mode: 'insensitive',
        },
      },
    });

    if (!student) {
      throw new NotFoundException(`Student "${rollNumber}" not found.`);
    }

    const record = await this.prisma.academicRecord.upsert({
      where: {
        studentId_term_subject: {
          studentId: student.id,
          term: dto.term.trim(),
          subject: dto.subject.trim(),
        },
      },
      update: {
        marks: dto.marks,
        maxMarks: dto.maxMarks ?? 100,
        grade: dto.grade?.trim() ?? null,
        remarks: dto.remarks?.trim() ?? null,
      },
      create: {
        studentId: student.id,
        term: dto.term.trim(),
        subject: dto.subject.trim(),
        marks: dto.marks,
        maxMarks: dto.maxMarks ?? 100,
        grade: dto.grade?.trim() ?? null,
        remarks: dto.remarks?.trim() ?? null,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: 'admin@cgs.edu',
        actorRole: Role.ADMIN,
        appSource: 'ADMIN_HUB',
        action: 'UPDATE_MARKS',
        targetType: 'Student',
        targetId: student.rollNumber,
        summary: `Updated ${record.subject} (${record.term}) marks to ${record.marks}/${record.maxMarks} for ${student.rollNumber}.`,
      },
    });

    return record;
  }

  async getAuditLogs(limit = 25) {
    const safeLimit = Math.min(Math.max(Number(limit) || 25, 1), 100);
    return this.prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: safeLimit,
    });
  }
}
