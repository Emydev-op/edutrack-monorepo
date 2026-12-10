import { type INestApplication, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import { json, type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import type { Env } from './config/env.validation.js';
import { createValidationPipe } from './common/pipes/validation.pipe.js';

/**
 * HTTP setup shared by `main.ts` and the e2e tests, so tests exercise exactly what ships:
 * proxy trust, security headers, CORS (see `corsFor`), cookies, `/api` prefix, URI versioning
 * (default v1) and the global validation pipe. The exception filter and guards are providers
 * in AppModule / AuthModule.
 */
export function configureApp(app: INestApplication) {
  const config = app.get(ConfigService<Env, true>);
  const express = app as NestExpressApplication;
  express.set('trust proxy', parseTrustProxy(config.get('TRUST_PROXY', { infer: true })));
  express.disable('x-powered-by');
  // The large-body routes are all signed-in: refuse a body without a token before parsing it, so
  // anonymous callers can't make the API read tens of megabytes. Auth still checks the token.
  express.use(LARGE_BODY_ROUTES, signedInBodiesOnly);
  // Ticket attachments arrive as data URLs (up to 10 MB, about 13.4 MB of base64). Only that
  // route takes bodies this large; the parser below then skips the already-parsed body.
  express.use('/api/v1/platform/support/issues', json({ limit: '14mb' }));
  // The school profile carries the logo (1 MB) and approval certificate (5 MB) as data URLs.
  express.use('/api/v1/school/profile', json({ limit: '9mb' }));
  // Staff documents arrive as data URLs (up to 5 MB, about 6.7 MB of base64).
  express.use('/api/v1/staff/:id/documents', json({ limit: '7mb' }));
  // Correction requests carry their evidence (a PDF or photo up to 10 MB) as a data URL.
  express.use('/api/v1/corrections', json({ limit: '14mb' }));
  // Homework uploads (attachments, materials, handed-in work) carry one file of up to 25 MB as a
  // data URL (about 33.4 MB of base64).
  express.use('/api/v1/uploads', json({ limit: '35mb' }));
  // Student imports carry the CSV text (up to 4 MB, more once JSON-escaped).
  express.use('/api/v1/imports', json({ limit: '6mb' }));
  // Profile photos arrive as data URLs (up to 2 MB, about 2.8 MB of base64).
  express.useBodyParser('json', { limit: '3mb' });
  app.use(helmet());
  app.use(cookieParser());
  app.enableCors(
    corsFor(
      config.get('CORS_ORIGINS', { infer: true }),
      config.get('MARKETING_SITE_ORIGINS', { infer: true }),
    ),
  );
  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  app.useGlobalPipes(createValidationPipe());
  return app;
}

const LARGE_BODY_ROUTES = [
  '/api/v1/platform/support/issues',
  '/api/v1/school/profile',
  '/api/v1/staff/:id/documents',
  '/api/v1/corrections',
  '/api/v1/uploads',
  '/api/v1/imports',
];

function signedInBodiesOnly(req: Request, res: Response, next: NextFunction) {
  const hasBody = !['GET', 'HEAD', 'OPTIONS', 'DELETE'].includes(req.method);
  if (hasBody && !/^Bearer \S+/.test(req.headers.authorization ?? '')) {
    req.resume(); // drain without parsing
    res.status(401).json({
      success: false,
      message: 'Sign in to continue.',
      error: { code: 'UNAUTHORIZED' },
    });
    return;
  }
  next();
}

/** `TRUST_PROXY`: `true`/`false`, a hop count, or Express's names/CIDRs (`loopback, 10.0.0.0/8`). */
export function parseTrustProxy(value: string): boolean | number | string {
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (/^\d+$/.test(value)) return Number(value);
  return value;
}

interface CorsAnswer {
  origin: string | string[];
  credentials: boolean;
  methods?: string[];
}
type CorsDelegate = (
  req: Request,
  callback: (error: Error | null, cors: CorsAnswer) => void,
) => void;

/** Public routes: `/api/public/…` (unversioned) and `/api/v1/public/…`. */
const PUBLIC_PATH = /^\/api\/(?:v\d+\/)?public\//;

/**
 * The portals (`CORS_ORIGINS`) call every route with credentials (the refresh cookie). The
 * marketing website (`MARKETING_SITE_ORIGINS`) may call only the public routes, without
 * credentials, so it can post the "Book a demo" form but never ride a signed-in session.
 */
export function corsFor(portals: string[], marketing: string[]): CorsDelegate {
  const portalOrigins = new Set(portals);
  const marketingOrigins = new Set(marketing);
  return (req, callback) => {
    const origin = req.headers.origin;
    if (
      origin &&
      !portalOrigins.has(origin) &&
      marketingOrigins.has(origin) &&
      PUBLIC_PATH.test(req.originalUrl ?? req.url)
    )
      return callback(null, { origin, credentials: false, methods: ['GET', 'HEAD', 'POST'] });
    callback(null, { origin: portals, credentials: true });
  };
}
