import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ServicesModule } from './services/services.module.js';
import { RequestsModule } from './requests/requests.module.js';
import { AuthModule } from './auth/auth.module.js';
import { DocumentsModule } from './documents/documents.module.js';

import { TasksModule } from './tasks/tasks.module.js';
import { AssistantModule } from './assistant/assistant.module.js';
import { AdminModule } from './admin/admin.module.js';

@Module({
  imports: [PrismaModule, ServicesModule, RequestsModule, AuthModule, DocumentsModule, AssistantModule, AdminModule, TasksModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
