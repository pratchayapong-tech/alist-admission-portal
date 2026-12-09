import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import { env } from './config/env';
import { authenticateRequest } from './middleware/auth';
import announcementsRouter from './routes/announcements';
import authRouter from './routes/auth';
import backupsRouter from './routes/backups';
import healthRouter from './routes/health';
import meRouter from './routes/me';
import resultsRouter from './routes/results';
import storageRouter from './routes/storage';
import studentsRouter from './routes/students';
import usersRouter from './routes/users';

const app = express();

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server / curl / same-origin requests with no Origin header
      if (!origin) {
        callback(null, true);
        return;
      }
      if (env.frontendUrls.includes('*') || env.frontendUrls.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin not allowed by CORS: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '5mb' }));

// Public health check
app.get('/', (_req, res) => {
  res.json({
    service: 'A-list Admission Consultation API',
    status: 'running',
    health: '/api/health',
  });
});

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);

// All routes below require a valid Supabase Auth Bearer JWT
app.use('/api', authenticateRequest);

app.use('/api/me', meRouter);
app.use('/api/students', studentsRouter);
app.use('/api/announcements', announcementsRouter);
app.use('/api/results', resultsRouter);
app.use('/api/users', usersRouter);
app.use('/api/storage', storageRouter);
app.use('/api/backups', backupsRouter);

// Fallback 404
app.use((_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Central error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled API error:', err);
  res.status(500).json({ error: err.message || 'Internal server error.' });
});

export default app;
