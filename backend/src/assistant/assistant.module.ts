import { Module } from '@nestjs/common';
import { AssistantController } from './assistant.controller.js';
import { AssistantService } from './assistant.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AdminModule } from '../admin/admin.module.js';

@Module({
  imports: [PrismaModule, AdminModule],
  controllers: [AssistantController],
  providers: [AssistantService]
})
export class AssistantModule {}
