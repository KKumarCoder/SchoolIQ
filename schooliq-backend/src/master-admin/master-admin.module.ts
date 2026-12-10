import { Module } from '@nestjs/common';
import { MasterAdminController } from './master-admin.controller.js';
import { MasterAdminService } from './master-admin.service.js';

@Module({
  controllers: [MasterAdminController],
  providers: [MasterAdminService],
  exports: [MasterAdminService],
})
export class MasterAdminModule {}

