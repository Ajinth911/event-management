import './SuccessTicket.css';
import { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Check, CalendarPlus, Download, Image as ImageIcon } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import toast from 'react-hot-toast';
import Button from '../common/Button';
import { downloadEventCalendar, formatINR } from '../../utils/format';

export default function SuccessTicket({ registration }) {
  const ticketRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  if (!registration) return null;

  const event = registration.eventId || {};
  const qrPayload = JSON.stringify({
    code: registration.ticketCode,
    regId: String(registration._id),
    eventId: String(event._id || registration.eventId),
    name: registration.attendee?.fullName,
  });

  const handleDownloadPdf = async () => {
    if (!ticketRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(ticketRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width / 2 + 40, canvas.height / 2 + 40],
      });
      pdf.addImage(imgData, 'PNG', 20, 20, canvas.width / 2, canvas.height / 2);
      pdf.save(`${registration.ticketCode}-ticket.pdf`);
      toast.success('Ticket PDF downloaded!');
    } catch {
      toast.error('Could not generate PDF. Try downloading PNG instead.');
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadImage = async () => {
    if (!ticketRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(ticketRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
      });
      const link = document.createElement('a');
      link.download = `${registration.ticketCode}-ticket.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      toast.success('Ticket image saved!');
    } catch {
      toast.error('Unable to export ticket image.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="ev-success-ticket">
      <div className="ev-success-ticket__status-pill">
        <Check size={14} />
        <span>Payment Successful</span>
      </div>

      {/* Glowing Mint-to-Blue Success Orb + Confetti matching Image 5 */}
      <div className="ev-success-ticket__orb-stage" aria-hidden="true">
        <span className="ev-confetti ev-confetti--1" />
        <span className="ev-confetti ev-confetti--2" />
        <span className="ev-confetti ev-confetti--3" />
        <span className="ev-confetti ev-confetti--4" />
        <span className="ev-confetti ev-confetti--5" />
        <span className="ev-confetti ev-confetti--6" />
        <div className="ev-success-ticket__orb">
          <Check size={28} strokeWidth={2.75} />
          <span>Success!</span>
        </div>
      </div>

      {/* Perforated E-Ticket Card matching Image 5 */}
      <article ref={ticketRef} className="ev-eticket">
        <header className="ev-eticket__header">
          <span className="ev-eticket__brand">
            {(event.brandLabel || 'VIBE 2026').toUpperCase()} &bull; DIGITAL DESIGN
          </span>
          <span className="ev-eticket__code">{registration.ticketCode}</span>
        </header>

        <div className="ev-eticket__meta">
          <div>
            <span className="ev-eticket__label">Name:</span>
            <strong className="ev-eticket__value">{registration.attendee?.fullName}</strong>
          </div>
          <div>
            <span className="ev-eticket__label">Seat:</span>
            <strong className="ev-eticket__value">
              {registration.ticketName}
              {registration.quantity > 1 ? ` × ${registration.quantity}` : ''}
            </strong>
          </div>
        </div>

        <div className="ev-eticket__qr-stage">
          <div className="ev-eticket__qr-frame">
            <span className="ev-eticket__corner ev-eticket__corner--tl" />
            <span className="ev-eticket__corner ev-eticket__corner--tr" />
            <span className="ev-eticket__corner ev-eticket__corner--bl" />
            <span className="ev-eticket__corner ev-eticket__corner--br" />
            {registration.qrDataUrl ? (
              <img
                src={registration.qrDataUrl}
                alt={`QR Ticket ${registration.ticketCode}`}
                className="ev-eticket__qr-img"
              />
            ) : (
              <QRCodeSVG value={qrPayload} size={172} level="M" />
            )}
          </div>
        </div>

        <div className="ev-eticket__perforation" aria-hidden="true">
          <span className="ev-eticket__notch ev-eticket__notch--left" />
          <span className="ev-eticket__dash" />
          <span className="ev-eticket__notch ev-eticket__notch--right" />
        </div>

        <footer className="ev-eticket__footer">
          <span>
            {event.dateDisplay || 'Dec 18-20, 2026'} &bull; {event.venueCity || 'Mumbai, India'}
          </span>
          <span className="ev-eticket__paid">
            Paid {formatINR(registration.pricing?.totalAmount, true)}
          </span>
        </footer>
      </article>

      {/* Action Buttons matching Image 5 */}
      <div className="ev-success-ticket__actions">
        <Button
          variant="dark"
          size="lg"
          fullWidth
          icon={<CalendarPlus size={17} />}
          onClick={() => {
            downloadEventCalendar({ event, ticketCode: registration.ticketCode });
            toast.success('Calendar invite (.ics) downloaded!');
          }}
        >
          Add to Calendar
        </Button>

        <Button
          variant="outline-gradient"
          size="lg"
          fullWidth
          loading={downloading}
          icon={<Download size={17} />}
          onClick={handleDownloadPdf}
        >
          Download Ticket (PDF)
        </Button>

        <Button
          variant="ghost"
          size="sm"
          icon={<ImageIcon size={15} />}
          onClick={handleDownloadImage}
        >
          Save as PNG Image
        </Button>
      </div>
    </div>
  );
}

SuccessTicket.propTypes = {
  registration: PropTypes.object.isRequired,
};

