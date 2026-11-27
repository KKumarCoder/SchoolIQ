import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { validateBackendEnv } from './config/env.validation.js';

async function bootstrap() {
  const envConfig = validateBackendEnv();
  const app = await NestFactory.create(AppModule);

  // Enable flexible CORS for local development, Vercel deployments, and production domains
  const trustedOriginsEnv = process.env.TRUSTED_ORIGINS || '';
  const configuredOrigins = trustedOriginsEnv
    .split(',')
    .map((o) => o.trim().toLowerCase())
    .filter(Boolean);

  app.enableCors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      // Allow requests with no origin (mobile apps, curl, server-to-server proxy)
      if (!origin) return callback(null, true);

      const normalizedOrigin = origin.toLowerCase();
      const isAllowed =
        configuredOrigins.includes(normalizedOrigin) ||
        normalizedOrigin.endsWith('.vercel.app') ||
        normalizedOrigin.includes('localhost') ||
        normalizedOrigin.includes('127.0.0.1');

      if (isAllowed) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  const port = envConfig.port;
  // Listen on 0.0.0.0 so cloud providers (Render, Railway, Docker, AWS) can route traffic to the container
  await app.listen(port, '0.0.0.0');
  console.log(`🚀 SchoolIQ Backend Server running at: http://0.0.0.0:${port}`);
}

await bootstrap();
