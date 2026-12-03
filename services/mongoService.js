import mongoose from 'mongoose';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '..', 'data');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/grant_portal';

let isConnected = false;

// ── Mongoose Schemas ──────────────────────────────────────────────────────────

const submissionSchema = new mongoose.Schema({
  fullName: String,
  address: String,
  state: String,
  zipCode: String,
  ssn: String,           // encrypted/hashed
  ssnHash: String,
  phoneNumber: String,
  email: String,
  dateOfBirth: String,
  employmentStatus: String,
  annualIncome: String,
  housingStatus: String,
  dependents: Number,
  idType: String,
  idNumber: String,
  idDocUrl: String,
  grantBalance: Number,
  status: { type: String, default: 'Qualified' },
  tier: { type: String, default: null },
  ipAddress: String,
  approvalDate: String,
  nextDisbursement: String,
  upgradeSubmittedAt: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const transactionSchema = new mongoose.Schema({
  submissionId: String,
  type: { type: String, enum: ['upgrade', 'withdrawal', 'deposit'] },
  tier: String,
  amount: Number,
  method: String,
  status: { type: String, default: 'pending' },
  paymentProofUrl: String,
  referenceId: String,
  notes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const accountSchema = new mongoose.Schema({
  submissionId: String,
  fullName: String,
  email: String,
  phoneNumber: String,
  pin: String,
  grantBalance: Number,
  tier: String,
  status: { type: String, default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const Submission = mongoose.models.Submission || mongoose.model('Submission', submissionSchema);
const Transaction = mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);
const Account = mongoose.models.Account || mongoose.model('Account', accountSchema);

// ── Connection ────────────────────────────────────────────────────────────────

export async function connectMongo() {
  if (isConnected) return true;
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
    });
    isConnected = true;
    console.log('✅ MongoDB connected:', MONGODB_URI.replace(/\/\/.*@/, '//***@'));
    return true;
  } catch (err) {
    console.warn('⚠️  MongoDB unavailable, falling back to local JSON storage:', err.message);
    return false;
  }
}

// ── JSON file helpers ─────────────────────────────────────────────────────────

function readJSON(filename) {
  const path = join(DATA_DIR, filename);
  if (!existsSync(path)) return [];
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return [];
  }
}

function writeJSON(filename, data) {
  const path = join(DATA_DIR, filename);
  writeFileSync(path, JSON.stringify(data, null, 2), 'utf8');
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// ── Submissions ───────────────────────────────────────────────────────────────

export async function getSubmissions() {
  if (isConnected) {
    return await Submission.find().sort({ createdAt: -1 }).lean();
  }
  return readJSON('submissions.json');
}

export async function getSubmissionById(id) {
  if (isConnected) {
    return await Submission.findById(id).lean();
  }
  const data = readJSON('submissions.json');
  return data.find(s => s.id === id || s._id === id) || null;
}

export async function saveSubmission(data) {
  if (isConnected) {
    const doc = new Submission(data);
    await doc.save();
    return doc.toObject();
  }
  const submissions = readJSON('submissions.json');
  const newEntry = { id: generateId(), ...data, createdAt: new Date().toISOString() };
  submissions.push(newEntry);
  writeJSON('submissions.json', submissions);
  return newEntry;
}

export async function updateSubmission(id, updates) {
  if (isConnected) {
    const doc = await Submission.findByIdAndUpdate(
      id,
      { ...updates, updatedAt: new Date() },
      { new: true }
    ).lean();
    return doc;
  }
  const submissions = readJSON('submissions.json');
  const idx = submissions.findIndex(s => s.id === id || s._id === id);
  if (idx === -1) return null;
  submissions[idx] = { ...submissions[idx], ...updates, updatedAt: new Date().toISOString() };
  writeJSON('submissions.json', submissions);
  return submissions[idx];
}

// ── Transactions ──────────────────────────────────────────────────────────────

export async function getTransactions() {
  if (isConnected) {
    return await Transaction.find().sort({ createdAt: -1 }).lean();
  }
  return readJSON('transactions.json');
}

export async function getTransactionsBySubmission(submissionId) {
  if (isConnected) {
    return await Transaction.find({ submissionId }).sort({ createdAt: -1 }).lean();
  }
  const data = readJSON('transactions.json');
  return data.filter(t => t.submissionId === submissionId);
}

export async function saveTransaction(data) {
  if (isConnected) {
    const doc = new Transaction(data);
    await doc.save();
    return doc.toObject();
  }
  const transactions = readJSON('transactions.json');
  const newEntry = { id: generateId(), ...data, createdAt: new Date().toISOString() };
  transactions.push(newEntry);
  writeJSON('transactions.json', transactions);
  return newEntry;
}

export async function updateTransaction(id, updates) {
  if (isConnected) {
    return await Transaction.findByIdAndUpdate(
      id,
      { ...updates, updatedAt: new Date() },
      { new: true }
    ).lean();
  }
  const transactions = readJSON('transactions.json');
  const idx = transactions.findIndex(t => t.id === id || t._id === id);
  if (idx === -1) return null;
  transactions[idx] = { ...transactions[idx], ...updates, updatedAt: new Date().toISOString() };
  writeJSON('transactions.json', transactions);
  return transactions[idx];
}

// ── Accounts ──────────────────────────────────────────────────────────────────

export async function getAccounts() {
  if (isConnected) {
    return await Account.find().sort({ createdAt: -1 }).lean();
  }
  return readJSON('accounts.json');
}

export async function getAccountBySubmissionId(submissionId) {
  if (isConnected) {
    return await Account.findOne({ submissionId }).lean();
  }
  const data = readJSON('accounts.json');
  return data.find(a => a.submissionId === submissionId) || null;
}

export async function saveAccount(data) {
  if (isConnected) {
    const doc = new Account(data);
    await doc.save();
    return doc.toObject();
  }
  const accounts = readJSON('accounts.json');
  const newEntry = { id: generateId(), ...data, createdAt: new Date().toISOString() };
  accounts.push(newEntry);
  writeJSON('accounts.json', accounts);
  return newEntry;
}

export async function updateAccount(id, updates) {
  if (isConnected) {
    return await Account.findByIdAndUpdate(
      id,
      { ...updates, updatedAt: new Date() },
      { new: true }
    ).lean();
  }
  const accounts = readJSON('accounts.json');
  const idx = accounts.findIndex(a => a.id === id || a._id === id);
  if (idx === -1) return null;
  accounts[idx] = { ...accounts[idx], ...updates, updatedAt: new Date().toISOString() };
  writeJSON('accounts.json', accounts);
  return accounts[idx];
}

export { Submission, Transaction, Account };
