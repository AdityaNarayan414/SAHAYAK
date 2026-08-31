const { PrismaClient } = require('@prisma/client');
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

const prisma = new PrismaClient();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const policies = [
  {
    title: "Library Policy",
    content: `POLICY: Library Policy
STATUS: ACTIVE
CATEGORY: LIBRARY

RULES:

RULE 1 — LIBRARY CLOSING TIME
IF: User asks when the library closes
THEN: ANSWER: "The library closes at 8 PM today."

RULE 2 — LIBRARY OPENING TIME
IF: User asks when the library opens
THEN: ANSWER: "The library opens at 8 AM."

RULE 3 — WEEKEND
IF: User asks whether the library is open on Saturday/Sunday
THEN: ANSWER: "The library is open from 10 AM to 4 PM on weekends."

RULE 4 — HOLIDAY
IF: Today is an institutional holiday
THEN: Library is CLOSED unless a specific notice says otherwise.

RULE 5 — BOOK ISSUE
IF: Student wants to issue a book
THEN: 
Check student eligibility. 
Check borrowing limit (Max 3 books). 
If eligible -> allow. Otherwise -> explain restriction.

RULE 6 — BOOK RETURN
IF: Student asks about return period
THEN: Return permitted borrowing duration is 14 days.

RULE 7 — FINE
IF: Student asks about late-return fine
THEN: Fine is Rs. 10 per day after the due date.

RULE 8 — LIBRARY COMPLAINT
IF: Student reports a library problem
THEN: Create a library-related service request.

RULE 9 — UNKNOWN INFORMATION
IF: Required information is not present in the policy
THEN: DO NOT GUESS. Tell the student that the information cannot currently be verified.`,
    source: "Library Administration",
    version: "v2.0"
  },
  {
    title: "Railway Bonafide Policy",
    content: `POLICY: Railway Bonafide Certificate
STATUS: ACTIVE
CATEGORY: CERTIFICATES

RULE 1 — IDENTIFY SERVICE
IF: User says "I need railway bonafide" OR "I want railway certificate" OR "I need railway concession bonafide"
THEN: Identify service = RAILWAY_BONAFIDE.

RULE 2 — ELIGIBILITY
IF: User requests railway bonafide
THEN: Check authenticated student profile. Check active enrollment. If eligible -> continue. If not eligible -> stop and explain.

RULE 3 — REQUIRED INFORMATION
IF: Required student information is missing
THEN: Ask only for the missing information.

RULE 4 — REQUIRED DOCUMENTS
IF: Required document is missing
THEN: Ask student to upload it.

RULE 5 — REQUEST CREATION
IF: Eligibility = TRUE AND required information = COMPLETE AND required documents = COMPLETE
THEN: Create Railway Bonafide ServiceRequest.

RULE 6 — APPROVAL
IF: Railway Bonafide requires approval
THEN: Create approval task. Do not mark the request as completed. Wait for authorized staff/admin decision.

RULE 7 — APPROVED
IF: Authorized person approves
THEN: Execute certificate issuance. Update request. Notify student. Create audit log.

RULE 8 — REJECTED
IF: Authorized person rejects
THEN: Store rejection reason. Notify student. Do not execute certificate issuance.

RULE 9 — SIGNATURE
IF: User asks "Who signs railway bonafide?"
THEN: ANSWER: "The Dean of Student Affairs signs the Railway Bonafide certificate."

RULE 10 — UNKNOWN
IF: Signature authority is not defined
THEN: Say: "I couldn't verify the authorized signature from the available institutional policy." DO NOT INVENT A SIGNATORY.`,
    source: "Student Section",
    version: "v1.5"
  },
  {
    title: "College Working-Day Policy",
    content: `POLICY: College / Working-Day Policy
STATUS: ACTIVE
CATEGORY: CALENDAR

RULE 1
IF user asks: "Is college open today?"
THEN: Check Current date, Academic calendar, Holiday calendar, Current closure notices, Emergency notices.
IF an active closure/holiday applies: ANSWER = College is closed.
IF a valid working-day rule applies: ANSWER = College is open.
IF sources conflict: Detect conflict and ask for verification.
IF no reliable source exists: DO NOT GUESS.`,
    source: "Administration",
    version: "v1.1"
  },
  {
    title: "Maintenance Policy",
    content: `POLICY: Maintenance Policy
STATUS: ACTIVE
CATEGORY: MAINTENANCE

IF: Student says "projector is not working" or similar maintenance issue
THEN:
Identify category = MAINTENANCE
Identify issue = PROJECTOR (or specific equipment)
Ask for location if missing
Check whether student already provided location
Create maintenance request
Assign to configured department/staff (Facilities Management)
Generate request ID
Notify student
Record audit event`,
    source: "Facilities Management",
    version: "v1.0"
  },
  {
    title: "Lab Booking Policy",
    content: `POLICY: Lab Booking Policy
STATUS: ACTIVE
CATEGORY: FACILITIES

IF: Student asks "Book Lab 204 tomorrow from 2 PM to 4 PM" or similar
THEN:
Identify LAB_BOOKING
Check student eligibility
Check booking policy
Check lab availability
Check booking restrictions
Check whether approval is required

IF approval NOT required: Create booking.
IF approval IS required: Create pending approval request.
IF slot unavailable: Do not create false booking. Tell student the slot is unavailable. Offer permitted alternatives if system supports them.`,
    source: "Lab Administration",
    version: "v1.0"
  }
];

async function seed() {
  console.log("Seeding policies...");
  // Clear existing to avoid duplicates during test
  await prisma.knowledgeChunk.deleteMany({});
  console.log("Cleared existing KnowledgeChunks.");

  for (const policy of policies) {
    console.log(`Embedding ${policy.title}...`);
    const embeddingResp = await ai.models.embedContent({
      model: 'gemini-embedding-2',
      contents: policy.content,
      config: { outputDimensionality: 768 }
    });
    
    const embedding = embeddingResp.embeddings[0].values;
    const formattedEmbedding = `[${embedding.join(',')}]`;

    await prisma.$executeRawUnsafe(
      `INSERT INTO "KnowledgeChunk" (id, title, content, source, version, status, embedding, "createdAt", "updatedAt") 
       VALUES (gen_random_uuid(), $1, $2, $3, $4, 'ACTIVE', $5::vector, NOW(), NOW())`,
      policy.title,
      policy.content,
      policy.source,
      policy.version,
      formattedEmbedding
    );
    console.log(`Inserted ${policy.title}.`);
  }
  console.log("Done.");
}

seed().catch(console.error).finally(() => prisma.$disconnect());
