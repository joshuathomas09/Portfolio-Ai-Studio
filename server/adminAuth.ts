import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import type { AdminAuthStatus } from '../src/types/portfolio.ts';

interface SaltedCredential {
  salt: string;
  hash: string;
}

const SESSION_TTL_MS = 2 * 60 * 60 * 1000;

function resolveSessionSecret(): string {
  const explicit = process.env.SESSION_SECRET?.trim();
  if (explicit) return explicit;

  const seedMaterial = [
    process.env.PORTFOLIO_ADMIN_PASSCODE?.trim() || '',
    process.env.GITHUB_TOKEN?.trim() || '',
  ]
    .filter(Boolean)
    .join(':');

  if (seedMaterial) {
    return crypto
      .createHmac('sha256', 'joshua-portfolio-session-v1')
      .update(seedMaterial)
      .digest('hex');
  }

  return crypto.randomBytes(32).toString('hex');
}

const SESSION_SECRET = resolveSessionSecret();

let claimedCredential: SaltedCredential | null = null;

function hashWithSalt(passcode: string, salt: string): Buffer {
  return crypto.scryptSync(passcode, salt, 64);
}

function constantTimeCompareString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function issueSessionToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = Buffer.from(JSON.stringify({ exp: expiresAt, nonce })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

export function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      exp?: number;
    };
    return typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export function getAdminAuthStatus(): AdminAuthStatus {
  const envPass = process.env.PORTFOLIO_ADMIN_PASSCODE?.trim();
  const mode: AdminAuthStatus['mode'] = envPass
    ? 'env'
    : claimedCredential
      ? 'claimed'
      : 'unclaimed';
  return {
    mode,
    githubWriteReady: Boolean(process.env.GITHUB_TOKEN?.trim()),
  };
}

export function claimAdminPasscode(
  passcode: string
): { ok: true; token: string; expiresAt: number } | { ok: false; error: string } {
  const envPass = process.env.PORTFOLIO_ADMIN_PASSCODE?.trim();
  if (envPass || claimedCredential) {
    return { ok: false, error: 'Admin passcode is already configured.' };
  }
  if (passcode.length < 6 || passcode.length > 128) {
    return { ok: false, error: 'Passcode must be between 6 and 128 characters.' };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = hashWithSalt(passcode, salt).toString('hex');
  claimedCredential = { salt, hash };

  const session = issueSessionToken();
  return { ok: true, ...session };
}

export function authenticateAdminPasscode(
  passcode: string
): { ok: true; token: string; expiresAt: number } | { ok: false; error: string } {
  const envPass = process.env.PORTFOLIO_ADMIN_PASSCODE?.trim();
  if (envPass) {
    if (constantTimeCompareString(passcode, envPass)) {
      const session = issueSessionToken();
      return { ok: true, ...session };
    }
    return { ok: false, error: 'Incorrect passcode.' };
  }

  if (!claimedCredential) {
    return { ok: false, error: 'Admin passcode has not been set yet.' };
  }

  const derived = hashWithSalt(passcode, claimedCredential.salt);
  const stored = Buffer.from(claimedCredential.hash, 'hex');
  if (derived.length === stored.length && crypto.timingSafeEqual(derived, stored)) {
    const session = issueSessionToken();
    return { ok: true, ...session };
  }
  return { ok: false, error: 'Incorrect passcode.' };
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const customHeader = req.headers['x-portfolio-admin-token'];
  const customToken =
    typeof customHeader === 'string'
      ? customHeader.trim()
      : Array.isArray(customHeader)
        ? (customHeader[0] || '').trim()
        : '';

  const authHeader = req.headers.authorization || '';
  const bearerMatch = authHeader.match(/^Bearer\s+(.+)$/i);

  const bodyObj = req.body as Record<string, unknown> | undefined;
  const bodyToken = typeof bodyObj?.adminToken === 'string' ? bodyObj.adminToken.trim() : '';

  const token = customToken || bodyToken || (bearerMatch ? bearerMatch[1].trim() : '');

  if (!token || !verifySessionToken(token)) {
    res.status(401).json({ error: 'Unauthorized. Please unlock with your admin passcode.' });
    return;
  }
  next();
}
