import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { calculateAttendanceSummary } from '../common/attendance-summary.helper';
import { CreateAchievementDto } from './dto/create-achievement.dto';
import { CreateVaultItemDto } from './dto/create-vault-item.dto';

export interface AuthenticatedActor {
  email: string;
  role: Role;
  rollNumber?: string | null;
}

@Injectable()
export class PortfolioService {
  constructor(private readonly prisma: PrismaService) {}

  private async findStudentByRoll(rollNumber: string) {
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

    return student;
  }

  private assertOwnershipOrStaff(actor: AuthenticatedActor, studentRollNumber: string) {
    if (actor.role === Role.ADMIN || actor.role === Role.TEACHER) {
      return;
    }
    if (
      actor.role === Role.STUDENT &&
      actor.rollNumber &&
      actor.rollNumber.toLowerCase() === studentRollNumber.toLowerCase()
    ) {
      return;
    }
    throw new ForbiddenException('You do not have permission to modify this student portfolio.');
  }

  async getPortfolio(rollNumber: string) {
    const student = await this.findStudentByRoll(rollNumber);
    const attendanceSummary = calculateAttendanceSummary(student.attendance);

    const recentAttendance = student.attendance.slice(0, 14).map((a) => ({
      id: a.id,
      date: a.date.toISOString().split('T')[0],
      status: a.status,
      updatedAt: a.updatedAt.toISOString(),
    }));

    return {
      student: {
        id: student.id,
        rollNumber: student.rollNumber,
        name: student.name,
        className: student.class?.name ?? '11-C',
      },
      attendanceSummary,
      recentAttendance,
      academicRecords: student.academicRecords,
      achievements: student.achievements.map((ach) => ({
        ...ach,
        awardedDate: ach.awardedDate.toISOString().split('T')[0],
      })),
      vaultItems: student.vaultItems,
    };
  }

  async addAchievement(rollNumber: string, dto: CreateAchievementDto, actor: AuthenticatedActor) {
    const student = await this.findStudentByRoll(rollNumber);
    this.assertOwnershipOrStaff(actor, student.rollNumber);

    const achievement = await this.prisma.achievement.create({
      data: {
        studentId: student.id,
        title: dto.title.trim(),
        category: dto.category.trim(),
        description: dto.description?.trim() ?? null,
        awardedDate: new Date(dto.awardedDate),
        certificateUrl: dto.certificateUrl?.trim() ?? null,
        verifiedBy: dto.verifiedBy?.trim() ?? null,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: actor.email,
        actorRole: actor.role,
        appSource: 'PORTFOLIO',
        action: 'ADD_ACHIEVEMENT',
        targetType: 'Student',
        targetId: student.rollNumber,
        summary: `Added achievement "${achievement.title}" for ${student.rollNumber}.`,
      },
    });

    return {
      ...achievement,
      awardedDate: achievement.awardedDate.toISOString().split('T')[0],
    };
  }

  async addVaultItem(rollNumber: string, dto: CreateVaultItemDto, actor: AuthenticatedActor) {
    const student = await this.findStudentByRoll(rollNumber);
    this.assertOwnershipOrStaff(actor, student.rollNumber);

    const vaultItem = await this.prisma.vaultItem.create({
      data: {
        studentId: student.id,
        title: dto.title.trim(),
        provider: dto.provider.trim(),
        url: dto.url.trim(),
        itemType: dto.itemType.trim(),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: actor.email,
        actorRole: actor.role,
        appSource: 'PORTFOLIO',
        action: 'ADD_VAULT_ITEM',
        targetType: 'Student',
        targetId: student.rollNumber,
        summary: `Added ${vaultItem.provider} ${vaultItem.itemType.toLowerCase()} "${vaultItem.title}" for ${student.rollNumber}.`,
      },
    });

    return vaultItem;
  }

  async deleteAchievement(rollNumber: string, achievementId: number, actor: AuthenticatedActor) {
    const student = await this.findStudentByRoll(rollNumber);
    this.assertOwnershipOrStaff(actor, student.rollNumber);

    const existing = await this.prisma.achievement.findFirst({
      where: { id: achievementId, studentId: student.id },
    });
    if (!existing) {
      throw new NotFoundException(`Achievement #${achievementId} not found for ${student.rollNumber}.`);
    }

    await this.prisma.achievement.delete({ where: { id: existing.id } });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: actor.email,
        actorRole: actor.role,
        appSource: 'PORTFOLIO',
        action: 'DELETE_ACHIEVEMENT',
        targetType: 'Student',
        targetId: student.rollNumber,
        summary: `Deleted achievement "${existing.title}" for ${student.rollNumber}.`,
      },
    });

    return { success: true, deletedId: existing.id };
  }

  async deleteVaultItem(rollNumber: string, vaultItemId: number, actor: AuthenticatedActor) {
    const student = await this.findStudentByRoll(rollNumber);
    this.assertOwnershipOrStaff(actor, student.rollNumber);

    const existing = await this.prisma.vaultItem.findFirst({
      where: { id: vaultItemId, studentId: student.id },
    });
    if (!existing) {
      throw new NotFoundException(`Vault item #${vaultItemId} not found for ${student.rollNumber}.`);
    }

    await this.prisma.vaultItem.delete({ where: { id: existing.id } });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: actor.email,
        actorRole: actor.role,
        appSource: 'PORTFOLIO',
        action: 'DELETE_VAULT_ITEM',
        targetType: 'Student',
        targetId: student.rollNumber,
        summary: `Deleted ${existing.provider} ${existing.itemType.toLowerCase()} "${existing.title}" for ${student.rollNumber}.`,
      },
    });

    return { success: true, deletedId: existing.id };
  }
}
