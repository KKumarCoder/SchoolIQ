import { Injectable, Logger } from '@nestjs/common';

export interface SendEmailPayload {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

export interface SendEmailResult {
  success: boolean;
  provider: 'RESEND';
  messageId?: string;
  error?: string;
  httpStatus?: number;
  retryable?: boolean;
}

@Injectable()
export class EmailProviderService {
  private readonly logger = new Logger(EmailProviderService.name);

  async sendEmail(payload: SendEmailPayload): Promise<SendEmailResult> {
    const apiKey = (process.env.RESEND_API_KEY || '').trim();
    if (!apiKey) {
      return {
        success: false,
        provider: 'RESEND',
        error: 'RESEND_API_KEY is not configured in environment.',
        retryable: false,
      };
    }

    const fromAddress = (
      process.env.RESEND_FROM_EMAIL ||
      'ANVAYROBO SchoolIQ <onboarding@schooliqcrm.anvayrobo.com>'
    ).trim();

    const defaultReplyTo = (
      process.env.MASTER_ADMIN_EMAIL ||
      process.env.SUPPORT_ALERT_EMAIL ||
      'support@anvayrobo.com'
    ).trim();

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [payload.to],
          subject: payload.subject,
          html: payload.html,
          reply_to: payload.replyTo || defaultReplyTo,
        }),
      });

      const body: Record<string, any> = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message =
          body?.message || body?.error || `Resend returned HTTP ${response.status}`;
        const retryable = response.status === 429 || response.status >= 500;
        this.logger.warn(
          `Resend dispatch failed (${response.status}) for ${payload.to}: ${message}`
        );
        return {
          success: false,
          provider: 'RESEND',
          error: String(message),
          httpStatus: response.status,
          retryable,
        };
      }

      return {
        success: true,
        provider: 'RESEND',
        messageId: typeof body?.id === 'string' ? body.id : undefined,
        httpStatus: response.status,
        retryable: false,
      };
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : 'Network error calling Resend API';
      this.logger.warn(`Resend transport error for ${payload.to}: ${msg}`);
      return {
        success: false,
        provider: 'RESEND',
        error: msg,
        retryable: true,
      };
    }
  }
}

