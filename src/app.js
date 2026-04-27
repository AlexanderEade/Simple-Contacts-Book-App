import express from 'express';
import rateLimit from 'express-rate-limit';
import { contactsRouter } from './routes/contacts.js';

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});

/**
 * Creates and configures the Express application.
 *
 * @param {import('better-sqlite3').Database} db - An open SQLite database instance.
 * @returns {express.Application}
 */
export function createApp(db) {
  const app = express();

  app.use(express.json());

  // Apply rate limiting to all routes
  app.use(apiLimiter);

  // Health-check endpoint
  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  // Contacts resource
  app.use('/contacts', contactsRouter(db));

  // 404 handler for unknown routes
  app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

  return app;
}
