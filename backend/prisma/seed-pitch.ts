import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const SUBJECT_DATA: Record<
  string,
  Array<{ subject: string; marks: number; grade: string; remarks: string }>
> = {
  '11c01': [
    { subject: 'Mathematics', marks: 95, grade: 'A+', remarks: 'Top percentile in calculus & algebra' },
    { subject: 'Physics', marks: 91, grade: 'A+', remarks: 'Strong lab and mechanics performance' },
    { subject: 'Chemistry', marks: 88, grade: 'A', remarks: 'Consistent analytical accuracy' },
    { subject: 'Computer Science', marks: 98, grade: 'A+', remarks: 'Built CGS Robotics automation module' },
    { subject: 'English', marks: 89, grade: 'A', remarks: 'Clear technical and debate writing' },
  ],
  '11c02': [
    { subject: 'Mathematics', marks: 87, grade: 'A', remarks: 'Solid problem-solving fundamentals' },
    { subject: 'Physics', marks: 84, grade: 'A', remarks: 'Active participation in lab sessions' },
    { subject: 'Chemistry', marks: 90, grade: 'A+', remarks: 'Excellent organic chemistry scores' },
    { subject: 'Computer Science', marks: 92, grade: 'A+', remarks: 'Strong full-stack project work' },
    { subject: 'English', marks: 93, grade: 'A+', remarks: 'Lead editor for school newsletter' },
  ],
  '11c03': [
    { subject: 'Mathematics', marks: 79, grade: 'B+', remarks: 'Steady improvement across unit tests' },
    { subject: 'Physics', marks: 82, grade: 'A', remarks: 'Good conceptual grasp of optics' },
    { subject: 'Chemistry', marks: 81, grade: 'A', remarks: 'Consistent practical records' },
    { subject: 'Computer Science', marks: 86, grade: 'A', remarks: 'Strong Python & SQL exercises' },
    { subject: 'English', marks: 85, grade: 'A', remarks: 'Effective presentation skills' },
  ],
  '11c04': [
    { subject: 'Mathematics', marks: 91, grade: 'A+', remarks: 'High accuracy in trigonometry' },
    { subject: 'Physics', marks: 89, grade: 'A', remarks: 'Well-structured experiment reports' },
    { subject: 'Chemistry', marks: 84, grade: 'A', remarks: 'Good stoichiometry fundamentals' },
    { subject: 'Computer Science', marks: 90, grade: 'A+', remarks: 'Consistent coding lab submissions' },
    { subject: 'English', marks: 82, grade: 'A', remarks: 'Good comprehension and essays' },
  ],
  '11c05': [
    { subject: 'Mathematics', marks: 76, grade: 'B+', remarks: 'Improving speed in problem sets' },
    { subject: 'Physics', marks: 78, grade: 'B+', remarks: 'Good teamwork in lab projects' },
    { subject: 'Chemistry', marks: 80, grade: 'A', remarks: 'Strong lab safety & titration work' },
    { subject: 'Computer Science', marks: 85, grade: 'A', remarks: 'Creative UI prototyping skills' },
    { subject: 'English', marks: 88, grade: 'A', remarks: 'Active in literary club debates' },
  ],
};

