import { Controller, Get, UseGuards, Post, Put, Body, Req } from '@nestjs/common';
import { AdminService } from './admin.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role } from '@prisma/client';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard/stats')
  async getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('dashboard/activity')
  async getRecentActivity() {
    return this.adminService.getRecentActivity();
  }

  @Get('students')
  async getStudents() {
    return this.adminService.getStudents();
  }

  @Get('staff')
  async getStaff() {
    return this.adminService.getStaff();
  }

  @Get('services')
  async getServices() {
    return this.adminService.getServices();
  }

  @Get('policies')
  async getPolicies() {
    return this.adminService.getPolicies();
  }

  @Get('rag')
  async getRag() {
    return this.adminService.getPolicies(); // Using policies as proxy for RAG chunks for demo
  }

  @Get('requests')
  async getRequests() {
    return this.adminService.getRequests();
  }

  @Get('audit')
  async getAuditLogs() {
    return this.adminService.getAuditLogs();
  }

  @Get('notifications')
  async getNotifications() {
    return this.adminService.getNotifications();
  }

  @Get('settings')
  async getSettings() {
    return this.adminService.getSettings();
  }

  @Post('approvals/:id/action')
  async handleApprovalAction(
    @Body() body: { action: string; comment?: string },
    @Req() req: any
  ) {
    const actorId = req.user.sub;
    return this.adminService.handleApprovalAction(req.params.id, body.action, actorId, body.comment);
  }

  @Post('workflows')
  async saveWorkflow(
    @Body() body: any,
    @Req() req: any
  ) {
    const actorId = req.user.sub;
    return this.adminService.saveWorkflow(body, actorId);
  }

  @Post('notifications/mark-read')
  async markNotificationsRead(@Req() req: any) {
    const actorId = req.user.sub;
    return this.adminService.markNotificationsRead(actorId);
  }

  @Post('settings')
  async updateSetting(
    @Body() body: { key: string; value: string },
    @Req() req: any
  ) {
    const actorId = req.user.sub;
    return this.adminService.updateSetting(body.key, body.value, actorId);
  }
}
