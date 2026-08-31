const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function read() {
  const users = await prisma.user.findMany();
  console.log(users.map(u => `${u.email} : ${u.password}`));
}
read().catch(console.error).finally(() => prisma.$disconnect());
