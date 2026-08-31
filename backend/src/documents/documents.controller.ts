import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { DocumentsService } from './documents.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role } from '@prisma/client';

@Controller('student/documents')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.STUDENT)
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get()
  async getMyDocuments(@Request() req: any) {
    const userId = req.user.sub;
    return this.documentsService.findStudentDocuments(userId);
  }

  @Post('upload')
  async uploadDocument(
    @Request() req: any,
    @Body() body: { name: string; category: string; fileData?: string }
  ) {
    const userId = req.user.sub;
    return this.documentsService.uploadDocument(userId, body.name, body.category, body.fileData);
  }
}
