#!/usr/bin/env node
/**
 * Migration Script: Local JSON → MongoDB
 * Usage: node scripts/migrate-json-to-mongodb.js
 *
 * Reads data/submissions.json, data/transactions.json, data/accounts.json
 * and inserts records into MongoDB collections. Skips duplicates gracefully.
 */

import mongoose from 'mongoose';
import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '..', 'data');
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/grant_portal';

// ── Schemas (duplicated here so script is standalone) ─────────────────────────

const submissionSchema = new mongoose.Schema({
  fullName: String, address: String, state: String, zipCode: String,
  ssn: String, ssnHash: String, phoneNumber: String, email: String,
  dateOfBirth: String, employmentStatus: String, annualIncome: String,
  housingStatus: String, dependents: Number, idType: String, idNumber: String,
  idDocUrl: String, grantBalance: Number, status: String, tier: String,
  ipAddress: String, approvalDate: String, nextDisbursement: String,
  upgradeSubmittedAt: String, createdAt: Date, updatedAt: Date,
}, { timestamps: true });

const transactionSchema = new mongoose.Schema({
  submissionId: String, type: String, tier: String, amount: Number,
  method: String, status: String, paymentProofUrl: String,
  referenceId: String, notes: String, createdAt: Date, updatedAt: Date,
}, { timestamps: true });

const accountSchema = new mongoose.Schema({
  submissionId: String, fullName: String, email: String, phoneNumber: String,
  pin: String, grantBalance: Number, tier: String, status: String,
  createdAt: Date, updatedAt: Date,
}, { timestamps: true });

const Submission = mongoose.model('Submission', submissionSchema);
const Transaction = mongoose.model('Transaction', transactionSchema);
const Account = mongoose.model('Account', accountSchema);

// ── Helpers ───────────────────────────────────────────────────────────────────

function readJSON(filename) {
  const path = join(DATA_DIR, filename);
  if (!existsSync(path)) {
    console.log(`  ⚠️  File not found: ${path}, skipping.`);
    return [];
  }
  try {
    const content = readFileSync(path, 'utf8').trim();
    if (!content || content === '[]') return [];
    return JSON.parse(content);
  } catch (err) {
    console.error(`  ❌ Failed to parse ${filename}:`, err.message);
    return [];
  }
}

async function migrateCollection(Model, records, name, uniqueField) {
  if (!records || records.length === 0) {
    console.log(`  📂 ${name}: no records to migrate`);
    return { inserted: 0, skipped: 0 };
  }

  let inserted = 0;
  let skipped = 0;

  for (const record of records) {
    try {
      // Check for duplicate by uniqueField if provided
      if (uniqueField && record[uniqueField]) {
        const exists = await Model.findOne({ [uniqueField]: record[uniqueField] });
        if (exists) {
          skipped++;
          continue;
        }
      }

      // Strip local id field to let MongoDB generate _id
      const { id, _id, ...data } = record;
      await new Model({
        ...data,
        createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
        updatedAt: data.updatedAt ? new Date(data.updatedAt) : new Date(),
      }).save();
      inserted++;
    } catch (err) {
      if (err.code === 11000) {
        skipped++;
      } else {
        console.error(`  ⚠️  Error inserting record:`, err.message);
      }
    }
  }

  return { inserted, skipped };
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n🚀 Grant Portal — JSON → MongoDB Migration');
  console.log('='.repeat(50));
  console.log(`📡 Connecting to: ${MONGODB_URI.replace(/\/\/.*@/, '//***@')}\n`);

  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 15000,
    });
    console.log('✅ Connected to MongoDB\n');
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB:', err.message);
    console.error('   Make sure MongoDB is running and MONGODB_URI is correct.');
    process.exit(1);
  }

  // Migrate Submissions
  console.log('📋 Migrating Submissions...');
  const submissions = readJSON('submissions.json');
  const subResult = await migrateCollection(Submission, submissions, 'Submissions', 'ssnHash');
  console.log(`  ✅ Inserted: ${subResult.inserted} | Skipped: ${subResult.skipped}\n`);

  // Migrate Transactions
  console.log('💳 Migrating Transactions...');
  const transactions = readJSON('transactions.json');
  const txResult = await migrateCollection(Transaction, transactions, 'Transactions', 'referenceId');
  console.log(`  ✅ Inserted: ${txResult.inserted} | Skipped: ${txResult.skipped}\n`);

  // Migrate Accounts
  console.log('👤 Migrating Accounts...');
  const accounts = readJSON('accounts.json');
  const accResult = await migrateCollection(Account, accounts, 'Accounts', 'submissionId');
  console.log(`  ✅ Inserted: ${accResult.inserted} | Skipped: ${accResult.skipped}\n`);

  // Summary
  const totalInserted = subResult.inserted + txResult.inserted + accResult.inserted;
  const totalSkipped = subResult.skipped + txResult.skipped + accResult.skipped;
  console.log('='.repeat(50));
  console.log(`🎉 Migration complete!`);
  console.log(`   Total inserted: ${totalInserted}`);
  console.log(`   Total skipped (duplicates): ${totalSkipped}`);
  console.log('='.repeat(50));

  await mongoose.disconnect();
  process.exit(0);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
