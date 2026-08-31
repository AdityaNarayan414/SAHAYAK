import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const users = [
    { email: 'std001@example.com', name: 'Student User', role: Role.STUDENT, password: 'Password123!' },
    { email: 'stf001@example.com', name: 'Staff User', role: Role.STAFF, password: 'Password123!' },
    { email: 'adm001@example.com', name: 'Admin User', role: Role.ADMIN, password: 'Password123!' },
  ];

  for (const u of users) {
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    if (!existing) {
      await prisma.user.create({
        data: {
          email: u.email,
          name: u.name,
          role: u.role,
          password: u.password, // In real app passwords are hashed; seed uses raw for simplicity
        },
      });
      console.log(`Created ${u.role} user: ${u.email}`);
    } else {
      console.log(`${u.role} user already exists: ${u.email}`);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
