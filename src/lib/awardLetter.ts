export interface AwardLetterData {
  fullName: string;
  address: string;
  state: string;
  grantBalance: number;
  tier: string;
  approvalDate: string;
  referenceId: string;
}

function amountInWords(n: number): string {
  const ones = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const tens = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  if (n === 0) return 'Zero';
  if (n < 20) return ones[n];
  if (n < 100) return tens[Math.floor(n/10)] + (n%10 ? ' '+ones[n%10] : '');
  if (n < 1000) return ones[Math.floor(n/100)]+' Hundred'+(n%100 ? ' '+amountInWords(n%100) : '');
  if (n < 1000000) return amountInWords(Math.floor(n/1000))+' Thousand'+(n%1000 ? ' '+amountInWords(n%1000) : '');
  return amountInWords(Math.floor(n/1000000))+' Million'+(n%1000000 ? ' '+amountInWords(n%1000000) : '');
}

export function openAwardLetter(data: AwardLetterData) {
  const words = amountInWords(data.grantBalance);
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<title>Grant Award Letter — ${data.referenceId}</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family: 'Times New Roman', serif; background:#f4f4f0; display:flex; justify-content:center; padding:40px 20px; }
  .page { background:white; width:100%; max-width:700px; padding:60px; box-shadow:0 4px 40px rgba(0,0,0,0.15); position:relative; border:3px double #1a3a5c; }
  .watermark { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%) rotate(-35deg); font-size:100px; font-weight:900; color:rgba(22,163,74,0.07); white-space:nowrap; pointer-events:none; z-index:0; letter-spacing:8px; }
  .content { position:relative; z-index:1; }
  .header { text-align:center; margin-bottom:40px; border-bottom:3px solid #1a3a5c; padding-bottom:24px; }
  .seal { width:80px; height:80px; border:4px solid #1a3a5c; border-radius:50%; display:flex; align-items:center; justify-content:center; margin:0 auto 16px; background:linear-gradient(135deg,#1a3a5c,#2563eb); }
  .seal-text { color:white; font-size:9px; font-weight:bold; text-align:center; line-height:1.4; letter-spacing:0.5px; text-transform:uppercase; }
  .portal-name { font-size:15px; font-weight:bold; color:#1a3a5c; letter-spacing:2px; text-transform:uppercase; margin-bottom:4px; }
  .heading { font-size:22px; font-weight:bold; color:#1a3a5c; letter-spacing:3px; text-transform:uppercase; margin:16px 0 4px; }
  .subheading { font-size:13px; color:#475569; letter-spacing:1px; }
  .ref-date { display:flex; justify-content:space-between; margin:24px 0; font-size:12px; color:#475569; }
  .body p { font-size:14px; color:#1e293b; line-height:1.9; margin-bottom:16px; }
  .amount-box { border:2px solid #1a3a5c; background:#f0f7ff; border-radius:4px; padding:20px; margin:24px 0; text-align:center; }
  .amount-number { font-size:36px; font-weight:900; color:#1a3a5c; }
  .amount-words { font-size:14px; color:#475569; margin-top:6px; font-style:italic; }
  .details-table { width:100%; border-collapse:collapse; margin:20px 0; font-size:13px; }
  .details-table td { padding:8px 12px; border:1px solid #e2e8f0; }
  .details-table td:first-child { font-weight:bold; background:#f8fafc; width:35%; color:#475569; }
  .signature-area { margin-top:48px; display:flex; justify-content:space-between; }
  .sig-block { text-align:center; width:45%; }
  .sig-line { border-bottom:2px solid #1e293b; margin-bottom:8px; height:40px; }
  .sig-label { font-size:12px; color:#475569; }
  .footer { margin-top:32px; padding-top:16px; border-top:1px solid #e2e8f0; text-align:center; font-size:11px; color:#94a3b8; }
  .print-btn { display:block; width:100%; margin:20px 0 0; padding:14px; background:#1a3a5c; color:white; border:none; border-radius:6px; font-size:14px; font-weight:bold; cursor:pointer; }
  @media print { body{background:white;padding:0} .page{box-shadow:none;border:none;padding:40px} .print-btn{display:none} }
</style>
</head>
<body>
<div class="page">
  <div class="watermark">APPROVED</div>
  <div class="content">
    <div class="header">
      <div class="seal"><div class="seal-text">Health &amp;<br/>Community<br/>Grant<br/>Program</div></div>
      <div class="portal-name">Health &amp; Community Grant Support Program</div>
      <div class="heading">Official Grant Award Notification</div>
      <div class="subheading">CONFIDENTIAL — FOR RECIPIENT USE ONLY</div>
    </div>
    <div class="ref-date">
      <span>Reference No: <strong>${data.referenceId}</strong></span>
      <span>Date: <strong>${data.approvalDate}</strong></span>
    </div>
    <div class="body">
      <p>Dear <strong>${data.fullName}</strong>,</p>
      <p>This letter serves as official notification that your application to the Health &amp; Community Grant Support Program has been reviewed and approved by our administrative committee.</p>
      <p>This certifies that <strong>${data.fullName}</strong>, residing at <strong>${data.address}, ${data.state}</strong>, has been approved for a Health and Community Grant in the amount of:</p>
      <div class="amount-box">
        <div class="amount-number">$${data.grantBalance.toLocaleString()}.00</div>
        <div class="amount-words">${words} Dollars and Zero Cents</div>
      </div>
      <table class="details-table">
        <tr><td>Recipient Name</td><td>${data.fullName}</td></tr>
        <tr><td>Account Tier</td><td>${data.tier.charAt(0).toUpperCase()+data.tier.slice(1)}</td></tr>
        <tr><td>Approval Date</td><td>${data.approvalDate}</td></tr>
        <tr><td>Reference Number</td><td>${data.referenceId}</td></tr>
        <tr><td>Grant Amount</td><td>$${data.grantBalance.toLocaleString()}.00</td></tr>
        <tr><td>Disbursement Status</td><td>Approved — Pending Withdrawal Request</td></tr>
      </table>
      <p>To receive your funds, please log in to your dashboard and submit a withdrawal request to your preferred payment method. Funds will be transferred within 24 hours of your withdrawal request being processed.</p>
      <p>For questions or assistance, contact our support team via WhatsApp at +19040403574, Telegram at t.me/Dev0000000001, or email at grant@gmail.com.</p>
    </div>
    <div class="signature-area">
      <div class="sig-block"><div class="sig-line"></div><div class="sig-label">Program Administrator<br/>Health &amp; Community Grant Program</div></div>
      <div class="sig-block"><div class="sig-line"></div><div class="sig-label">Date of Authorization<br/>${data.approvalDate}</div></div>
    </div>
    <div class="footer">
      This is an official document issued by the Health &amp; Community Grant Support Program.<br/>
      communityhealthprograms.zevcloud.app · grant@gmail.com · +19040403574
    </div>
    <button class="print-btn" onclick="window.print()">🖨️ Print / Save as PDF</button>
  </div>
</div>
</body></html>`;
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank');
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}
