const QRCode = require('qrcode');
const crypto = require('crypto');

/**
 * Generate a human-readable, collision-resistant ticket code like VIBE-8F3A9C.
 */
const generateTicketCode = (prefix = 'VIBE') => {
  const randomPart = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}-${randomPart}`;
};

/**
 * Generate a high-contrast QR code Data URL encoding JSON check-in payload.
 */
const generateTicketQR = async ({ ticketCode, registrationId, eventId, attendeeName }) => {
  const payload = JSON.stringify({
    code: ticketCode,
    regId: String(registrationId),
    eventId: String(eventId),
    name: attendeeName,
  });

  return QRCode.toDataURL(payload, {
    width: 320,
    margin: 2,
    color: {
      dark: '#0F172A',
      light: '#FFFFFF',
    },
    errorCorrectionLevel: 'M',
  });
};

module.exports = { generateTicketCode, generateTicketQR };

