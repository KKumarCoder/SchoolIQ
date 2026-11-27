import { Module } from '@nestjs/common';
import { SchoolUsersController } from './school-users.controller.js';
import { SchoolUsersService } from './school-users.service.js';

@Module({
  controllers: [SchoolUsersController],
  providers: [SchoolUsersService],
  exports: [SchoolUsersService],
})
export class SchoolUsersModule {}

