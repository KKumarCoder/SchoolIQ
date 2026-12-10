import type { NotificationAudience } from '@prisma/client';

export interface EmailTemplateRenderInput {
  templateKey: string;
  eventKey: string;
  audience: NotificationAudience;
  title: string;
  summary: string;
  schoolName?: string | null;
  schoolCode?: string | null;
  actorName?: string | null;
  actorEmail?: string | null;
  timestampIso: string;
  details?: Array<{ label: string; value: string }>;
  highlights?: Array<{ label: string; tone?: 'success' | 'danger' | 'info' | 'warning'; items: string[] }>;
  ctaLabel?: string;
  ctaPath?: string;
  preferencesPath?: string;
}

export interface RenderedEmailContent {
  subject: string;
  html: string;
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getAppBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.FRONTEND_URL ||
    'https://schooliqcrm.anvayrobo.com'
  ).replace(/\/+$/, '');
}

function getSupportContactEmail(): string {
  return (
    process.env.MASTER_ADMIN_EMAIL ||
    process.env.SUPPORT_ALERT_EMAIL ||
    'support@anvayrobo.com'
  );
}

function formatReadableTimestamp(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Kolkata',
    }) + ' IST';
  } catch {
    return iso;
  }
}

function getToneStyles(tone?: 'success' | 'danger' | 'info' | 'warning') {
  switch (tone) {
    case 'success':
      return { bg: '#ECFDF5', border: '#A7F3D0', title: '#065F46', pillBg: '#D1FAE5', pillText: '#065F46' };
    case 'danger':
      return { bg: '#FEF2F2', border: '#FECACA', title: '#991B1B', pillBg: '#FEE2E2', pillText: '#991B1B' };
    case 'warning':
      return { bg: '#FFFBEB', border: '#FDE68A', title: '#92400E', pillBg: '#FEF3C7', pillText: '#92400E' };
    default:
      return { bg: '#F0F9FF', border: '#BAE6FD', title: '#075985', pillBg: '#E0F2FE', pillText: '#075985' };
  }
}

function resolveCategoryBadge(templateKey: string): { label: string; color: string } {
  switch (templateKey) {
    case 'moduleAllocation':
      return { label: 'MODULE ALLOCATION', color: '#00D4B2' };
    case 'onboarding':
      return { label: 'SCHOOL ONBOARDING', color: '#38BDF8' };
    case 'securityAlert':
      return { label: 'SECURITY ALERT', color: '#F87171' };
    case 'userSecurity':
      return { label: 'USER & ACCESS', color: '#A78BFA' };
    case 'admission':
      return { label: 'ADMISSIONS & ENROLLMENT', color: '#34D399' };
    case 'examinationResult':
      return { label: 'EXAMINATIONS & RESULTS', color: '#FBBF24' };
    case 'subscriptionBilling':
      return { label: 'BILLING & PLAN', color: '#F472B6' };
    case 'supportTicket':
      return { label: 'SUPPORT & TICKETS', color: '#60A5FA' };
    default:
      return { label: 'CRM NOTIFICATION', color: '#00D4B2' };
  }
}

function buildAudienceSubjectPrefix(input: EmailTemplateRenderInput): string {
  const schoolTag = input.schoolName ? `[${input.schoolName}] ` : '[SchoolIQ Platform] ';
  if (input.audience === 'PLATFORM_ADMIN') {
    return `[SchoolIQ Admin] ${input.schoolName ? `${input.schoolName} — ` : ''}`;
  }
  return schoolTag;
}

