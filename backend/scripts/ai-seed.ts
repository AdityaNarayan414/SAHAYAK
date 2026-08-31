import { PrismaClient, RiskLevel } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Tools
  await prisma.aiToolConfig.upsert({
    where: { name: 'HOSTEL_MAINTENANCE' },
    update: {},
    create: {
      name: 'HOSTEL_MAINTENANCE',
      description: 'Report a hostel maintenance issue',
      category: 'Facility',
      riskLevel: RiskLevel.LOW,
      requiresApproval: false
    }
  });

  await prisma.aiToolConfig.upsert({
    where: { name: 'SERVICE_APPLICATION' },
    update: {},
    create: {
      name: 'SERVICE_APPLICATION',
      description: 'Apply for a service',
      category: 'General',
      riskLevel: RiskLevel.MEDIUM,
      requiresApproval: true
    }
  });

  // Clear existing chunks for clean slate
  await prisma.$executeRaw`TRUNCATE TABLE "KnowledgeChunk" CASCADE;`;

  // Policies (RAG)
  const policies = [
    {
      title: 'Library Policy',
      content: 'Phones must be kept on silent in the library. Taking calls inside the reading halls is strictly prohibited. Laptops are allowed.',
      source: 'Handbook',
      version: 'v2.1'
    },
    {
      title: 'Exam Policy',
      content: 'Students without an ID card cannot give the exam unless they obtain a temporary permit from the examination section at least 1 hour before.',
      source: 'Exam Rules',
      version: 'v1.0'
    },
    {
      title: 'Lab Policy A',
      content: 'Lab 204 is accessible until 10 PM for regular students.',
      source: 'IT Dept',
      version: 'v1'
    },
    {
      title: 'Lab Policy A', // Conflict case
      content: 'Lab 204 is accessible until 12 AM for regular students.',
      source: 'IT Dept Notice',
      version: 'v2'
    }
  ];

  for (const p of policies) {
    const dummyEmbedding = Array(768).fill(0.1);
    const vecStr = `[${dummyEmbedding.join(',')}]`;
    await prisma.$executeRawUnsafe(
      `INSERT INTO "KnowledgeChunk" (id, title, content, source, version, status, "updatedAt", embedding)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, 'ACTIVE', now(), $5::vector)`,
      p.title, p.content, p.source, p.version, vecStr
    );
  }
  
  console.log("Seeded AI tools and policies");
}

main().catch(console.error).finally(() => prisma.$disconnect());
