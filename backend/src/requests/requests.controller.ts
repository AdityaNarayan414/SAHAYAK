import { Controller, Get, Param, Patch, Body, UseGuards, Request, Post, ForbiddenException } from '@nestjs/common';
import { RequestsService, UpdateRequestStatusDto } from './requests.service.js';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@Controller('staff/requests')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.STAFF, Role.ADMIN)
export class RequestsController {
  constructor(private readonly requestsService: RequestsService) {}

  @Get('stats')
  async getDashboardStats(@Request() req: any) {
    const userDepartment = req.user.department || 'Administration';
    return this.requestsService.getDepartmentStats(userDepartment);
  }

  @Get()
  async getAssignedRequests(@Request() req: any) {
    const userDepartment = req.user.department || 'Administration'; 
    return this.requestsService.findAllAssigned(userDepartment);
  }

  @Get(':id')
  async getRequestDetails(@Param('id') id: string) {
    return this.requestsService.findOne(id);
  }

  @Patch(':id/approve')
  async approveRequest(
    @Request() req: any,
    @Param('id') id: string,
    @Body() body: { comment?: string }
  ) {
    const userId = req.user.sub;
    const userRole = req.user.role;
    const userDepartment = req.user.department || 'Administration';

    const dto: UpdateRequestStatusDto = {
      status: 'APPROVED',
      comment: body.comment
    };

    return this.requestsService.updateStatus(id, userId, userRole, userDepartment, dto);
  }

  @Patch(':id/reject')
  async rejectRequest(
    @Request() req: any,
    @Param('id') id: string,
    @Body() body: { reason: string }
  ) {
    const userId = req.user.sub;
    const userRole = req.user.role;
    const userDepartment = req.user.department || 'Administration';

    const dto: UpdateRequestStatusDto = {
      status: 'REJECTED',
      rejectionReason: body.reason
    };

    return this.requestsService.updateStatus(id, userId, userRole, userDepartment, dto);
  }

  @Patch(':id/require-action')
  async requireAction(
    @Request() req: any,
    @Param('id') id: string,
    @Body() body: { comment: string }
  ) {
    const userId = req.user.sub;
    const userRole = req.user.role;
    const userDepartment = req.user.department || 'Administration';

    const dto: UpdateRequestStatusDto = {
      status: 'REQUIRES_ACTION',
      comment: body.comment
    };

    return this.requestsService.updateStatus(id, userId, userRole, userDepartment, dto);
  }
}

@Controller('student/requests')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.STUDENT)
export class StudentRequestsController {
  constructor(private readonly requestsService: RequestsService) {}

  @Get()
  async getMyRequests(@Request() req: any) {
    const userId = req.user.sub;
    return this.requestsService.findAllStudent(userId);
  }

  @Post()
  async createRequest(
    @Request() req: any,
    @Body() body: { serviceId: string; formData?: any }
  ) {
    const userId = req.user.sub;
    return this.requestsService.createRequest(userId, body.serviceId, body.formData);
  }

  @Get(':id')
  async getRequestDetails(@Request() req: any, @Param('id') id: string) {
    // In a real app, verify the request belongs to the student.
    const request = await this.requestsService.findOne(id);
    if (request.userId !== req.user.sub) {
      throw new ForbiddenException('Not your request');
    }
    return request;
  }
}

