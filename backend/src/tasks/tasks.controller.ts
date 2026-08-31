import { Controller, Get, Param, Patch, Body, UseGuards, Request } from '@nestjs/common';
import { TasksService, UpdateTaskStatusDto, AssignTaskDto } from './tasks.service.js';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@Controller('staff/tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.STAFF, Role.ADMIN)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get('department')
  async getDepartmentTasks(@Request() req: any) {
    const userDepartment = req.user.department || 'Administration';
    return this.tasksService.findAllForDepartment(userDepartment);
  }

  @Get('my-tasks')
  async getMyTasks(@Request() req: any) {
    const userId = req.user.sub;
    return this.tasksService.findMyTasks(userId);
  }

  @Get(':id')
  async getTaskDetails(@Request() req: any, @Param('id') id: string) {
    const userDepartment = req.user.department || 'Administration'; 
    const userRole = req.user.role;
    return this.tasksService.findOne(id, userDepartment, userRole);
  }

  @Patch(':id/status')
  async updateStatus(
    @Request() req: any,
    @Param('id') id: string,
    @Body() data: any
  ) {
    const userId = req.user.sub;
    const userRole = req.user.role;
    const userDepartment = req.user.department || 'Administration';

    return this.tasksService.updateStatus(id, userId, userRole, userDepartment, data);
  }

  @Patch(':id/assign')
  async assignTask(
    @Request() req: any,
    @Param('id') id: string,
    @Body() data: any
  ) {
    const userId = req.user.sub;
    const userRole = req.user.role;
    const userDepartment = req.user.department || 'Administration';

    return this.tasksService.assignTask(id, userId, userRole, userDepartment, data);
  }
}
