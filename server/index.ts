import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';

import { createCustomerRouter } from './routes/customers.js';
import { createProductRouter } from './routes/products.js';
import { createInvoiceRouter } from './routes/invoices.js';
import { createSettingsRouter } from './routes/settings.js';
import { createPdfRouter } from './routes/pdf.js';
import { createExportRouter } from './routes/export.js';
import { createBackupRouter } from './routes/backup.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: ['http://localhost:3001', 'http://127.0.0.1:3001'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: false,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static Assets (Logos, Public files)
const publicDir = path.resolve(__dirname, '../public');
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    mode: 'offline',
    time: new Date().toISOString(),
    engine: 'Node.js + Express + SQLite + Prisma',
  });
});

// API Routes
app.use('/api/customers', createCustomerRouter(prisma));
app.use('/api/products', createProductRouter(prisma));
app.use('/api/invoices', createInvoiceRouter(prisma));
app.use('/api/settings', createSettingsRouter(prisma));
app.use('/api/pdf', createPdfRouter(prisma));
app.use('/api/export', createExportRouter(prisma));
app.use('/api/backup', createBackupRouter(prisma));

// Production Static Client (Vite Dist)
const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Global error handler — never leak internal details to the client
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ success: false, error: 'Interner Serverfehler' });
});

// Start server
const portNumber = Number(PORT) || 3001;
app.listen(portNumber, '127.0.0.1', () => {
  console.log(`\n======================================================`);
  console.log(`🚀 HISORA Offline Server running on http://127.0.0.1:${portNumber}`);
  console.log(`📁 Database: SQLite (data/app.db)`);
  console.log(`⚡ Mode: 100% Offline Standalone (localhost only)`);
  console.log(`======================================================\n`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
