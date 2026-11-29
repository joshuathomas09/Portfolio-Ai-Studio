import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {
  authenticateAdminPasscode,
  claimAdminPasscode,
  getAdminAuthStatus,
  requireAdminAuth,
} from './server/adminAuth.ts';
import {
  getAllowedRepoFiles,
  getPortfolioData,
  getPreviewAssetBuffer,
  publishPortfolioEditsToGitHub,
  uploadFileToGitHub,
  type PortfolioEditsInput,
} from './server/githubSync.ts';

interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  submittedAt: string;
}

const PORT = Number(process.env.PORT) || 3000;
const GITHUB_RAW_BASE = 'https://raw.githubusercontent.com/joshuathomas09/JoshuaThomas_Portfolio/main/';
const recentSubmissions: ContactSubmission[] = [];

function getContentTypeForFile(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase();
  switch (ext) {
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.webp':
      return 'image/webp';
    case '.gif':
      return 'image/gif';
    case '.svg':
      return 'image/svg+xml';
    case '.pdf':
      return 'application/pdf';
    case '.xlsx':
      return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    default:
      return 'application/octet-stream';
  }
}

async function createServer() {
  const app = express();
  const smallJson = express.json({ limit: '64kb' });
  const mediumJson = express.json({ limit: '1mb' });
  const uploadJson = express.json({ limit: '12mb' });

  // Live GitHub portfolio auto-seeding endpoint
  app.get('/api/portfolio', async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === 'true';
      const data = await getPortfolioData(forceRefresh);
      res.setHeader('Cache-Control', 'no-store');
      res.json(data);
    } catch (error) {
      console.error('Failed to build portfolio payload:', error);
      res.status(500).json({ error: 'Unable to load portfolio data from GitHub.' });
    }
  });

  // Allowlisted proxy for GitHub repository assets (images & PDFs)
  app.get('/api/github-asset', async (req, res) => {
    const fileParam = typeof req.query.file === 'string' ? req.query.file.trim() : '';
    if (!fileParam || fileParam.includes('..') || fileParam.includes('/') || fileParam.includes('\\')) {
      res.status(400).json({ error: 'Invalid file parameter.' });
      return;
    }

    // Ensure repo allowlist is warmed up
    let allowed = getAllowedRepoFiles();
    if (!allowed.has(fileParam)) {
      await getPortfolioData(false);
      allowed = getAllowedRepoFiles();
    }

    if (!allowed.has(fileParam)) {
      res.status(404).json({ error: 'Asset not found in portfolio repository.' });
      return;
    }

    try {
      const contentType = getContentTypeForFile(fileParam);
      const previewBuffer = getPreviewAssetBuffer(fileParam);
      if (previewBuffer) {
        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', 'no-store');
        if (contentType === 'application/pdf') {
          res.setHeader('Content-Disposition', `inline; filename="${fileParam.replace(/"/g, '')}"`);
        }
        res.send(previewBuffer);
        return;
      }

      const targetUrl = `${GITHUB_RAW_BASE}${encodeURIComponent(fileParam)}`;
      const upstream = await fetch(targetUrl, {
        headers: { 'User-Agent': 'JoshuaThomas-Portfolio-Sync' },
      });

      if (!upstream.ok) {
        res.status(upstream.status).json({ error: 'Failed to retrieve asset from GitHub.' });
        return;
      }

      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      if (contentType === 'application/pdf') {
        res.setHeader('Content-Disposition', `inline; filename="${fileParam.replace(/"/g, '')}"`);
      }

      const buffer = Buffer.from(await upstream.arrayBuffer());
      res.send(buffer);
    } catch (error) {
      console.error('Asset proxy error:', error);
      res.status(502).json({ error: 'Upstream GitHub asset fetch failed.' });
    }
  });

  app.use('/api/admin', (req, res, next) => {
    res.on('finish', () => {
      console.log(`[admin] ${req.method} ${req.originalUrl} -> ${res.statusCode}`);
    });
    next();
  });

  // Admin Quick Edit authentication & GitHub publishing endpoints
  app.get('/api/admin/status', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(getAdminAuthStatus());
  });

  app.post('/api/admin/claim', smallJson, (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const passcode = typeof body?.passcode === 'string' ? body.passcode : '';
    const result = claimAdminPasscode(passcode);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.post('/api/admin/login', smallJson, (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const passcode = typeof body?.passcode === 'string' ? body.passcode : '';
    const result = authenticateAdminPasscode(passcode);
    if (!result.ok) {
      res.status(401).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.post(
    '/api/admin/upload',
    uploadJson,
    requireAdminAuth,
    async (req, res) => {
      const body = req.body as Record<string, unknown> | undefined;
      const fileName = typeof body?.fileName === 'string' ? body.fileName : '';
      const base64Content = typeof body?.base64Content === 'string' ? body.base64Content : '';
      const commitMessage =
        typeof body?.commitMessage === 'string' ? body.commitMessage : undefined;

      try {
        const result = await uploadFileToGitHub({
          fileName,
          base64Content,
          commitMessage,
        });
        res.json(result);
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'File upload failed.',
        });
      }
    }
  );

  const handlePortfolioUpdate: express.RequestHandler = async (req, res) => {
    const body = req.body as Partial<PortfolioEditsInput> | undefined;
    if (
      !body ||
      !Array.isArray(body.projects) ||
      !Array.isArray(body.experience) ||
      !Array.isArray(body.education) ||
      !Array.isArray(body.certifications) ||
      !Array.isArray(body.aboutParagraphs) ||
      !body.contact
    ) {
      res.status(400).json({ error: 'Invalid portfolio payload.' });
      return;
    }

    try {
      const result = await publishPortfolioEditsToGitHub({
        profileHeadline: body.profileHeadline,
        aboutParagraphs: body.aboutParagraphs,
        projects: body.projects,
        experience: body.experience,
        education: body.education,
        certifications: body.certifications,
        contact: body.contact,
        commitMessage: body.commitMessage,
      });
      res.json(result);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to publish portfolio edits.',
      });
    }
  };

  app.post('/api/admin/portfolio', mediumJson, requireAdminAuth, handlePortfolioUpdate);
  app.put('/api/admin/portfolio', mediumJson, requireAdminAuth, handlePortfolioUpdate);

  // Validated contact form submission endpoint
  app.post('/api/contact', smallJson, (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const subject = typeof body?.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    if (name.length < 2 || name.length > 120) {
      res.status(400).json({ error: 'Please provide your name (2–120 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (subject.length < 3 || subject.length > 160) {
      res.status(400).json({ error: 'Please include a short subject (3–160 characters).' });
      return;
    }
    if (message.length < 10 || message.length > 3000) {
      res.status(400).json({ error: 'Please write a message of at least 10 characters.' });
      return;
    }

    const submission: ContactSubmission = {
      id: `msg_${Date.now().toString(36)}`,
      name,
      email,
      subject,
      message,
      submittedAt: new Date().toISOString(),
    };
    recentSubmissions.unshift(submission);
    if (recentSubmissions.length > 50) recentSubmissions.pop();

    res.status(201).json({
      ok: true,
      id: submission.id,
      submittedAt: submission.submittedAt,
    });
  });

  // Never let unmatched /api/* routes fall through to HTML SPA fallback
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Ensure JSON parser errors (e.g., 413 Payload Too Large, malformed JSON) return JSON on /api/*
  app.use(
    (
      err: { status?: number; statusCode?: number; type?: string; message?: string },
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (req.path.startsWith('/api/')) {
        const status = err.status || err.statusCode || (err.type === 'entity.too.large' ? 413 : 400);
        res.status(status).json({
          error:
            err.type === 'entity.too.large'
              ? 'Upload or request payload is too large.'
              : err.message || 'Request failed.',
        });
        return;
      }
      next(err);
    }
  );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
