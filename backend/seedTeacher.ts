import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('teacher123', 10);

  const teacher = await prisma.user.upsert({
    where: { email: 'test-teacher@school.edu' },
    update: { password: hashedPassword, role: 'TEACHER' },
    create: {
      email: 'test-teacher@school.edu',
      name: 'Demo Teacher',
      password: hashedPassword,
      role: 'TEACHER',
    },
  });

  console.log('Teacher created:', teacher.email);
}

main().finally(() => prisma.$disconnect());
