import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')!;

serve(async (req) => {
  try {
    const payload = await req.json();
    const record = payload.record;
    const oldRecord = payload.old_record;

    // Only fire when upgrade_status actually changes to approved or rejected
    if (!['approved', 'rejected'].includes(record.upgrade_status)) return new Response('skipped', { status: 200 });
    if (oldRecord?.upgrade_status === record.upgrade_status) return new Response('no change', { status: 200 });
    if (!record.email) return new Response('no email on file', { status: 200 });

    const isApproved = record.upgrade_status === 'approved';
    const tierName = record.tier ? record.tier.charAt(0).toUpperCase() + record.tier.slice(1) : '';
    const portalLink = 'https://communityhealthprograms.netlify.app/#/dashboard';

    const approvedHTML = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <div style="background:linear-gradient(135deg,#059669,#047857);padding:32px;border-radius:12px 12px 0 0;text-align:center;">
          <div style="width:60px;height:60px;background:rgba(255,255,255,0.2);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;">
            <span style="font-size:28px;">✅</span>
          </div>
          <h1 style="color:white;margin:0;font-size:22px;">Your Grant Payment Has Been Approved!</h1>
          <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;">Your ${tierName} upgrade is now active</p>
        </div>
        <div style="background:white;padding:28px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px;">
          <p style="font-size:15px;color:#1e293b;">Dear <strong>${record.full_name}</strong>,</p>
          <p style="font-size:14px;color:#475569;line-height:1.7;">
            Congratulations! Your <strong>${tierName}</strong> upgrade payment has been reviewed and approved by our admin team.
            Your account has been updated and you can now proceed with your grant withdrawal.
          </p>

          <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:16px;margin:20px 0;">
            <p style="font-size:12px;color:#16a34a;font-weight:700;margin:0 0 8px;text-transform:uppercase;letter-spacing:1px;">What's Unlocked</p>
            <p style="font-size:13px;color:#14532d;margin:0;">✓ ${tierName} tier active<br/>✓ Grant balance: $${record.grant_balance?.toLocaleString()}<br/>✓ Withdrawal now available</p>
          </div>

          <div style="text-align:center;margin:24px 0;">
            <a href="${portalLink}" style="background:linear-gradient(135deg,#059669,#047857);color:white;padding:14px 32px;border-radius:99px;text-decoration:none;font-weight:700;font-size:14px;display:inline-block;">
              Go to Dashboard →
            </a>
          </div>

          <p style="font-size:12px;color:#94a3b8;text-align:center;">
            Need help? Contact us: WhatsApp +19040403574 · Telegram t.me/Dev0000000001<br/>
            grant@gmail.com
          </p>
        </div>
      </div>`;

    const rejectedHTML = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <div style="background:linear-gradient(135deg,#dc2626,#b91c1c);padding:32px;border-radius:12px 12px 0 0;text-align:center;">
          <span style="font-size:36px;">📋</span>
          <h1 style="color:white;margin:8px 0 0;font-size:20px;">Update on Your Grant Application</h1>
        </div>
        <div style="background:white;padding:28px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px;">
          <p style="font-size:15px;color:#1e293b;">Dear <strong>${record.full_name}</strong>,</p>
          <p style="font-size:14px;color:#475569;line-height:1.7;">
            We were unable to process your upgrade payment at this time.
          </p>

          ${record.rejection_reason ? `
          <div style="background:#fff1f2;border:1px solid #fecaca;border-radius:10px;padding:16px;margin:16px 0;">
            <p style="font-size:12px;color:#dc2626;font-weight:700;margin:0 0 6px;text-transform:uppercase;">Reason</p>
            <p style="font-size:13px;color:#7f1d1d;margin:0;">${record.rejection_reason}</p>
          </div>` : ''}

          <p style="font-size:14px;color:#475569;">You can resubmit your payment or contact our support team for assistance.</p>

          <div style="text-align:center;margin:24px 0;">
            <a href="https://communityhealthprograms.netlify.app/#/upgrade" style="background:#0e7490;color:white;padding:12px 28px;border-radius:99px;text-decoration:none;font-weight:700;font-size:14px;display:inline-block;margin:0 6px;">
              Try Again
            </a>
            <a href="https://wa.me/19040403574" style="background:#22c55e;color:white;padding:12px 28px;border-radius:99px;text-decoration:none;font-weight:700;font-size:14px;display:inline-block;margin:0 6px;">
              WhatsApp Support
            </a>
          </div>

          <p style="font-size:12px;color:#94a3b8;text-align:center;">
            grant@gmail.com · +19040403574 · t.me/Dev0000000001
          </p>
        </div>
      </div>`;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Grant Portal <onboarding@resend.dev>',
        to: [record.email],
        subject: isApproved
          ? `🎉 Your Grant Payment Has Been Approved! — ${tierName} Tier Active`
          : `Update on Your Grant Application`,
        html: isApproved ? approvedHTML : rejectedHTML,
      }),
    });

    const data = await res.json();
    console.log('Resend user email response:', data);

    return new Response(JSON.stringify({ success: true, data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Edge function error:', error);
    return new Response(JSON.stringify({ error: String(error) }), { status: 500 });
  }
});
