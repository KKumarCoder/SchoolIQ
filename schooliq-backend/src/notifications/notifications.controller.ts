import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { NotificationCategory } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import { resolveSchoolTenantId } from '../auth/tenant-context.util.js';
import { EmailNotificationService } from './email-notification.service.js';

@Controller('api/master/notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('PLATFORM_SUPER_ADMIN')
export class MasterNotificationsController {
  constructor(private readonly notifications: EmailNotificationService) {}

  @Get('preferences')
  async getPreferences() {
    return this.notifications.getPreferences(null);
  }

  @Patch('preferences')
  async updatePreferences(
    @CurrentUser() user: JwtPayload,
    @Body()
    body: {
      preferences?: Array<{
        category: NotificationCategory;
        isEnabled?: boolean;
        customRecipients?: string[];
      }>;
    }
  ) {
    return this.notifications.updatePreferences(null, user.sub, body);
  }

  @Get('logs')
  async listLogs(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('tenantId') tenantId?: string
  ) {
    return this.notifications.listLogs(null, {
      page,
      limit,
      status,
      category,
      search,
      tenantId,
    });
  }

  @Post('logs/:logId/retry')
  @HttpCode(HttpStatus.OK)
  async retryLog(@Param('logId') logId: string) {
    return this.notifications.retryDeliveryLog(logId, null);
  }

  @Post('test')
  @HttpCode(HttpStatus.OK)
  async sendTest(
    @CurrentUser() user: JwtPayload,
    @Body() body: { email?: string }
  ) {
    return this.notifications.sendTestNotification(
      null,
      { userId: user.sub, email: user.email, name: user.name },
      body?.email
    );
  }
}

@Controller('api/school/notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('PRINCIPAL', 'VICE_PRINCIPAL')
export class SchoolNotificationsController {
  constructor(private readonly notifications: EmailNotificationService) {}

  @Get('preferences')
  async getPreferences(
    @CurrentUser() user: JwtPayload,
    @Query('tenantId') requestedTenantId?: string
  ) {
    const tenantId = resolveSchoolTenantId(user, requestedTenantId);
    return this.notifications.getPreferences(tenantId);
  }

  @Patch('preferences')
  async updatePreferences(
    @CurrentUser() user: JwtPayload,
    @Body()
    body: {
      tenantId?: string;
      preferences?: Array<{
        category: NotificationCategory;
        isEnabled?: boolean;
        customRecipients?: string[];
      }>;
    }
  ) {
    const tenantId = resolveSchoolTenantId(user, body?.tenantId);
    return this.notifications.updatePreferences(tenantId, user.sub, body);
  }

  @Get('logs')
  async listLogs(
    @CurrentUser() user: JwtPayload,
    @Query('tenantId') requestedTenantId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('category') category?: string,
    @Query('search') search?: string
  ) {
    const tenantId = resolveSchoolTenantId(user, requestedTenantId);
    return this.notifications.listLogs(tenantId, {
      page,
      limit,
      status,
      category,
      search,
    });
  }

  @Post('logs/:logId/retry')
  @HttpCode(HttpStatus.OK)
  async retryLog(
    @CurrentUser() user: JwtPayload,
    @Param('logId') logId: string,
    @Body() body?: { tenantId?: string }
  ) {
    const tenantId = resolveSchoolTenantId(user, body?.tenantId);
    return this.notifications.retryDeliveryLog(logId, tenantId);
  }

  @Post('test')
  @HttpCode(HttpStatus.OK)
  async sendTest(
    @CurrentUser() user: JwtPayload,
    @Body() body: { tenantId?: string; email?: string }
  ) {
    const tenantId = resolveSchoolTenantId(user, body?.tenantId);
    return this.notifications.sendTestNotification(
      tenantId,
      { userId: user.sub, email: user.email, name: user.name },
      body?.email
    );
  }
}

