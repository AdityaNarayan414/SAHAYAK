import { Controller, Post, Body, Get, Param, BadRequestException, UseGuards, Request } from '@nestjs/common';
import { AssistantService } from './assistant.service.js';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Controller('assistant')
@UseGuards(JwtAuthGuard)
export class AssistantController {
  constructor(
    private readonly assistantService: AssistantService,
    private readonly prisma: PrismaService
  ) {}

  @Post('chat')
  async chat(@Request() authReq: any, @Body() body: { conversationId: string, message: string }) {
    
    const req = {
      conversationId: body.conversationId,
      userId: authReq.user.sub, 
      role: authReq.user.role,
      message: body.message
    };
    
    return this.assistantService.processMessage(req);
  }
}
