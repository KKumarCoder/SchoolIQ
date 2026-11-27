import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { SchoolsModule } from './schools/schools.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AdmissionsModule } from './admissions/admissions.module.js';
import { SchoolUsersModule } from './school-users/school-users.module.js';

@Module({
  imports: [PrismaModule, SchoolsModule, AuthModule, AdmissionsModule, SchoolUsersModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
