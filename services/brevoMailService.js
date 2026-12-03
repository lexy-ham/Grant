import axios from 'axios';
import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const TEMPLATES_DIR = join(__dirname, '..', 'templates', 'email');

const BREVO_API_KEY = process.env.BREVO_API_KEY;
const FROM_EMAIL = process.env.FROM_EMAIL || 'noreply@grantportal.com';
const FROM_NAME = process.env.FROM_NAME || 'Health & Community Grant Program';

// ── Template loader ───────────────────────────────────────────────────────────

function loadTemplate(filename) {
  const path = join(TEMPLATES_DIR, filename);
  if (!existsSync(path)) {
    console.warn(`Email template not found: ${path}`);
    return null;
  }
  return readFileSync(path, 'utf8');
}

function renderTemplate(template, variables) {
  if (!template) return '';
  return Object.entries(variables).reduce((html, [key, value]) => {
    return html.replace(new RegExp(`{{${key}}}`, 'g'), value ?? '');
  }, template);
}

// ── Core send function ────────────────────────────────────────────────────────

export async function sendEmail({ to, subject, htmlContent, textContent, cc, replyTo }) {
  if (!BREVO_API_KEY) {
    throw new Error('BREVO_API_KEY not configured');
  }

  const payload = {
    sender: { name: FROM_NAME, email: FROM_EMAIL },
    to: Array.isArray(to)
      ? to.map(email => (typeof email === 'string' ? { email } : email))
      : [{ email: to }],
    subject,
    htmlContent,
    ...(textContent && { textContent }),
    ...(cc && { cc: Array.isArray(cc) ? cc.map(e => ({ email: e })) : [{ email: cc }] }),
    ...(replyTo && { replyTo: { email: replyTo } }),
  };

  const response = await axios.post(
    'https://api.brevo.com/v3/smtp/email',
    payload,
    {
      headers: {
        'api-key': BREVO_API_KEY,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      timeout: 15000,
    }
  );

  console.log(`✉️  Email sent to ${to} — messageId: ${response.data.messageId}`);
  return response.data;
}

// ── Specific email senders ────────────────────────────────────────────────────

export async function sendWelcomeEmail(applicant) {
  const template = loadTemplate('welcome.html');
  const html = renderTemplate(template, {
    NAME: applicant.fullName || applicant.name || 'Applicant',
    GRANT_AMOUNT: applicant.grantBalance
      ? `$${Number(applicant.grantBalance).toLocaleString()}`
      : '$0',
    APPLICATION_ID: applicant.id || applicant._id || 'N/A',
    EMAIL: applicant.email || '',
    YEAR: new Date().getFullYear().toString(),
  });

  return sendEmail({
    to: applicant.email,
    subject: '🎉 Your Grant Application Has Been Received!',
    htmlContent: html || `<p>Dear ${applicant.fullName}, your application has been received. Your pre-qualified grant amount is $${applicant.grantBalance?.toLocaleString() || '0'}.</p>`,
  });
}

export async function sendApprovalEmail(applicant, grantAmount) {
  const template = loadTemplate('approval.html');
  const amount = grantAmount || applicant.grantBalance || 0;
  const html = renderTemplate(template, {
    NAME: applicant.fullName || applicant.name || 'Applicant',
    GRANT_AMOUNT: `$${Number(amount).toLocaleString()}`,
    DASHBOARD_URL: process.env.APP_URL || 'https://grantportal.zevcloud.app',
    YEAR: new Date().getFullYear().toString(),
  });

  return sendEmail({
    to: applicant.email,
    subject: '✅ Grant Payment Approved — Funds Ready for Withdrawal',
    htmlContent: html || `<p>Dear ${applicant.fullName}, your payment has been approved. Your grant of $${Number(amount).toLocaleString()} is ready for withdrawal.</p>`,
  });
}

export async function sendRejectionEmail(applicant, reason) {
  const template = loadTemplate('rejection.html');
  const html = renderTemplate(template, {
    NAME: applicant.fullName || applicant.name || 'Applicant',
    REASON: reason || 'Your payment could not be verified.',
    SUPPORT_CONTACT: 'grant@gmail.com | WhatsApp: +19040403574',
    WHATSAPP_URL: 'https://wa.me/19040403574',
    YEAR: new Date().getFullYear().toString(),
  });

  return sendEmail({
    to: applicant.email,
    subject: '⚠️ Action Required — Payment Issue with Your Grant Application',
    htmlContent: html || `<p>Dear ${applicant.fullName}, there was an issue with your payment. Reason: ${reason}. Please contact support.</p>`,
  });
}

export async function sendPaymentConfirmEmail(applicant, tier) {
  const template = loadTemplate('payment_confirm.html');
  const tierPrices = { lite: 350, super: 500, superelite: 800 };
  const tierTimes = { lite: '2–4 hours', super: '30–60 minutes', superelite: 'Instant' };

  const html = renderTemplate(template, {
    NAME: applicant.fullName || applicant.name || 'Applicant',
    TIER: (tier || 'lite').replace('superelite', 'SuperElite').replace('super', 'Super').replace('lite', 'Lite'),
    AMOUNT: `$${tierPrices[tier] || 350}`,
    PROCESSING_TIME: tierTimes[tier] || '2–4 hours',
    YEAR: new Date().getFullYear().toString(),
  });

  return sendEmail({
    to: applicant.email,
    subject: '📦 Payment Received — Processing Your Grant',
    htmlContent: html || `<p>Dear ${applicant.fullName}, your payment has been received and is being processed.</p>`,
  });
}
