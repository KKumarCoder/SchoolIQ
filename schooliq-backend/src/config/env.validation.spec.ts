import {
  getJwtSecret,
  getMasterAdminConfig,
  validateBackendEnv,
} from './env.validation.js';

describe('env.validation', () => {
  const validEnv: NodeJS.ProcessEnv = {
    NODE_ENV: 'production',
    PORT: '4000',
    DATABASE_URL: 'postgresql://user:pass@localhost:5432/schooliq',
    JWT_SECRET: 'super_secure_jwt_secret_value_2026',
    MASTER_ADMIN_EMAIL: 'Admin@Anvayrobo.com',
    MASTER_ADMIN_PASSWORD: 'StrongPassword#2026',
  };

  it('validates a complete environment configuration', () => {
    const result = validateBackendEnv(validEnv);
    expect(result.port).toBe(4000);
    expect(result.masterAdminEmail).toBe('admin@anvayrobo.com');
    expect(result.jwtSecret).toBe('super_secure_jwt_secret_value_2026');
  });

  it('accepts BETTER_AUTH_SECRET when JWT_SECRET is omitted', () => {
    const result = validateBackendEnv({
      ...validEnv,
      JWT_SECRET: '',
      BETTER_AUTH_SECRET: 'fallback_env_secret_at_least_16_chars',
    });
    expect(result.jwtSecret).toBe('fallback_env_secret_at_least_16_chars');
  });

  it('throws when DATABASE_URL is missing', () => {
    expect(() =>
      validateBackendEnv({ ...validEnv, DATABASE_URL: '' })
    ).toThrow(/DATABASE_URL/);
  });

  it('throws when JWT_SECRET and BETTER_AUTH_SECRET are missing or too short', () => {
    expect(() => getJwtSecret({})).toThrow(/JWT signing secret/);
    expect(() => getJwtSecret({ JWT_SECRET: 'short' })).toThrow(/at least 16/);
  });

  it('throws when MASTER_ADMIN credentials are missing', () => {
    expect(() => getMasterAdminConfig({})).toThrow(/Master Admin credentials/);
    expect(() =>
      validateBackendEnv({ ...validEnv, MASTER_ADMIN_PASSWORD: '' })
    ).toThrow(/Master Admin credentials/);
  });

  it('throws on invalid PORT values', () => {
    expect(() =>
      validateBackendEnv({ ...validEnv, PORT: 'not-a-port' })
    ).toThrow(/PORT/);
  });
});

