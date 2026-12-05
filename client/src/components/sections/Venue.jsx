import './Venue.css';
import PropTypes from 'prop-types';
import { MapPin, Calendar, Clock, CheckCircle2, ExternalLink } from 'lucide-react';
import { useScrollReveal } from '../../utils/format';

export default function Venue({ event, content = {} }) {
  const [ref, visible] = useScrollReveal();
  const venueName = event?.venueName || 'Jio World Convention Centre';
  const venueAddress =
    event?.venueAddress || 'G Block, Bandra Kurla Complex, Mumbai, Maharashtra 400098';
  const mapUrl = event?.venueMapEmbedUrl || '';
  const highlights = Array.isArray(content.highlights) ? content.highlights : [];
  const mapsDirectionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${venueName}, ${venueAddress}`
  )}`;

  return (
    <section
      id="venue"
      ref={ref}
      className={`section-wrapper ev-venue reveal ${visible ? 'is-visible' : ''}`}
    >
      <div className="container">
        <span className="section-overline">{content.overline || 'Venue'}</span>
        <h2 className="section-title">{content.heading || 'Venue & Directions'}</h2>

        <div className="ev-venue__card">
          <div className="ev-venue__info">
            <h3 className="ev-venue__name">{venueName}</h3>

            <div className="ev-venue__detail">
              <MapPin size={17} className="ev-venue__icon" aria-hidden="true" />
              <span>{venueAddress}</span>
            </div>

            {event?.dateDisplay && (
              <div className="ev-venue__detail">
                <Calendar size={17} className="ev-venue__icon" aria-hidden="true" />
                <span>{event.dateDisplay}</span>
              </div>
            )}

            {event?.timeDisplay && (
              <div className="ev-venue__detail">
                <Clock size={17} className="ev-venue__icon" aria-hidden="true" />
                <span>{event.timeDisplay}</span>
              </div>
            )}

            {highlights.length > 0 && (
              <ul className="ev-venue__highlights">
                {highlights.map((item, idx) => (
                  <li key={idx}>
                    <CheckCircle2 size={15} className="ev-venue__check" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}

            <a
              href={mapsDirectionsUrl}
              target="_blank"
              rel="noreferrer"
              className="ev-venue__directions-btn"
            >
              <span>Open in Google Maps</span>
              <ExternalLink size={15} />
            </a>
          </div>

          <div className="ev-venue__map-wrap">
            {mapUrl ? (
              <iframe
                title={`Map of ${venueName}`}
                src={mapUrl}
                className="ev-venue__map"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            ) : (
              <div className="ev-venue__map-placeholder">Map preview unavailable</div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

Venue.propTypes = {
  event: PropTypes.object,
  content: PropTypes.object,
};

