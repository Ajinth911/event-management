const nodemailer = require('nodemailer');
const ThemeSettings = require('../models/ThemeSettings');

/**
 * Build a Nodemailer transporter using Admin Settings SMTP config first,
 * falling back to server/.env SMTP variables.
 */
const createTransporter = async () => {
  const settings = await ThemeSettings.findOne({ singletonKey: 'global' }).lean();
  const smtp = settings?.smtp || {};

  const host = smtp.host || process.env.SMTP_HOST;
  const port = Number(smtp.port || process.env.SMTP_PORT || 587);
  const user = smtp.user || process.env.SMTP_USER;
  const pass = smtp.pass || process.env.SMTP_PASS;
  const from = smtp.from || process.env.SMTP_FROM || 'EventVibe Hub <no-reply@vibe2026.in>';

  if (!host || !user || !pass) {
    return { transporter: null, from };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: Boolean(smtp.secure) || port === 465,
    auth: { user, pass },
  });

  return { transporter, from };
};

/**
 * Send styled HTML ticket confirmation email with embedded QR code.
 */
const sendTicketConfirmationEmail = async ({ registration, event }) => {
  try {
    const { transporter, from } = await createTransporter();
    if (!transporter) {
      console.log(
        `[Email] SMTP not configured — skipping ticket email for ${registration.ticketCode} (${registration.attendee.email})`
      );
      return { sent: false, reason: 'SMTP not configured' };
    }

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const ticketUrl = `${clientUrl}/registration/success/${registration.ticketCode}`;

    const html = `
      <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 580px; margin: 0 auto; background: #f8f9fc; padding: 32px 20px;">
        <div style="background: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #eceef3; box-shadow: 0 10px 30px rgba(15,23,42,0.08);">
          <div style="background: linear-gradient(90deg, #9333ea 0%, #6366f1 50%, #3b82f6 100%); padding: 28px; color: #ffffff; text-align: center;">
            <p style="margin: 0 0 6px; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; opacity: 0.9;">Payment Confirmed</p>
            <h1 style="margin: 0; font-size: 24px; font-weight: 800;">${event.brandLabel || event.title}</h1>
            <p style="margin: 8px 0 0; font-size: 14px; opacity: 0.92;">${event.dateDisplay} &bull; ${event.venueCity}</p>
          </div>
          <div style="padding: 28px; color: #0f172a;">
            <p style="margin: 0 0 16px; font-size: 15px;">Hi <strong>${registration.attendee.fullName}</strong>,</p>
            <p style="margin: 0 0 22px; font-size: 14px; color: #475569; line-height: 1.6;">
              Your spot for <strong>${event.title}</strong> is confirmed! Present the QR code below at the venue check-in desk.
            </p>
            <div style="background: #f8f9fc; border: 1px dashed #cbd5e1; border-radius: 16px; padding: 20px; text-align: center; margin-bottom: 24px;">
              <p style="margin: 0 0 6px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.08em;">Ticket Code</p>
              <p style="margin: 0 0 14px; font-size: 20px; font-weight: 800; color: #7c3aed; letter-spacing: 0.06em;">${registration.ticketCode}</p>
              ${
                registration.qrDataUrl
                  ? `<img src="cid:ticketqr" alt="Ticket QR Code" width="180" height="180" style="display:block; margin: 0 auto 12px; border-radius: 10px;" />`
                  : ''
              }
              <p style="margin: 0; font-size: 13px; color: #334155;">
                <strong>${registration.ticketName}</strong> &times; ${registration.quantity} &nbsp;|&nbsp; Total Paid: <strong>₹${registration.pricing.totalAmount.toLocaleString('en-IN')}</strong>
              </p>
            </div>
            <div style="text-align: center;">
              <a href="${ticketUrl}" style="display: inline-block; background: #0f172a; color: #ffffff; text-decoration: none; padding: 13px 26px; border-radius: 999px; font-size: 14px; font-weight: 600;">
                View &amp; Download E-Ticket
              </a>
            </div>
          </div>
          <div style="padding: 18px 28px; background: #f8f9fc; border-top: 1px solid #eceef3; font-size: 12px; color: #64748b; text-align: center;">
            ${event.venueName}, ${event.venueAddress}
          </div>
        </div>
      </div>
    `;

    const attachments = [];
    if (registration.qrDataUrl && registration.qrDataUrl.startsWith('data:image/png;base64,')) {
      attachments.push({
        filename: `${registration.ticketCode}-qr.png`,
        content: registration.qrDataUrl.split(',')[1],
        encoding: 'base64',
        cid: 'ticketqr',
      });
    }

    await transporter.sendMail({
      from,
      to: registration.attendee.email,
      subject: `Your E-Ticket for ${event.title} [${registration.ticketCode}]`,
      html,
      attachments,
    });

    return { sent: true };
  } catch (error) {
    console.error('[Email Error]', error.message);
    return { sent: false, reason: error.message };
  }
};

module.exports = { sendTicketConfirmationEmail };