async function main() {
  console.log('🌱 Seeding CGS Hub Central Memory pitch data (idempotent)...');

  const adminPasswordHash = await bcrypt.hash('Admin@CGS2026', 10);
  const teacherPasswordHash = await bcrypt.hash('Teacher@CGS2026', 10);
  const studentPasswordHash = await bcrypt.hash('Student@CGS2026', 10);

  // 1. Seed Master Admin user
  await prisma.user.upsert({
    where: { email: 'admin@cgs.edu' },
    update: {
      loginId: 'ADM01',
      name: 'Master Admin',
      role: Role.ADMIN,
      password: adminPasswordHash,
    },
    create: {
      loginId: 'ADM01',
      email: 'admin@cgs.edu',
      password: adminPasswordHash,
      name: 'Master Admin',
      role: Role.ADMIN,
    },
  });

  // 2. Seed Teacher user (linked to existing 11-C teacher if present)
  const class11C = await prisma.class.findUnique({ where: { name: '11-C' } });
  let teacher11C = await prisma.teacher.findFirst({
    where: class11C ? { classId: class11C.id } : { email: 'teacher.11c@cgs.edu' },
  });

  if (!teacher11C) {
    teacher11C = await prisma.teacher.upsert({
      where: { email: 'teacher.11c@cgs.edu' },
      update: {
        name: 'Swarnamugi Mam',
        classId: class11C?.id ?? null,
      },
      create: {
        email: 'teacher.11c@cgs.edu',
        password: teacherPasswordHash,
        name: 'Swarnamugi Mam',
        classId: class11C?.id ?? null,
      },
    });
  }

  await prisma.user.upsert({
    where: { email: 'teacher.11c@cgs.edu' },
    update: {
      loginId: 'TCH11C',
      name: teacher11C.name,
      role: Role.TEACHER,
      teacherId: teacher11C.id,
      password: teacherPasswordHash,
    },
    create: {
      loginId: 'TCH11C',
      email: 'teacher.11c@cgs.edu',
      password: teacherPasswordHash,
      name: teacher11C.name,
      role: Role.TEACHER,
      teacherId: teacher11C.id,
    },
  });

  // 3. Seed Student users for all 40 students (11c01..11c40 -> loginId 11C01..11C40)
  const allRolls = Array.from({ length: 40 }, (_, i) => `11c${String(i + 1).padStart(2, '0')}`);
  for (const roll of allRolls) {
    const student = await prisma.student.findUnique({ where: { rollNumber: roll } });
    if (!student) continue;
    const email = `${roll}@cgs.edu`;
    const loginId = roll.toUpperCase();
    await prisma.user.upsert({
      where: { email },
      update: {
        loginId,
        name: student.name,
        role: Role.STUDENT,
        studentId: student.id,
        password: studentPasswordHash,
      },
      create: {
        loginId,
        email,
        password: studentPasswordHash,
        name: student.name,
        role: Role.STUDENT,
        studentId: student.id,
      },
    });
  }

  // 4. Seed rich demo Academics, Achievements, and Vault Items for 11c01..11c05
  const demoRolls = ['11c01', '11c02', '11c03', '11c04', '11c05'];

  for (const roll of demoRolls) {
    const student = await prisma.student.findUnique({ where: { rollNumber: roll } });
    if (!student) {
      console.warn(`⚠️ Student ${roll} not found in database — skipping student-linked seed.`);
      continue;
    }

    // Academic records ("Term 1 - 2026")
    const subjects = SUBJECT_DATA[roll] || [];
    for (const item of subjects) {
      await prisma.academicRecord.upsert({
        where: {
          studentId_term_subject: {
            studentId: student.id,
            term: 'Term 1 - 2026',
            subject: item.subject,
          },
        },
        update: {
          marks: item.marks,
          maxMarks: 100,
          grade: item.grade,
          remarks: item.remarks,
        },
        create: {
          studentId: student.id,
          term: 'Term 1 - 2026',
          subject: item.subject,
          marks: item.marks,
          maxMarks: 100,
          grade: item.grade,
          remarks: item.remarks,
        },
      });
    }

    // Achievements (idempotent check by studentId + title)
    const achievementsToSeed = [
      {
        title: 'District Science Olympiad Gold',
        category: 'Academic',
        description: `Awarded gold medal in regional STEM innovation challenge (${roll}).`,
        awardedDate: new Date('2026-08-15T00:00:00.000Z'),
        certificateUrl: `https://www.canva.com/design/cgs-${roll}-science-cert/view`,
        verifiedBy: 'Swarnamugi Mam',
      },
      {
        title: 'CGS Robotics Club Lead',
        category: 'Club',
        description: 'Co-led autonomous rover build and sensor calibration workshop.',
        awardedDate: new Date('2026-09-20T00:00:00.000Z'),
        certificateUrl: `https://docs.google.com/document/d/cgs-${roll}-robotics-badge`,
        verifiedBy: 'Master Admin',
      },
      {
        title: 'Inter-School MUN Best Delegate',
        category: 'Competition',
        description: 'Represented Class 11-C in the annual Model United Nations summit.',
        awardedDate: new Date('2026-10-12T00:00:00.000Z'),
        certificateUrl: `https://www.canva.com/design/cgs-${roll}-mun-cert/view`,
        verifiedBy: 'Master Admin',
      },
    ];

    for (const ach of achievementsToSeed) {
      const existing = await prisma.achievement.findFirst({
        where: { studentId: student.id, title: ach.title },
      });
      if (!existing) {
        await prisma.achievement.create({
          data: {
            studentId: student.id,
            ...ach,
          },
        });
      }
    }

    // Vault Items (Google Workspace + Canva Education)
    const vaultToSeed = [
      {
        title: `${roll.toUpperCase()} — Term 1 STEM Research Dossier`,
        provider: 'GOOGLE_WORKSPACE',
        url: `https://docs.google.com/document/d/cgs-${roll}-stem-dossier/edit`,
        itemType: 'DOCUMENT',
      },
      {
        title: `${roll.toUpperCase()} — Science Expo Showcase Poster`,
        provider: 'CANVA',
        url: `https://www.canva.com/design/cgs-${roll}-expo-poster/view`,
        itemType: 'DESIGN',
      },
      {
        title: `${roll.toUpperCase()} — Verified Olympiad E-Certificate`,
        provider: 'CANVA',
        url: `https://www.canva.com/design/cgs-${roll}-olympiad-cert/view`,
        itemType: 'CERTIFICATE',
      },
    ];

    for (const v of vaultToSeed) {
      const existing = await prisma.vaultItem.findFirst({
        where: { studentId: student.id, title: v.title },
      });
      if (!existing) {
        await prisma.vaultItem.create({
          data: {
            studentId: student.id,
            ...v,
          },
        });
      }
    }
  }

  // 4. Initial Audit Logs (seed only if table is empty)
  const existingLogs = await prisma.auditLog.count();
  if (existingLogs === 0) {
    await prisma.auditLog.createMany({
      data: [
        {
          actorEmail: 'teacher.11c@cgs.edu',
          actorRole: Role.TEACHER,
          appSource: 'ATTENDANCE',
          action: 'MARK_ATTENDANCE',
          targetType: 'Class',
          targetId: '11-C',
          summary: 'Recorded daily attendance for Class 11-C (40 students).',
        },
        {
          actorEmail: '11c01@cgs.edu',
          actorRole: Role.STUDENT,
          appSource: 'PORTFOLIO',
          action: 'ADD_VAULT_ITEM',
          targetType: 'Student',
          targetId: '11c01',
          summary: 'Linked Google Workspace STEM Research Dossier to student vault.',
        },
        {
          actorEmail: 'admin@cgs.edu',
          actorRole: Role.ADMIN,
          appSource: 'ADMIN_HUB',
          action: 'UPDATE_MARKS',
          targetType: 'Student',
          targetId: '11c01',
          summary: 'Published Term 1 - 2026 academic records for Class 11-C.',
        },
        {
          actorEmail: '11c02@cgs.edu',
          actorRole: Role.STUDENT,
          appSource: 'PORTFOLIO',
          action: 'ADD_ACHIEVEMENT',
          targetType: 'Student',
          targetId: '11c02',
          summary: 'Added District Science Olympiad Gold achievement.',
        },
      ],
    });
  }

  console.log('✅ CGS Hub Central Memory pitch seed completed successfully.');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
