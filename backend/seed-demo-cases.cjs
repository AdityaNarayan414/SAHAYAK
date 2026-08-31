const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seed() {
  console.log("Starting DB seed...");

  // 1. Ensure basic services exist
  const services = [
    { id: 'srv-railway', name: 'Railway Bonafide Certificate', category: 'CERTIFICATES', department: 'Student Section', description: 'For railway concession' },
    { id: 'srv-bonafide', name: 'Bonafide Certificate', category: 'CERTIFICATES', department: 'Student Section', description: 'General bonafide' },
    { id: 'srv-maintenance', name: 'Hostel Maintenance', category: 'MAINTENANCE', department: 'Facilities', description: 'Hostel issues' },
    { id: 'srv-idcard', name: 'Replacement ID Card', category: 'ADMINISTRATION', department: 'Security', description: 'Lost ID card' },
    { id: 'srv-library', name: 'Library Service', category: 'LIBRARY', department: 'Library', description: 'Library issues' },
    { id: 'srv-fee', name: 'Fee Payment Issue', category: 'FINANCE', department: 'Accounts', description: 'Fee related' },
    { id: 'srv-doc', name: 'Document Verification', category: 'ADMINISTRATION', department: 'Student Section', description: 'Verify docs' },
  ];

  for (const s of services) {
    await prisma.service.upsert({
      where: { id: s.id },
      update: {},
      create: s
    });
  }

  // 2. Ensure Users STD001 and STF001 exist
  let student = await prisma.user.findFirst({ where: { email: 'std001@institution.edu' }});
  if (!student) {
    student = await prisma.user.create({
      data: {
        email: 'std001@institution.edu', password: 'password', role: 'STUDENT', name: 'Student STD001', department: 'General', studentId: 'STD001'
      }
    });
  }

  let staff = await prisma.user.findFirst({ where: { email: 'stf001@institution.edu' }});
  if (!staff) {
    staff = await prisma.user.create({
      data: {
        email: 'stf001@institution.edu', password: 'password', role: 'STAFF', name: 'Staff STF001', department: 'Student Section'
      }
    });
  }

  // 3. Create Requests for STD001
  console.log("Creating requests for STD001...");
  const requests = [
    { serviceId: 'srv-railway', status: 'COMPLETED', formData: { purpose: 'Railway concession' } },
    { serviceId: 'srv-bonafide', status: 'APPROVED', formData: { purpose: 'Internship' } },
    { serviceId: 'srv-maintenance', status: 'PENDING_APPROVAL', formData: { location: 'Boys Hostel 4', room: '401', issue: 'Fan not working' } },
    { serviceId: 'srv-idcard', status: 'SUBMITTED', formData: { issue: 'Lost ID card' } },
    { serviceId: 'srv-library', status: 'COMPLETED', formData: { query: 'Timing issue' } },
    { serviceId: 'srv-fee', status: 'REJECTED', formData: { issue: 'Payment deducted but receipt not generated' } },
    { serviceId: 'srv-bonafide', status: 'APPROVED', formData: { purpose: 'General proof' } },
    { serviceId: 'srv-maintenance', status: 'SUBMITTED', formData: { location: 'Hostel', issue: 'Room light not working' } },
    { serviceId: 'srv-doc', status: 'PENDING_APPROVAL', formData: { docType: 'Previous marksheet' } },
    { serviceId: 'srv-railway', status: 'SUBMITTED', formData: { purpose: 'Monthly pass' } },
  ];

  for (const r of requests) {
    const req = await prisma.request.create({
      data: {
        userId: student.id,
        serviceId: r.serviceId,
        status: r.status,
        formData: r.formData
      }
    });
    
    // Create corresponding tasks for STAFF for relevant statuses
    if (['PENDING_APPROVAL', 'SUBMITTED', 'APPROVED', 'REJECTED', 'COMPLETED'].includes(r.status)) {
      let taskStatus = 'PENDING';
      if (r.status === 'COMPLETED') taskStatus = 'COMPLETED';
      if (r.status === 'APPROVED') taskStatus = 'IN_PROGRESS';
      if (r.status === 'REJECTED') taskStatus = 'CANCELLED';

      await prisma.task.create({
        data: {
          requestId: req.id,
          title: `Process ${r.serviceId} for ${student.name}`,
          description: JSON.stringify(r.formData),
          assignedToId: staff.id,
          department: 'Student Section',
          status: taskStatus
        }
      });
    }
  }

  console.log("Demo data seeded successfully.");
}

seed().catch(console.error).finally(() => prisma.$disconnect());
