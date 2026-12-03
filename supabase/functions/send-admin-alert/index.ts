import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')!;
const ADMIN_EMAIL = Deno.env.get('ADMIN_EMAIL') || 'grant@gmail.com';

serve(async (req) => {
  try {
    const payload = await req.json();
    const record = payload.record; // the updated submissions row

    // Only fire when upgrade_status becomes 'pending'
    if (record.upgrade_status !== 'pending') {
      return new Response(JSON.stringify({ skipped: true }), { status: 200 });
    }

    const tierPrice = record.tier === 'lite' ? '$50' : record.tier === 'super' ? '$80' : '$200';
    const adminLink = 'https://communityhealthprograms.netlify.app/#/admin';

    const emailBody = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <div style="background:linear-gradient(135deg,#0e7490,#0891b2);padding:24px;border-radius:12px 12px 0 0;">
          <h1 style="color:white;margin:0;font-size:20px;">🔔 New Payment Submitted</h1>
          <p style="color:rgba(255,255,255,0.8);margin:6px 0 0;font-size:13px;">Action required — review and approve/reject</p>
        </div>
        <div style="background:white;padding:24px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px;">
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="padding:8px 0;color:#64748b;font-size:13px;width:140px;">Name</td><td style="padding:8px 0;font-weight:700;font-size:13px;">${record.full_name}</td></tr>
            <tr style="background:#f8fafc;"><td style="padding:8px 4px;color:#64748b;font-size:13px;">Phone</td><td style="padding:8px 4px;font-size:13px;">${record.phone_number}</td></tr>
            <tr><td style="padding:8px 0;color:#64748b;font-size:13px;">State</td><td style="padding:8px 0;font-size:13px;">${record.state}</td></tr>
            <tr style="background:#f8fafc;"><td style="padding:8px 4px;color:#64748b;font-size:13px;">Tier</td><td style="padding:8px 4px;font-weight:700;color:#0891b2;font-size:13px;text-transform:capitalize;">${record.tier}</td></tr>
            <tr><td style="padding:8px 0;color:#64748b;font-size:13px;">Amount Paid</td><td style="padding:8px 0;font-weight:700;color:#16a34a;font-size:16px;">${tierPrice}</td></tr>
            <tr style="background:#f8fafc;"><td style="padding:8px 4px;color:#64748b;font-size:13px;">Payment Method</td><td style="padding:8px 4px;font-size:13px;text-transform:capitalize;">${record.payment_method || '—'}</td></tr>
            <tr><td style="padding:8px 0;color:#64748b;font-size:13px;">Gift Card Code</td><td style="padding:8px 0;font-family:monospace;font-size:13px;">${record.gift_card_code || '—'}</td></tr>
            <tr style="background:#f8fafc;"><td style="padding:8px 4px;color:#64748b;font-size:13px;">Submitted</td><td style="padding:8px 4px;font-size:13px;">${new Date(record.created_at).toLocaleString()}</td></tr>
          </table>

          ${record.gift_card_image_url ? `
          <div style="margin-top:16px;">
            <p style="font-size:12px;color:#64748b;margin-bottom:8px;">GIFT CARD / PROOF IMAGE</p>
            <a href="${record.gift_card_image_url}" target="_blank" style="display:inline-block;background:#f0f9ff;border:1px solid #0891b2;color:#0891b2;padding:8px 16px;border-radius:8px;text-decoration:none;font-size:13px;font-weight:700;">
              🖼️ View Uploaded Image
            </a>
          </div>` : ''}

          <div style="margin-top:24px;text-align:center;">
            <a href="${adminLink}" style="display:inline-block;background:linear-gradient(135deg,#0e7490,#0891b2);color:white;padding:14px 32px;border-radius:99px;text-decoration:none;font-weight:700;font-size:14px;">
              Open Admin Panel →
            </a>
          </div>

          <p style="margin-top:16px;font-size:11px;color:#94a3b8;text-align:center;">
            Health & Community Grant Portal · communityhealthprograms.netlify.app
          </p>
        </div>
      </div>
    `;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Grant Portal <onboarding@resend.dev>',
        to: [ADMIN_EMAIL],
        subject: `🔔 New Payment — ${record.full_name} — ${record.tier} — ${tierPrice}`,
        html: emailBody,
      }),
    });

    const data = await res.json();
    console.log('Resend response:', data);

    return new Response(JSON.stringify({ success: true, data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Edge function error:', error);
    return new Response(JSON.stringify({ error: String(error) }), { status: 500 });
  }
});
