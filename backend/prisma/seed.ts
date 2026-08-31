import { PrismaClient, Role, RequestStatus, RiskLevel } from '@prisma/client';
import * as crypto from 'crypto';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting comprehensive database seeding...');

  const mockHashedPassword = await bcrypt.hash('demo password', 10);

  // 1. Seed Administrator (ADM001)
  const admin = await prisma.user.upsert({
    where: { email: 'adm001@institution.edu' },
    update: { password: mockHashedPassword, isActivated: true },
    create: {
      email: 'adm001@institution.edu',
      password: mockHashedPassword,
      name: 'System Administrator',
      role: Role.ADMIN,
      isActivated: true,
    },
  });
  console.log(`Created Admin: ADM001`);

  // 2. Seed Students (STD001 - STD800)
  console.log('Seeding 20 demo students for Admin panel testing...');
  const studentCreates = [];
  for (let i = 1; i <= 20; i++) {
    const stdId = `STD${i.toString().padStart(3, '0')}`;
    studentCreates.push({
      email: `${stdId.toLowerCase()}@institution.edu`,
      password: mockHashedPassword,
      name: `Student ${i}`,
      role: Role.STUDENT,
      studentId: stdId,
      department: i % 2 === 0 ? 'Computer Science' : 'Electronics',
      isActivated: false,
    });
  }
  for (const s of studentCreates) {
    await prisma.user.upsert({
      where: { email: s.email },
      update: { department: s.department, password: s.password, isActivated: false },
      create: s,
    });
  }
  console.log(`Seeded demo students.`);

  // 3. Seed Staff (STF001 - STF100)
  console.log('Seeding 10 demo staff members...');
  const staffCreates = [];
  for (let i = 1; i <= 10; i++) {
    const stfId = `STF${i.toString().padStart(3, '0')}`;
    staffCreates.push({
      email: `${stfId.toLowerCase()}@institution.edu`,
      password: mockHashedPassword,
      name: `Faculty Member ${i}`,
      role: Role.STAFF,
      department: i % 2 === 0 ? 'Administration' : 'Student Section',
      isActivated: false,
    });
  }
  for (const s of staffCreates) {
    await prisma.user.upsert({
      where: { email: s.email },
      update: { department: s.department, password: s.password, isActivated: false },
      create: s,
    });
  }
  console.log(`Seeded demo staff.`);

  // 4. Seed Base Services
  const services = [
    { id: 'srv_bonafide', name: 'Bonafide Certificate', description: 'Official enrollment proof', category: 'CERTIFICATES', riskLevel: RiskLevel.LOW },
    { id: 'srv_railway', name: 'Railway Bonafide Certificate', description: 'For railway concession', category: 'CERTIFICATES', riskLevel: RiskLevel.LOW },
    { id: 'srv_maintenance', name: 'Maintenance Complaint', description: 'Report infrastructure issues', category: 'MAINTENANCE', riskLevel: RiskLevel.LOW },
    { id: 'srv_lab', name: 'Lab Booking', description: 'Reserve computer or physics lab', category: 'FACILITIES', riskLevel: RiskLevel.MEDIUM },
    { id: 'srv_character', name: 'Character Certificate', description: 'Official character proof', category: 'CERTIFICATES', riskLevel: RiskLevel.LOW },
    { id: 'srv_study', name: 'Study Certificate', description: 'Study proof', category: 'CERTIFICATES', riskLevel: RiskLevel.LOW },
    { id: 'srv_internship', name: 'Internship NOC', description: 'NOC for internship', category: 'ACADEMIC', riskLevel: RiskLevel.MEDIUM },
    { id: 'srv_leave', name: 'Leave Request', description: 'Apply for leave', category: 'ACADEMIC', riskLevel: RiskLevel.LOW },
    { id: 'srv_hostel', name: 'Hostel Complaint', description: 'Hostel related issues', category: 'MAINTENANCE', riskLevel: RiskLevel.LOW },
    { id: 'srv_library', name: 'Library Service', description: 'Library issues', category: 'LIBRARY', riskLevel: RiskLevel.LOW },
    { id: 'srv_transcript', name: 'Transcript Request', description: 'Request transcripts', category: 'ACADEMIC', riskLevel: RiskLevel.HIGH },
    { id: 'srv_docverify', name: 'Document Verification', description: 'Verify docs', category: 'ADMINISTRATION', riskLevel: RiskLevel.MEDIUM },
    { id: 'srv_idcard', name: 'ID Card Request', description: 'Replacement ID card', category: 'ADMINISTRATION', riskLevel: RiskLevel.LOW },
    { id: 'srv_grievance', name: 'Grievance Submission', description: 'Submit grievance', category: 'ADMINISTRATION', riskLevel: RiskLevel.HIGH },
    { id: 'srv_exam', name: 'Examination/Revaluation Request', description: 'Exam reval', category: 'ACADEMIC', riskLevel: RiskLevel.MEDIUM },
  ];

  for (const s of services) {
    await prisma.service.upsert({
      where: { id: s.id },
      update: { name: s.name, category: s.category, description: s.description, riskLevel: s.riskLevel },
      create: {
        id: s.id,
        name: s.name,
        description: s.description,
        category: s.category,
        department: 'Student Section',
        processingDays: 3,
        status: 'AVAILABLE',
        riskLevel: s.riskLevel,
      },
    });
  }
  console.log('Created 15 Institutional Services.');

  // 5. Seed Knowledge / RAG Base
  const policies = [
    { id: 'pol_library', title: 'Library Policy (DEMO)', content: 'The library is open from 8 AM to 8 PM on weekdays. Closed on Sundays.', source: 'Library Dept' },
    { id: 'pol_railway', title: 'Railway Bonafide Policy (DEMO)', content: 'Students must submit a valid fee receipt and old railway pass to get a new railway concession.', source: 'Student Section' },
    { id: 'pol_calendar', title: 'Academic Calendar (DEMO)', content: 'College is open from Monday to Saturday. Sunday is a holiday.', source: 'Admin' },
  ];
  for (const p of policies) {
    // Generate a dummy embedding vector for the demo record if pgvector is enabled, but skip for simplicity in upsert
    // Just seed without embedding or mock it.
    const exists = await prisma.knowledgeChunk.findFirst({ where: { title: p.title } });
    if (!exists) {
      await prisma.knowledgeChunk.create({
        data: {
          id: p.id,
          title: p.title,
          content: p.content,
          source: p.source,
          status: 'ACTIVE'
        }
      });
    }
  }
  console.log('Seeded Knowledge Chunks (Policies).');

  // 6. Seed Workflows
  const workflows = [
    { serviceId: 'srv_railway', name: 'Railway Bonafide Workflow', stages: [{ order: 1, role: Role.STAFF }] },
    { serviceId: 'srv_maintenance', name: 'Maintenance Workflow', stages: [{ order: 1, role: Role.STAFF }] },
  ];
  for (const w of workflows) {
    await prisma.approvalWorkflow.upsert({
      where: { serviceId: w.serviceId },
      update: { name: w.name },
      create: {
        serviceId: w.serviceId,
        name: w.name,
        status: true,
        stages: {
          create: w.stages.map(s => ({ stepOrder: s.order, role: s.role, department: 'Student Section' }))
        }
      }
    });
  }
  console.log('Seeded Approval Workflows.');

  // 7. Seed Requests, Tasks, and Audit Logs
  const student1 = await prisma.user.findFirst({ where: { email: 'std001@institution.edu' } });
  const staff1 = await prisma.user.findFirst({ where: { email: 'stf001@institution.edu' } });

  if (student1 && staff1) {
    const requests = [
      { id: 'req_1', serviceId: 'srv_railway', status: RequestStatus.PENDING_APPROVAL },
      { id: 'req_2', serviceId: 'srv_bonafide', status: RequestStatus.COMPLETED },
      { id: 'req_3', serviceId: 'srv_maintenance', status: RequestStatus.SUBMITTED },
      { id: 'req_4', serviceId: 'srv_lab', status: RequestStatus.REJECTED },
    ];
    for (const r of requests) {
      const exists = await prisma.request.findUnique({ where: { id: r.id } });
      if (!exists) {
        await prisma.request.create({
          data: {
            id: r.id,
            userId: student1.id,
            serviceId: r.serviceId,
            status: r.status,
            formData: { demo: true },
            tasks: {
              create: {
                title: `Task for ${r.serviceId}`,
                department: 'Student Section',
                assignedToId: staff1.id,
                status: r.status === 'COMPLETED' ? 'COMPLETED' : 'PENDING'
              }
            }
          }
        });
        await prisma.auditLog.create({
          data: {
            actorId: student1.id,
            actorRole: Role.STUDENT,
            action: 'CREATED_REQUEST',
            resourceType: 'Request',
            resourceId: r.id,
            result: 'SUCCESS'
          }
        });
        await prisma.notification.create({
          data: {
            recipientId: staff1.id,
            type: 'NEW_REQUEST',
            message: `New request ${r.id} submitted.`,
            requestId: r.id
          }
        });
      }
    }
    console.log('Seeded Requests, Tasks, Notifications, and AuditLogs.');
  }

  // 8. Seed System Settings
  const settings = [
    { key: 'institution_name', value: 'SAHAYAK AI University' },
    { key: 'ai_assistant_enabled', value: 'true' },
    { key: 'maintenance_mode', value: 'false' },
  ];
  for (const s of settings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: { key: s.key, value: s.value, description: 'Demo setting' }
    });
  }
  console.log('Seeded System Settings.');

  console.log('✅ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
