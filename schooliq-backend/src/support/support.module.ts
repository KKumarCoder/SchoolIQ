import { Module } from '@nestjs/common';
import { SupportService } from './support.service.js';
import { SupportController } from './support.controller.js';
import { MasterTicketsController } from './master-tickets.controller.js';

@Module({
  controllers: [SupportController, MasterTicketsController],
  providers: [SupportService],
  exports: [SupportService],
})
export class SupportModule {}

