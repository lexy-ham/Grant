import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';

import { authenticateToken, requireAdmin, generateToken } from './middleware/auth.js';
import {
  connectMongo,
  getSubmissions, getSubmissionById, saveSubmission, updateSubmission,
  getTransactions, getTransactionsBySubmission, saveTransaction, updateTransaction,
  getAccounts, getAccountBySubmissionId, saveAccount, updateAccount,
} from './services/mongoService.js';
import {
  deliverWelcome, deliverApproval, deliverRejection, deliverPaymentConfirm,
} from './services/emailDeliveryService.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@grantportal.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'ChangeThisPassword123!';
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || '*';

// ── App setup ─────────────────────────────────────────────────────────────────

const app = express();
const httpServer = createServer(app);

// Socket.IO
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: FRONTEND_ORIGIN,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
});

// ── Middleware ────────────────────────────────────────────────────────────────

app.use(helmet({
  contentSecurityPolicy: false,   // disabled so SPA scripts load
  crossOriginEmbedderPolicy: false,
}));

app.use(cors({
  origin: FRONTEND_ORIGIN,
  credentials: true,
}));

app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Socket.IO ─────────────────────────────────────────────────────────────────

io.on('connection', (socket) => {
  console.log(`🔌 Socket connected: ${socket.id}`);

  socket.on('admin:join', () => {
    socket.join('admin-room');
    console.log(`👑 Admin joined room: ${socket.id}`);
  });

  socket.on('disconnect', () => {
    console.log(`❌ Socket disconnected: ${socket.id}`);
  });
});

// Helper to emit to admin room
function emitToAdmins(event, data) {
  io.to('admin-room').emit(event, { ...data, timestamp: new Date().toISOString() });
}

// ── Health check ──────────────────────────────────────────────────────────────

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Grant Portal API',
    version: '11.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// ── Auth routes ───────────────────────────────────────────────────────────────

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    const token = generateToken({ email, role: 'admin', name: 'Admin' }, '12h');
    return res.json({ token, role: 'admin', name: 'Admin', email });
  }

  return res.status(401).json({ error: 'Invalid credentials' });
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

// ── Submissions routes ────────────────────────────────────────────────────────

app.get('/api/submissions', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const submissions = await getSubmissions();
    res.json({ data: submissions, count: submissions.length });
  } catch (err) {
    console.error('GET /api/submissions error:', err);
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
});

app.get('/api/submissions/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const submission = await getSubmissionById(req.params.id);
    if (!submission) return res.status(404).json({ error: 'Submission not found' });
    res.json({ data: submission });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch submission' });
  }
});

app.post('/api/submissions', async (req, res) => {
  try {
    const submission = await saveSubmission(req.body);
    emitToAdmins('submission:new', { submission });

    // Send welcome email (non-blocking)
    if (submission.email) {
      deliverWelcome(submission).catch(e => console.warn('Welcome email failed:', e.message));
    }

    res.status(201).json({ data: submission, message: 'Application submitted successfully' });
  } catch (err) {
    console.error('POST /api/submissions error:', err);
    res.status(500).json({ error: 'Failed to save submission' });
  }
});

app.put('/api/submissions/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const updated = await updateSubmission(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Submission not found' });
    emitToAdmins('submission:updated', { submission: updated });
    res.json({ data: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update submission' });
  }
});

// ── Admin approval/rejection ───────────────────────────────────────────────────

app.post('/api/admin/approve/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { grantAmount, notes } = req.body;
    const submission = await getSubmissionById(req.params.id);
    if (!submission) return res.status(404).json({ error: 'Submission not found' });

    const updated = await updateSubmission(req.params.id, {
      status: 'Approved',
      approvedAt: new Date().toISOString(),
      approvedBy: req.user.email,
      adminNotes: notes,
    });

    const amount = grantAmount || submission.grantBalance;
    emitToAdmins('payment:approved', { submission: updated, amount });

    // Notify applicant
    if (submission.email) {
      deliverApproval(submission, amount).catch(e => console.warn('Approval email failed:', e.message));
    }

    res.json({ data: updated, message: 'Submission approved' });
  } catch (err) {
    console.error('POST /api/admin/approve error:', err);
    res.status(500).json({ error: 'Failed to approve submission' });
  }
});

