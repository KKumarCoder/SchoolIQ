import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';

function getTenantId(user: JwtPayload, fallback?: string): string {
  const tid = (user?.tenantId || fallback || '').trim();
  if (!tid) throw new BadRequestException('School tenantId is required.');
  return tid;
}
import { AttendanceService } from './attendance.service.js';

const ATTENDANCE_ROLES = [
  'PRINCIPAL',
  'SCHOOL_ADMIN',
  'ADMIN',
  'ACADEMIC_COORDINATOR',
  'EXAM_COORDINATOR',
  'TEACHER',
  'MASTER_ADMIN',
];

@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get('classes')
  @Roles(...ATTENDANCE_ROLES)
  async getClasses(
    @CurrentUser() user: JwtPayload,
    @Query('tenantId') queryTenantId?: string
  ) {
    const tenantId = getTenantId(user, queryTenantId);
    return this.attendanceService.getClassesAndSections(tenantId);
  }

  @Get('roster')
  @Roles(...ATTENDANCE_ROLES)
  async getRoster(
    @CurrentUser() user: JwtPayload,
    @Query('sectionId') sectionId: string,
    @Query('date') date?: string,
    @Query('tenantId') queryTenantId?: string
  ) {
    const tenantId = getTenantId(user, queryTenantId);
    return this.attendanceService.getRoster(tenantId, sectionId, date);
  }

  @Post('mark')
  @Roles(...ATTENDANCE_ROLES)
  async markAttendance(@CurrentUser() user: JwtPayload, @Body() body: any) {
    const tenantId = getTenantId(user, body?.tenantId);
    return this.attendanceService.markBulkAttendance(tenantId, user, body);
  }

  @Get('summary')
  @Roles(...ATTENDANCE_ROLES)
  async getSummary(
    @CurrentUser() user: JwtPayload,
    @Query('date') date?: string,
    @Query('tenantId') queryTenantId?: string
  ) {
    const tenantId = getTenantId(user, queryTenantId);
    return this.attendanceService.getSummary(tenantId, date);
  }

  @Get('student/:studentId')
  @Roles(...ATTENDANCE_ROLES)
  async getStudentHistory(
    @CurrentUser() user: JwtPayload,
    @Param('studentId') studentId: string,
    @Query('tenantId') queryTenantId?: string
  ) {
    const tenantId = getTenantId(user, queryTenantId);
    return this.attendanceService.getStudentHistory(tenantId, studentId);
  }
}
