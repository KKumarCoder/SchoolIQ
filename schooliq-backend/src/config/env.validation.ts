const MIN_SECRET_LENGTH = 16;

export interface ValidatedBackendEnv {
  nodeEnv: string;
  port: number;
  databaseUrl: string;
  jwtSecret: string;
  masterAdminEmail: string;
  masterAdminPassword: string;
}

/**
 * Resolve the JWT signing secret strictly from environment variables.
 * Supports JWT_SECRET (preferred) or BETTER_AUTH_SECRET without hardcoded defaults.
 */
export function getJwtSecret(env: NodeJS.ProcessEnv = process.env): string {
  const secret = (env.JWT_SECRET || env.BETTER_AUTH_SECRET || '').trim();
  if (!secret) {
    throw new Error(
      'Missing required JWT signing secret: set JWT_SECRET (or BETTER_AUTH_SECRET) in environment variables.'
    );
  }
  if (secret.length < MIN_SECRET_LENGTH) {
    throw new Error(
      `JWT signing secret must be at least ${MIN_SECRET_LENGTH} characters long.`
    );
  }
  return secret;
}

/**
 * Resolve Platform Super Admin credentials strictly from environment variables.
 */
export function getMasterAdminConfig(
  env: NodeJS.ProcessEnv = process.env
): { email: string; password: string } {
  const email = (env.MASTER_ADMIN_EMAIL || '').trim().toLowerCase();
  const password = (env.MASTER_ADMIN_PASSWORD || '').trim();

  if (!email || !password) {
    throw new Error(
      'Missing required Master Admin credentials: set MASTER_ADMIN_EMAIL and MASTER_ADMIN_PASSWORD in environment variables.'
    );
  }

  return { email, password };
}

/**
 * Resolve destination email address for school-submitted support tickets.
 */
export function getSupportAlertEmail(
  env: NodeJS.ProcessEnv = process.env
): string {
  return (env.SUPPORT_ALERT_EMAIL || 'anvayrobo@gmail.com').trim();
}

/**
 * Validate all required backend environment variables at application startup.
 * Fails fast before listening so misconfigured deployments cannot start insecurely.
 */
export function validateBackendEnv(
  env: NodeJS.ProcessEnv = process.env
): ValidatedBackendEnv {
  const errors: string[] = [];

  const databaseUrl = (env.DATABASE_URL || '').trim();
  if (!databaseUrl) {
    errors.push('DATABASE_URL is required');
  }

  let jwtSecret = '';
  try {
    jwtSecret = getJwtSecret(env);
  } catch (err: unknown) {
    errors.push(err instanceof Error ? err.message : 'Invalid JWT secret configuration');
  }

  let masterAdminEmail = '';
  let masterAdminPassword = '';
  try {
    const master = getMasterAdminConfig(env);
    masterAdminEmail = master.email;
    masterAdminPassword = master.password;
  } catch (err: unknown) {
    errors.push(err instanceof Error ? err.message : 'Invalid Master Admin configuration');
  }

  const rawPort = env.PORT ? Number(env.PORT) : 4000;
  if (!Number.isInteger(rawPort) || rawPort <= 0 || rawPort > 65535) {
    errors.push('PORT must be a valid TCP port number (1-65535)');
  }

  if (errors.length > 0) {
    throw new Error(
      `Backend environment validation failed:\n- ${errors.join('\n- ')}`
    );
  }

  return {
    nodeEnv: (env.NODE_ENV || 'development').trim(),
    port: rawPort,
    databaseUrl,
    jwtSecret,
    masterAdminEmail,
    masterAdminPassword,
  };
}

