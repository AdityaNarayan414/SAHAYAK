import { Injectable, ForbiddenException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { TaskStatus, Role } from '@prisma/client';

export interface UpdateTaskStatusDto {
  status: TaskStatus;
  comment?: string;
}

export interface AssignTaskDto {
  assignedToId: string;
  comment?: string;
}

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async findAllForDepartment(department: string) {
    return this.prisma.task.findMany({
      where: { department },
      include: {
        request: { select: { id: true, user: { select: { name: true, studentId: true } } } },
        assignedTo: { select: { id: true, name: true } },
      },
      orderBy: { dueDate: 'asc' }
    });
  }

  async findMyTasks(userId: string) {
    return this.prisma.task.findMany({
      where: { assignedToId: userId },
      include: {
        request: { select: { id: true, user: { select: { name: true, studentId: true } } } },
      },
      orderBy: { dueDate: 'asc' }
    });
  }

  async findOne(id: string, userDepartment: string, userRole: Role) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        request: { select: { id: true, status: true, user: { select: { name: true, department: true } } } },
        assignedTo: { select: { id: true, name: true } },
        history: { orderBy: { createdAt: 'desc' }, include: { actor: { select: { name: true } } } }
      }
    });

    if (!task) throw new BadRequestException('Task not found');
    
    if (userRole !== Role.ADMIN && task.department !== userDepartment) {
      throw new ForbiddenException('You are not authorized to view tasks from other departments');
    }

    return task;
  }

  async updateStatus(
    id: string, 
    userId: string, 
    userRole: Role, 
    userDepartment: string, 
    data: UpdateTaskStatusDto
  ) {
    return this.prisma.$transaction(async (tx: any) => {
      const task = await tx.task.findUnique({ where: { id } });
      if (!task) throw new BadRequestException('Task not found');
      
      if (userRole !== Role.ADMIN && task.department !== userDepartment) {
        throw new ForbiddenException('Cannot modify tasks outside your department');
      }

      // Check assignment if trying to complete
      if (data.status === 'COMPLETED' && task.assignedToId !== userId && userRole !== Role.ADMIN) {
        throw new ForbiddenException('Only the assigned staff or an administrator can complete this task');
      }

      // Valid Transitions
      const validTransitions: Record<TaskStatus, TaskStatus[]> = {
        PENDING: ['ASSIGNED', 'IN_PROGRESS', 'CANCELLED'],
        ASSIGNED: ['IN_PROGRESS', 'CANCELLED'],
        IN_PROGRESS: ['COMPLETED', 'BLOCKED', 'WAITING_FOR_STUDENT', 'WAITING_FOR_APPROVAL', 'CANCELLED'],
        BLOCKED: ['IN_PROGRESS', 'CANCELLED'],
        WAITING_FOR_STUDENT: ['IN_PROGRESS', 'CANCELLED'],
        WAITING_FOR_APPROVAL: ['IN_PROGRESS', 'CANCELLED'],
        COMPLETED: [],
        CANCELLED: []
      };

      if (!validTransitions[task.status as TaskStatus].includes(data.status)) {
        throw new BadRequestException(`Invalid task status transition from ${task.status} to ${data.status}`);
      }

      const updatedTask = await tx.task.update({
        where: { id, status: task.status }, // Optimistic Concurrency
        data: { 
          status: data.status,
          completedAt: data.status === 'COMPLETED' ? new Date() : undefined,
          assignedToId: (data.status === 'IN_PROGRESS' && !task.assignedToId) ? userId : task.assignedToId
        }
      });

      if (!updatedTask) throw new ConflictException('Task was modified by another user');

      await tx.taskHistory.create({
        data: {
          taskId: id,
          actorId: userId,
          status: data.status,
          note: data.comment
        }
      });

      return updatedTask;
    });
  }

  async assignTask(id: string, userId: string, userRole: Role, userDepartment: string, data: AssignTaskDto) {
    return this.prisma.$transaction(async (tx: any) => {
      const task = await tx.task.findUnique({ where: { id } });
      if (!task) throw new BadRequestException('Task not found');
      if (userRole !== Role.ADMIN && task.department !== userDepartment) {
        throw new ForbiddenException('Cannot modify tasks outside your department');
      }

      const updatedTask = await tx.task.update({
        where: { id },
        data: { 
          assignedToId: data.assignedToId,
          status: task.status === 'PENDING' ? 'ASSIGNED' : task.status 
        }
      });

      await tx.taskHistory.create({
        data: {
          taskId: id,
          actorId: userId,
          status: updatedTask.status,
          note: data.comment || `Assigned to user ${data.assignedToId}`
        }
      });

      return updatedTask;
    });
  }
}
