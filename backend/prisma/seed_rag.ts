import { PrismaClient } from '@prisma/client';
import { GoogleGenAI } from '@google/genai';

const prisma = new PrismaClient();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const policies = [
  {
    title: 'Library Rules',
    content: 'Phones must be kept on silent in the library. Taking calls inside the reading halls is strictly prohibited. Maximum 2 books can be issued at a time.',
    source: 'Library Policy v2.1'
  },
  {
    title: 'Bonafide Certificate',
    content: 'A bonafide certificate can be requested through the SAHAYAK portal. The student must have cleared all pending dues and must upload a valid fee receipt of the current semester.',
    source: 'Student Handbook 2026'
  },
  {
    title: 'Hostel Maintenance',
    content: 'Hostel maintenance requests regarding electrical or plumbing issues should be raised via the portal. The SLA for normal issues is 48 hours.',
    source: 'Hostel Guidelines 2025'
  }
];

async function seed() {
  console.log('Seeding KnowledgeChunks...');
  for (const policy of policies) {
    const embedRes = await ai.models.embedContent({
      model: 'text-embedding-004',
      contents: policy.content
    });
    const embedding = embedRes.embeddings?.[0]?.values;
    
    if (embedding) {
      await prisma.$executeRaw`
        INSERT INTO "KnowledgeChunk" (id, title, content, source, version, status, embedding, "updatedAt")
        VALUES (gen_random_uuid(), ${policy.title}, ${policy.content}, ${policy.source}, '1.0', 'ACTIVE', ${embedding}::vector, NOW())
      `;
      console.log(`Inserted chunk: ${policy.title}`);
    }
  }
  console.log('Seeding complete.');
}

seed().catch(console.error).finally(() => prisma.$disconnect());