export function renderNotificationEmail(
  input: EmailTemplateRenderInput
): RenderedEmailContent {
  const appBase = getAppBaseUrl();
  const supportEmail = getSupportContactEmail();
  const badge = resolveCategoryBadge(input.templateKey);
  const readableTime = formatReadableTimestamp(input.timestampIso);
  const subject = `${buildAudienceSubjectPrefix(input)}${input.title}`;

  const defaultPrefPath =
    input.audience === 'PLATFORM_ADMIN'
      ? '/master-admin/notifications'
      : '/settings/notifications';
  const ctaUrl = `${appBase}${input.ctaPath || (input.audience === 'PLATFORM_ADMIN' ? '/master-admin' : '/')}`;
  const prefsUrl = `${appBase}${input.preferencesPath || defaultPrefPath}`;

  const detailRows: Array<{ label: string; value: string }> = [
    ...(input.schoolName
      ? [
          {
            label: 'School',
            value: input.schoolCode
              ? `${input.schoolName} (${input.schoolCode})`
              : input.schoolName,
          },
        ]
      : []),
    ...(input.details || []),
    ...(input.actorName || input.actorEmail
      ? [
          {
            label: 'Initiated By',
            value:
              input.actorName && input.actorEmail
                ? `${input.actorName} (${input.actorEmail})`
                : input.actorName || input.actorEmail || 'System',
          },
        ]
      : []),
    { label: 'Event Code', value: input.eventKey },
    { label: 'Timestamp', value: readableTime },
  ];

  const detailsHtml = detailRows
    .map(
      (row) => `
      <tr>
        <td style="padding:8px 12px; border-bottom:1px solid #E2E8F0; color:#64748B; font-size:12px; font-weight:600; width:36%; vertical-align:top;">
          ${escapeHtml(row.label)}
        </td>
        <td style="padding:8px 12px; border-bottom:1px solid #E2E8F0; color:#0F172A; font-size:13px; font-weight:500; word-break:break-word;">
          ${escapeHtml(row.value)}
        </td>
      </tr>`
    )
    .join('');

  const highlightsHtml = (input.highlights || [])
    .filter((h) => h.items.length > 0)
    .map((block) => {
      const tone = getToneStyles(block.tone);
      const pills = block.items
        .map(
          (item) =>
            `<span style="display:inline-block; background:${tone.pillBg}; color:${tone.pillText}; border:1px solid ${tone.border}; border-radius:6px; padding:4px 9px; font-size:12px; font-weight:700; margin:3px 4px 3px 0;">${escapeHtml(item)}</span>`
        )
        .join('');
      return `
      <div style="background:${tone.bg}; border:1px solid ${tone.border}; border-radius:10px; padding:12px 14px; margin:14px 0;">
        <div style="color:${tone.title}; font-size:11px; font-weight:800; letter-spacing:0.6px; text-transform:uppercase; margin-bottom:6px;">
          ${escapeHtml(block.label)}
        </div>
        <div>${pills}</div>
      </div>`;
    })
    .join('');

  const audienceNote =
    input.audience === 'PLATFORM_ADMIN'
      ? 'Platform Super Admin Alert'
      : input.audience === 'SCHOOL_ADMIN'
        ? 'School Administrator Notification'
        : input.audience === 'STUDENT_PARENT'
          ? 'Parent / Student Update'
          : 'Account Activity Notice';

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0; padding:0; background-color:#F1F5F9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#0F172A;">
  <div style="max-width:640px; margin:28px auto; background:#FFFFFF; border-radius:14px; overflow:hidden; border:1px solid #E2E8F0; box-shadow:0 8px 24px rgba(5, 19, 54, 0.06);">
    <div style="background:linear-gradient(135deg, #051336 0%, #0A2A6E 100%); padding:26px 28px;">
      <table style="width:100%; border-collapse:collapse;">
        <tr>
          <td>
            <div style="font-size:20px; font-weight:800; color:#FFFFFF; letter-spacing:0.4px;">
              ANVAYROBO <span style="color:#00D4B2;">SchoolIQ</span>
            </div>
            <div style="font-size:12px; color:#CBD5E1; margin-top:4px;">
              ${escapeHtml(audienceNote)}
            </div>
          </td>
          <td style="text-align:right; vertical-align:middle;">
            <span style="display:inline-block; padding:4px 10px; border-radius:999px; font-size:10px; font-weight:800; letter-spacing:0.7px; background:rgba(255,255,255,0.12); color:${badge.color}; border:1px solid rgba(255,255,255,0.2);">
              ${escapeHtml(badge.label)}
            </span>
          </td>
        </tr>
      </table>
    </div>

    <div style="padding:26px 28px;">
      <h2 style="margin:0 0 10px 0; font-size:18px; color:#051336; font-weight:800;">
        ${escapeHtml(input.title)}
      </h2>
      <p style="margin:0 0 18px 0; font-size:14px; line-height:1.6; color:#334155;">
        ${escapeHtml(input.summary)}
      </p>

      ${highlightsHtml}

      <table style="width:100%; border-collapse:collapse; background:#F8FAFC; border:1px solid #E2E8F0; border-radius:10px; overflow:hidden; margin-top:14px;">
        <tbody>
          ${detailsHtml}
        </tbody>
      </table>

      <div style="text-align:center; margin:24px 0 6px 0;">
        <a href="${escapeHtml(ctaUrl)}" style="display:inline-block; background:#051336; color:#FFFFFF; text-decoration:none; font-size:13px; font-weight:700; padding:12px 26px; border-radius:8px; border-bottom:2px solid #00D4B2;">
          ${escapeHtml(input.ctaLabel || 'Open SchoolIQ Dashboard')} &rarr;
        </a>
      </div>
    </div>

    <div style="background:#F8FAFC; border-top:1px solid #E2E8F0; padding:16px 28px; font-size:11px; color:#64748B; line-height:1.6; text-align:center;">
      <div>
        Sent automatically by <strong>ANVAYROBO SchoolIQ CRM</strong> &bull; Support: <a href="mailto:${escapeHtml(supportEmail)}" style="color:#0264A5; text-decoration:none;">${escapeHtml(supportEmail)}</a>
      </div>
      <div style="margin-top:4px;">
        <a href="${escapeHtml(prefsUrl)}" style="color:#475569; text-decoration:underline;">Manage Notification Preferences</a>
      </div>
    </div>
  </div>
</body>
</html>`.trim();

  return { subject, html };
}

