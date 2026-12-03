import nodemailer from 'nodemailer';
import {
  sendEmail as brevoSend,
  sendWelcomeEmail as brevoWelcome,
  sendApprovalEmail as brevoApproval,
  sendRejectionEmail as brevoRejection,
  sendPaymentConfirmEmail as brevoPaymentConfirm,
} from './brevoMailService.js';

// ── Nodemailer SMTP fallback ───────────────────────────────────────────────────

function createSmtpTransport() {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587');
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    tls: { rejectUnauthorized: false },
  });
}

// ── Generic delivery with Brevo → SMTP fallback ───────────────────────────────

export async function deliverEmail(options) {
  // Try Brevo first
  if (process.env.BREVO_API_KEY) {
    try {
      return await brevoSend(options);
    } catch (err) {
      console.warn('⚠️  Brevo send failed, trying SMTP fallback:', err.message);
    }
  }

  // SMTP fallback
  const transport = createSmtpTransport();
  if (transport) {
    try {
      const result = await transport.sendMail({
        from: `"${process.env.FROM_NAME || 'Grant Program'}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
        to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
        subject: options.subject,
        html: options.htmlContent,
        text: options.textContent,
      });
      console.log(`📧 Email sent via SMTP: ${result.messageId}`);
      return result;
    } catch (err) {
      console.error('❌ SMTP send failed:', err.message);
      throw err;
    }
  }

  // Log-only mode if no email provider configured
  console.log(`📭 [EMAIL LOG - no provider] To: ${options.to} | Subject: ${options.subject}`);
  return { messageId: `log-${Date.now()}`, logged: true };
}

// ── Specific delivery wrappers ────────────────────────────────────────────────

export async function deliverWelcome(applicant) {
  if (!applicant?.email) {
    console.warn('deliverWelcome: no email address for applicant', applicant?.id);
    return null;
  }
  try {
    if (process.env.BREVO_API_KEY) return await brevoWelcome(applicant);
    return await deliverEmail({
      to: applicant.email,
      subject: '🎉 Your Grant Application Has Been Received!',
      htmlContent: `<p>Dear ${applicant.fullName}, your application was received. Pre-qualified amount: $${Number(applicant.grantBalance || 0).toLocaleString()}.</p>`,
    });
  } catch (err) {
    console.error('deliverWelcome error:', err.message);
  }
}

export async function deliverApproval(applicant, amount) {
  if (!applicant?.email) return null;
  try {
    if (process.env.BREVO_API_KEY) return await brevoApproval(applicant, amount);
    return await deliverEmail({
      to: applicant.email,
      subject: '✅ Grant Payment Approved',
      htmlContent: `<p>Dear ${applicant.fullName}, your payment is approved. $${Number(amount || applicant.grantBalance || 0).toLocaleString()} is ready for withdrawal.</p>`,
    });
  } catch (err) {
    console.error('deliverApproval error:', err.message);
  }
}

export async function deliverRejection(applicant, reason) {
  if (!applicant?.email) return null;
  try {
    if (process.env.BREVO_API_KEY) return await brevoRejection(applicant, reason);
    return await deliverEmail({
      to: applicant.email,
      subject: '⚠️ Action Required — Payment Issue',
      htmlContent: `<p>Dear ${applicant.fullName}, there was an issue with your payment: ${reason}. Please contact support.</p>`,
    });
  } catch (err) {
    console.error('deliverRejection error:', err.message);
  }
}

export async function deliverPaymentConfirm(applicant, tier) {
  if (!applicant?.email) return null;
  try {
    if (process.env.BREVO_API_KEY) return await brevoPaymentConfirm(applicant, tier);
    return await deliverEmail({
      to: applicant.email,
      subject: '📦 Payment Received',
      htmlContent: `<p>Dear ${applicant.fullName}, your ${tier} payment has been received and is being processed.</p>`,
    });
  } catch (err) {
    console.error('deliverPaymentConfirm error:', err.message);
  }
}