app.post('/api/admin/reject/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { reason } = req.body;
    const submission = await getSubmissionById(req.params.id);
    if (!submission) return res.status(404).json({ error: 'Submission not found' });

    const updated = await updateSubmission(req.params.id, {
      status: 'Rejected',
      rejectedAt: new Date().toISOString(),
      rejectedBy: req.user.email,
      rejectionReason: reason || 'Payment could not be verified',
    });

    emitToAdmins('payment:rejected', { submission: updated, reason });

    // Notify applicant
    if (submission.email) {
      deliverRejection(submission, reason).catch(e => console.warn('Rejection email failed:', e.message));
    }

    res.json({ data: updated, message: 'Submission rejected' });
  } catch (err) {
    console.error('POST /api/admin/reject error:', err);
    res.status(500).json({ error: 'Failed to reject submission' });
  }
});

// ── Transactions routes ───────────────────────────────────────────────────────

app.get('/api/transactions', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { submissionId } = req.query;
    const transactions = submissionId
      ? await getTransactionsBySubmission(submissionId)
      : await getTransactions();
    res.json({ data: transactions, count: transactions.length });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

app.post('/api/transactions', async (req, res) => {
  try {
    const transaction = await saveTransaction(req.body);
    emitToAdmins('transaction:new', { transaction });

    // Send payment confirmation email
    if (req.body.submissionId && req.body.tier) {
      const submission = await getSubmissionById(req.body.submissionId).catch(() => null);
      if (submission?.email) {
        deliverPaymentConfirm(submission, req.body.tier).catch(e =>
          console.warn('Payment confirm email failed:', e.message)
        );
      }
    }

    res.status(201).json({ data: transaction });
  } catch (err) {
    console.error('POST /api/transactions error:', err);
    res.status(500).json({ error: 'Failed to save transaction' });
  }
});

app.put('/api/transactions/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const updated = await updateTransaction(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Transaction not found' });
    emitToAdmins('transaction:updated', { transaction: updated });
    res.json({ data: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update transaction' });
  }
});

// ── Accounts routes ───────────────────────────────────────────────────────────

app.get('/api/accounts', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const accounts = await getAccounts();
    res.json({ data: accounts, count: accounts.length });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch accounts' });
  }
});

app.post('/api/accounts', async (req, res) => {
  try {
    const account = await saveAccount(req.body);
    res.status(201).json({ data: account });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save account' });
  }
});

app.put('/api/accounts/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const updated = await updateAccount(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Account not found' });
    res.json({ data: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update account' });
  }
});

// ── Static files (production) ─────────────────────────────────────────────────

const distPath = join(__dirname, 'dist');
if (existsSync(distPath)) {
  app.use(express.static(distPath, {
    maxAge: '1d',
    etag: true,
    setHeaders: (res, path) => {
      if (path.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  }));

  // SPA fallback — must use app.use, NOT app.get('*') (Express 5 incompatible)
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(join(distPath, 'index.html'));
  });
}

// ── 404 & error handler ───────────────────────────────────────────────────────

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
});

app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// ── Start ─────────────────────────────────────────────────────────────────────

async function start() {
  await connectMongo();  // connects if MONGODB_URI is set, gracefully falls back

  httpServer.listen(PORT, () => {
    console.log(`\n🚀 Grant Portal Server v11`);
    console.log(`   Port:    ${PORT}`);
    console.log(`   Env:     ${process.env.NODE_ENV || 'development'}`);
    console.log(`   Health:  http://localhost:${PORT}/api/health`);
    console.log('');
  });
}

start().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

export default app;
