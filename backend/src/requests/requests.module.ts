import { Module } from '@nestjs/common';
import { RequestsController, StudentRequestsController } from './requests.controller.js';
import { RequestsService } from './requests.service.js';

@Module({
  controllers: [RequestsController, StudentRequestsController],
  providers: [RequestsService]
})
export class RequestsModule {}
