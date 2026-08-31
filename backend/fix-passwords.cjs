const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fix() {
  await prisma.user.updateMany({
    data: { password: 'demo password' }
  });
  console.log("Updated all passwords to 'demo password'");
}

fix().catch(console.error).finally(() => prisma.$disconnect());
