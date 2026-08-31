import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Role } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const [
      totalStudents,
      activeStudents,
      totalStaff,
      activeStaff,
      activeServices,
      activePolicies,
      knowledgeChunks,
      pendingRequests,
      pendingApprovals,
      overdueTasks,
      recentAuditEvents,
      unreadNotifications
    ] = await Promise.all([
      this.prisma.user.count({ where: { role: Role.STUDENT } }),
      this.prisma.user.count({ where: { role: Role.STUDENT } }), // Demo: assume all active
      this.prisma.user.count({ where: { role: Role.STAFF } }),
      this.prisma.user.count({ where: { role: Role.STAFF } }), // Demo: assume all active
      this.prisma.service.count({ where: { status: 'AVAILABLE' } }),
      this.prisma.knowledgeChunk.count({ where: { status: 'ACTIVE' } }),
      this.prisma.knowledgeChunk.count(),
      this.prisma.request.count({ where: { status: { in: ['SUBMITTED', 'UNDER_REVIEW', 'PROCESSING', 'REQUIRES_ACTION'] } } }),
      this.prisma.request.count({ where: { status: 'PENDING_APPROVAL' } }),
      this.prisma.task.count({ where: { status: { notIn: ['COMPLETED', 'CANCELLED'] }, dueDate: { lt: new Date() } } }),
      this.prisma.auditLog.count({ where: { createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } }),
      this.prisma.notification.count({ where: { isRead: false } }),
    ]);

    return {
      totalStudents,
      activeStudents,
      totalStaff,
      activeStaff,
      activeServices,
      activePolicies,
      knowledgeChunks,
      pendingRequests,
      pendingApprovals,
      overdueTasks,
      recentAuditEvents,
      unreadNotifications
    };
  }

  async getRecentActivity() {
    const activity = await this.prisma.auditLog.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: { actor: { select: { studentId: true, name: true, role: true } } },
    });
    
    return activity.map((ta: any) => ({
      time: ta.createdAt,
      user: ta.actor?.studentId || ta.actor?.name || 'System',
      action: ta.action,
      type: ta.resourceType,
      result: ta.result,
      resourceId: ta.resourceId
    }));
  }

  async getStudents() {
    return this.prisma.user.findMany({
      where: { role: Role.STUDENT },
      select: { id: true, studentId: true, name: true, email: true, department: true, createdAt: true },
      orderBy: { studentId: 'asc' }
    });
  }

  async getStaff() {
    return this.prisma.user.findMany({
      where: { role: Role.STAFF },
      select: { id: true, studentId: true, name: true, email: true, department: true, createdAt: true },
      orderBy: { email: 'asc' }
    });
  }

  async getServices() {
    return this.prisma.service.findMany({
      orderBy: { category: 'asc' }
    });
  }

  async getPolicies() {
    return this.prisma.knowledgeChunk.findMany({
      orderBy: { createdAt: 'desc' }
    });
  }

  async getRequests() {
    return this.prisma.request.findMany({
      include: {
        user: { select: { name: true, studentId: true } },
        service: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getAuditLogs() {
    return this.prisma.auditLog.findMany({
      include: {
        actor: { select: { name: true, studentId: true, role: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 50
    });
  }

  async getNotifications() {
    return this.prisma.notification.findMany({
      include: {
        recipient: { select: { name: true, email: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 50
    });
  }

  async getSettings() {
    return this.prisma.systemSetting.findMany({
      orderBy: { key: 'asc' }
    });
  }

  async handleApprovalAction(requestId: string, action: string, actorId: string, comment?: string) {
    const status = action === 'APPROVE' ? 'APPROVED' : action === 'REJECT' ? 'REJECTED' : 'REQUIRES_ACTION';
    
    const request = await this.prisma.request.update({
      where: { id: requestId },
      data: { status }
    });

    await this.prisma.auditLog.create({
      data: {
        actorId,
        actorRole: Role.ADMIN,
        action: `APPROVAL_ACTION_${action}`,
        resourceType: 'Request',
        resourceId: requestId,
        result: 'SUCCESS'
      }
    });

    if (request.userId) {
      await this.prisma.notification.create({
        data: {
          recipientId: request.userId,
          type: 'REQUEST_UPDATE',
          message: `Your request #${requestId} was ${status.toLowerCase()}.${comment ? ' Note: ' + comment : ''}`,
          requestId: requestId
        }
      });
    }

    return { success: true, request };
  }

  async saveWorkflow(payload: any, actorId: string) {
    const wf = await this.prisma.approvalWorkflow.upsert({
      where: { serviceId: payload.serviceId || 'srv_custom' },
      update: { name: payload.name, status: true },
      create: {
        serviceId: payload.serviceId || 'srv_custom',
        name: payload.name,
        status: true,
      }
    });

    await this.prisma.auditLog.create({
      data: {
        actorId,
        actorRole: Role.ADMIN,
        action: 'UPDATE_WORKFLOW',
        resourceType: 'Workflow',
        resourceId: wf.id,
        result: 'SUCCESS'
      }
    });

    return { success: true, workflow: wf };
  }

  async markNotificationsRead(actorId: string) {
    await this.prisma.notification.updateMany({
      where: { isRead: false }, // In a real app we'd filter by recipientId, but admins might see all system alerts in this demo
      data: { isRead: true }
    });
    return { success: true };
  }

  async updateSetting(key: string, value: string, actorId: string) {
    const setting = await this.prisma.systemSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value }
    });

    await this.prisma.auditLog.create({
      data: {
        actorId,
        actorRole: Role.ADMIN,
        action: 'UPDATE_SETTING',
        resourceType: 'Setting',
        resourceId: key,
        result: 'SUCCESS'
      }
    });

    return { success: true, setting };
  }
}
