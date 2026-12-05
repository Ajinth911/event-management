import { useEffect, useRef, useState } from 'react';

/**
 * Format INR currency cleanly (e.g., ₹3,999 or ₹24,58,900).
 */
export function formatINR(amount, showDecimals = false) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : num % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(num);
}

/**
 * Format date nicely for tables and tickets (e.g., Dec 03, 2026).
 */
export function formatDate(dateInput) {
  if (!dateInput) return '—';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

/**
 * IntersectionObserver hook for smooth scroll-reveal sections.
 */
export function useScrollReveal(options = { threshold: 0.12 }) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(node);
      }
    }, options);

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return [ref, isVisible];
}

/**
 * Generate & trigger download of an .ics calendar file for the event.
 */
export function downloadEventCalendar({ event, ticketCode }) {
  const toIcsDate = (d) =>
    new Date(d || Date.now()).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const start = toIcsDate(event?.startDate);
  const end = toIcsDate(event?.endDate || event?.startDate);
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//EventVibe Hub//E-Ticket//EN',
    'BEGIN:VEVENT',
    `UID:${ticketCode || Date.now()}@eventvibehub`,
    `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${event?.title || 'VIBE 2026'}`,
    `LOCATION:${event?.venueName || ''}, ${event?.venueAddress || event?.venueCity || ''}`,
    `DESCRIPTION:Your E-Ticket Code: ${ticketCode || ''}. Present your QR code at check-in.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${(event?.slug || 'event-ticket').replace(/\s+/g, '-')}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

