import { Injectable, ForbiddenException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { RequestStatus, Role, RiskLevel } from '@prisma/client';

export interface UpdateRequestStatusDto {
  status: RequestStatus;
  comment?: string;
  rejectionReason?: string;
}

@Injectable()
export class RequestsService {
  constructor(private prisma: PrismaService) {}

  async getDepartmentStats(department: string) {
    const pendingApprovals = await this.prisma.request.count({
      where: { service: { department }, status: 'PENDING_APPROVAL' }
    });
    const assignedRequests = await this.prisma.request.count({
      where: { service: { department }, status: { notIn: ['COMPLETED', 'REJECTED', 'CANCELLED'] } }
    });
    const overdueTasks = await this.prisma.task.count({
      where: { department, status: { notIn: ['COMPLETED', 'CANCELLED'] }, dueDate: { lt: new Date() } }
    });
    const completedToday = await this.prisma.task.count({
      where: { 
        department, 
        status: 'COMPLETED',
        completedAt: { gte: new Date(new Date().setHours(0,0,0,0)) } 
      }
    });

    return {
      pendingApprovals,
      assignedRequests,
      overdueTasks,
      completedToday
    };
  }

  async findAllAssigned(department: string) {
    return this.prisma.request.findMany({
      where: {
        service: {
          department,
        },
      },
      include: {
        user: {
          select: { name: true, studentId: true, department: true }
        },
        service: true,
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findAllStudent(userId: string) {
    return this.prisma.request.findMany({
      where: { userId },
      include: {
        service: true,
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async createRequest(userId: string, serviceId: string, formData: any) {
    return this.prisma.request.create({
      data: {
        userId,
        serviceId,
        formData: formData || {},
        status: 'SUBMITTED',
        history: {
          create: {
            status: 'SUBMITTED',
            note: 'Request submitted successfully'
          }
        }
      }
    });
  }

  async findOne(id: string) {
    const request = await this.prisma.request.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, studentId: true, department: true } },
        service: true,
        documents: true,
        history: { orderBy: { createdAt: 'desc' } }
      }
    });

    if (!request) {
      throw new BadRequestException('Request not found');
    }

    return request;
  }

  private validateStateTransition(current: RequestStatus, next: RequestStatus) {
    const validTransitions: Record<RequestStatus, RequestStatus[]> = {
      SUBMITTED: ['UNDER_REVIEW', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED'],
      UNDER_REVIEW: ['PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'REQUIRES_ACTION'],
      REQUIRES_ACTION: ['UNDER_REVIEW', 'REJECTED'],
      PENDING_APPROVAL: ['APPROVED', 'REJECTED'],
      APPROVED: ['PROCESSING', 'COMPLETED'],
      PROCESSING: ['COMPLETED'],
      COMPLETED: [],
      REJECTED: [],
      CANCELLED: []
    };

    const allowed = validTransitions[current];
    if (!allowed || !allowed.includes(next)) {
      throw new BadRequestException(`Invalid status transition from ${current} to ${next}`);
    }
  }

  async updateStatus(
    id: string, 
    userId: string, 
    userRole: Role, 
    userDepartment: string, 
    data: UpdateRequestStatusDto
  ) {
    if (userRole !== Role.STAFF && userRole !== Role.ADMIN) {
      throw new ForbiddenException('Only staff or admin can update requests');
    }

    // Using transaction for concurrency safety
    return this.prisma.$transaction(async (tx: any) => {
      const request = await tx.request.findUnique({
        where: { id },
        include: { service: true }
      });

      if (!request) {
        throw new BadRequestException('Request not found');
      }

      // 1. Validate department authority
      if (userRole !== Role.ADMIN && request.service.department !== userDepartment) {
        throw new ForbiddenException('Not authorized to process requests outside your department');
      }

      // 2. Validate state transition
      this.validateStateTransition(request.status, data.status);

      // 3. Special rules for Rejection
      if (data.status === 'REJECTED' && !data.rejectionReason) {
        throw new BadRequestException('Rejection reason is mandatory');
      }

      // 4. Update the request
      const updatedRequest = await tx.request.update({
        where: { 
          id, 
          // Concurrency check: Ensure the status hasn't changed since we queried it
          status: request.status 
        },
        data: {
          status: data.status
        }
      });

      if (!updatedRequest) {
        throw new ConflictException('Request was already processed by another user');
      }

      // 5. Create Audit Log / History
      const note = data.status === 'REJECTED' ? data.rejectionReason : data.comment;
      
      await tx.requestHistory.create({
        data: {
          requestId: id,
          status: data.status,
          note: note,
          // We would ideally log the actorId here if the schema supported it directly
        }
      });

      // 6. Automatically generate a Task if approved
      if (data.status === 'APPROVED') {
        await tx.task.create({
          data: {
            requestId: id,
            title: `Process Approved Request: ${request.service.name}`,
            description: `Auto-generated task to fulfill the approved request for ${request.service.name}.`,
            department: request.service.department,
            status: 'PENDING',
            history: {
              create: {
                status: 'PENDING',
                note: 'Task automatically generated upon request approval'
              }
            }
          }
        });
      }

      // 7. Notify student (Placeholder for notification logic)
      // e.g. await this.notifications.send(...)

      return updatedRequest;
    });
  }
}
