import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { SchoolsModule } from './schools/schools.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AdmissionsModule } from './admissions/admissions.module.js';

@Module({
  imports: [PrismaModule, SchoolsModule, AuthModule, AdmissionsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
