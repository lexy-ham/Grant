export interface ReceiptData {
  type: 'upgrade' | 'withdrawal';
  userName: string;
  userPhone?: string;
  grantBalance: number;
  withdrawnAmount?: number;
  tier?: string;
  paymentMethod?: string;
  amount?: number;
  status: string;
  submittedAt: string;
  referenceId: string;
  approvedAt?: string;
}

export function openReceipt(data: ReceiptData) {
  const isUpgrade = data.type === 'upgrade';
  const displayAmount = data.withdrawnAmount ?? data.amount ?? data.grantBalance;
  const statusColor  = data.status === 'Approved' || data.status === 'Completed' ? '#16a34a' : data.status === 'Rejected' ? '#dc2626' : '#d97706';
  const statusBg     = data.status === 'Approved' || data.status === 'Completed' ? '#dcfce7' : data.status === 'Rejected' ? '#fee2e2' : '#fef3c7';
  const tierLabel    = data.tier ? data.tier.charAt(0).toUpperCase() + data.tier.slice(1) : '—';
  const methodLabel  = data.paymentMethod ? data.paymentMethod.charAt(0).toUpperCase() + data.paymentMethod.slice(1) : '—';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${isUpgrade ? 'Upgrade Receipt' : 'Withdrawal Receipt'} — ${data.referenceId}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Inter',sans-serif;background:#0f172a;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:32px 16px 60px}
  .wrap{width:100%;max-width:500px}

  /* ── CARD ── */
  .card{background:white;border-radius:24px;overflow:hidden;box-shadow:0 40px 100px rgba(0,0,0,0.5)}

  /* ── HEADER ── */
  .hdr{background:linear-gradient(135deg,#0c4a6e 0%,#0e7490 55%,#06b6d4 100%);padding:40px 32px 32px;text-align:center;position:relative;overflow:hidden}
  .hdr::before{content:'';position:absolute;top:-50px;right:-50px;width:180px;height:180px;background:rgba(255,255,255,0.07);border-radius:50%}
  .hdr::after{content:'';position:absolute;bottom:-40px;left:-40px;width:120px;height:120px;background:rgba(255,255,255,0.05);border-radius:50%}
  .portal-tag{font-size:9px;color:rgba(255,255,255,0.65);letter-spacing:4px;text-transform:uppercase;margin-bottom:14px;position:relative;z-index:1}
  .hdr-icon{font-size:44px;margin-bottom:12px;position:relative;z-index:1}
  .hdr h1{font-size:22px;font-weight:900;color:white;margin-bottom:5px;position:relative;z-index:1;letter-spacing:-0.3px}
  .hdr-sub{font-size:12px;color:rgba(255,255,255,0.7);position:relative;z-index:1}
  .badge{display:inline-block;margin-top:16px;padding:6px 22px;border-radius:99px;font-size:11px;font-weight:800;letter-spacing:1.5px;background:${statusBg};color:${statusColor};position:relative;z-index:1}

  /* ── BODY ── */
  .body{padding:28px 28px 32px}

  /* ref row */
  .ref-row{display:flex;justify-content:space-between;align-items:flex-start;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:16px 18px;margin-bottom:22px}
  .ref-label{font-size:9px;color:#94a3b8;text-transform:uppercase;letter-spacing:1.5px;margin-bottom:5px}
  .ref-val{font-size:13px;font-weight:800;color:#0e7490;font-family:monospace;letter-spacing:0.5px}
  .ref-date{font-size:12px;color:#64748b;font-weight:600}

  /* amount hero */
  .amt-hero{background:linear-gradient(135deg,#f0fdfa,#ecfeff);border:2px solid #a5f3fc;border-radius:16px;padding:24px 20px;text-align:center;margin-bottom:22px}
  .amt-label{font-size:10px;color:#0e7490;text-transform:uppercase;letter-spacing:2px;margin-bottom:8px;font-weight:700}
  .amt-val{font-size:44px;font-weight:900;color:#0c4a6e;line-height:1;letter-spacing:-1px}
  .amt-sub{font-size:12px;color:#0e7490;margin-top:8px;opacity:0.85;font-weight:500}

  /* section label */
  .sec{font-size:9px;font-weight:800;color:#94a3b8;text-transform:uppercase;letter-spacing:2.5px;margin:18px 0 8px}

  /* rows table */
  .rows{border:1px solid #f1f5f9;border-radius:14px;overflow:hidden;margin-bottom:18px}
  .row{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid #f8fafc}
  .row:last-child{border-bottom:none}
  .row:nth-child(even){background:#fafafa}
  .row .k{font-size:12px;color:#64748b;font-weight:500}
  .row .v{font-size:12px;font-weight:700;color:#1e293b;text-align:right;max-width:60%}
  .v.green{color:#16a34a}
  .v.amber{color:#d97706}
  .v.blue{color:#0e7490}
  .v.red{color:#dc2626}
  .v.mono{font-family:monospace;font-size:11px;color:#475569}

  /* note */
  .note{background:#f0fdf4;border-left:4px solid #16a34a;border-radius:0 12px 12px 0;padding:14px 16px;font-size:12px;color:#166534;line-height:1.8;margin-bottom:22px}

  /* footer */
  .footer{border-top:1px solid #f1f5f9;padding:16px 0 20px;text-align:center}
  .footer p{font-size:11px;color:#94a3b8;line-height:2}
  .contact-row{display:flex;justify-content:center;gap:20px;margin-top:8px;flex-wrap:wrap}
  .contact-row a{font-size:11px;color:#0891b2;text-decoration:none;font-weight:700}

  /* divider */
  .divider{height:1px;background:linear-gradient(to right,transparent,#e2e8f0,transparent);margin:20px 0}

  /* action buttons */
  .actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:22px}
  .btn{padding:14px 10px;border:none;border-radius:12px;font-size:13px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:7px;transition:opacity 0.15s;letter-spacing:0.2px}
  .btn:hover{opacity:0.88}
  .btn-img{background:linear-gradient(135deg,#7c3aed,#6d28d9);color:white}
  .btn-pdf{background:linear-gradient(135deg,#dc2626,#b91c1c);color:white}
  .btn-full{grid-column:1/-1;background:linear-gradient(135deg,#0e7490,#0891b2);color:white}

  /* loading overlay */
  .loading{display:none;position:fixed;inset:0;background:rgba(15,23,42,0.85);z-index:999;align-items:center;justify-content:center;flex-direction:column;gap:16px}
  .loading.show{display:flex}
  .spinner{width:48px;height:48px;border:4px solid rgba(255,255,255,0.2);border-top-color:white;border-radius:50%;animation:spin 0.8s linear infinite}
  @keyframes spin{to{transform:rotate(360deg)}}
  .loading p{color:white;font-size:14px;font-weight:600}

  @media print{
    body{background:white;padding:0}
    .card{box-shadow:none;border-radius:0;max-width:100%}
    .actions{display:none!important}
    .loading{display:none!important}
  }
</style>
</head>
<body>
<div class="loading" id="loading"><div class="spinner"></div><p id="loading-text">Generating image...</p></div>
<div class="wrap">
  <div class="card" id="receipt-card">
    <div class="hdr">
      <div class="portal-tag">Health &amp; Community Grant Portal</div>
      <div class="hdr-icon">${isUpgrade ? '💳' : '💸'}</div>
      <h1>${isUpgrade ? 'Upgrade Payment Receipt' : 'Withdrawal Receipt'}</h1>
      <div class="hdr-sub">${isUpgrade ? 'Account Upgrade Confirmation' : 'Grant Withdrawal Confirmation'}</div>
      <div class="badge">${data.status.toUpperCase()}</div>
    </div>

    <div class="body">

      <div class="ref-row">
        <div>
          <div class="ref-label">Reference ID</div>
          <div class="ref-val">${data.referenceId}</div>
        </div>
        <div style="text-align:right">
          <div class="ref-label">Submitted</div>
          <div class="ref-date">${data.submittedAt}</div>
        </div>
      </div>

      <div class="amt-hero">
        <div class="amt-label">${isUpgrade ? 'Fee Paid' : 'Withdrawal Amount'}</div>
        <div class="amt-val">$${displayAmount.toLocaleString()}</div>
        <div class="amt-sub">${isUpgrade ? 'Account upgrade processing fee' : 'Grant funds transferred to your account'}</div>
      </div>

      <div class="sec">Account Details</div>
      <div class="rows">
        <div class="row"><span class="k">Account Holder</span><span class="v">${data.userName}</span></div>
        ${data.userPhone ? `<div class="row"><span class="k">Phone</span><span class="v">${data.userPhone}</span></div>` : ''}
        <div class="row"><span class="k">Account Tier</span><span class="v amber">${tierLabel}</span></div>
        <div class="row"><span class="k">Grant Balance</span><span class="v green">$${data.grantBalance.toLocaleString()}</span></div>
      </div>

      ${isUpgrade ? `
      <div class="sec">Payment Details</div>
      <div class="rows">
        <div class="row"><span class="k">Payment Method</span><span class="v blue">${methodLabel}</span></div>
        <div class="row"><span class="k">Amount Paid</span><span class="v green">$${displayAmount.toLocaleString()}</span></div>
        <div class="row"><span class="k">Date Submitted</span><span class="v">${data.submittedAt}</span></div>
        ${data.approvedAt ? `<div class="row"><span class="k">Date Approved</span><span class="v green">${data.approvedAt}</span></div>` : ''}
        <div class="row"><span class="k">Status</span><span class="v ${data.status === 'Approved' || data.status === 'Completed' ? 'green' : data.status === 'Rejected' ? 'red' : 'amber'}">${data.status}</span></div>
      </div>` : `
      <div class="sec">Transfer Details</div>
      <div class="rows">
        <div class="row"><span class="k">Transfer Method</span><span class="v blue">${methodLabel}</span></div>
        <div class="row"><span class="k">Amount Withdrawn</span><span class="v green">$${displayAmount.toLocaleString()}</span></div>
        <div class="row"><span class="k">Remaining Balance</span><span class="v">$0</span></div>
        <div class="row"><span class="k">Date Submitted</span><span class="v">${data.submittedAt}</span></div>
        <div class="row"><span class="k">Expected Arrival</span><span class="v green">Within 24 hours</span></div>
        ${data.approvedAt ? `<div class="row"><span class="k">Approved</span><span class="v green">${data.approvedAt}</span></div>` : ''}
        <div class="row"><span class="k">Status</span><span class="v ${data.status === 'Approved' || data.status === 'Completed' ? 'green' : data.status === 'Rejected' ? 'red' : 'amber'}">${data.status}</span></div>
      </div>`}

      <div class="note">
        ${isUpgrade
          ? '✅ Your upgrade payment has been received and is under review. Once verified by our admin team, your account tier will be activated and withdrawal will be enabled.'
          : '✅ Your withdrawal request has been submitted successfully. Grant funds are expected in your preferred account within 24 hours of admin approval. Keep this receipt for your records.'}
      </div>

      <div class="footer">
        <p>Health &amp; Community Grant Support Program<br/>Official Receipt · Ref: ${data.referenceId}</p>
        <div class="contact-row">
          <a href="https://wa.me/19040403574">WhatsApp Support</a>
          <a href="https://t.me/Dev0000000001">Telegram</a>
          <a href="mailto:grant@gmail.com">Email</a>
        </div>
      </div>

      <div class="actions">
        <button class="btn btn-img" onclick="doDownload('image')">🖼️ Save as Image</button>
        <button class="btn btn-pdf" onclick="doDownload('pdf')">📄 Save as PDF</button>
      </div>

    </div>
  </div>
</div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
<script>
async function doDownload(type) {
  const loading = document.getElementById('loading');
  const loadingText = document.getElementById('loading-text');
  const actions = document.querySelector('.actions');
  actions.style.display = 'none';

  if (type === 'pdf') {
    loadingText.textContent = 'Opening PDF dialog...';
    loading.classList.add('show');
    setTimeout(() => {
      loading.classList.remove('show');
      actions.style.display = 'grid';
      window.print();
    }, 600);
    return;
  }

  // Image download
  loadingText.textContent = 'Generating image...';
  loading.classList.add('show');
  try {
    const card = document.getElementById('receipt-card');
    const canvas = await html2canvas(card, {
      scale: 3,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
    });
    const link = document.createElement('a');
    link.download = 'receipt-${data.referenceId}.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch(e) {
    alert('Image download failed. Please use Save as PDF instead.');
  } finally {
    loading.classList.remove('show');
    actions.style.display = 'grid';
  }
}
</script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank');
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
