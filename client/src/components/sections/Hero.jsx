import './Hero.css';
import PropTypes from 'prop-types';
import { Calendar, MapPin, Clock } from 'lucide-react';
import Countdown from './Countdown';

export default function Hero({ event, content = {}, onRegisterClick }) {
  const title = event?.title || 'THE FUTURE OF DIGITAL DESIGN 2026';
  const subtitle =
    event?.subtitle || 'The ultimate gathering for creatives, builders, and visionaries.';
  const dateDisplay = event?.dateDisplay || 'Dec 18-20, 2026';
  const venueCity = event?.venueCity || 'Mumbai, India';
  const timeDisplay = event?.timeDisplay || '';
  const bannerImage = event?.bannerImage || '/images/hero-wave.png';
  const ctaText = content.ctaText || 'Secure Your Spot';
  const showCountdown = content.showCountdown !== false;

  return (
    <section id="top" className="ev-hero">
      <div className="container ev-hero__grid">
        {/* Mobile-first artwork sits on top on small screens, right column on desktop */}
        <div className="ev-hero__media">
          <div className="ev-hero__image-card">
            <img src={bannerImage} alt={title} className="ev-hero__image" />
          </div>
        </div>

        <div className="ev-hero__content">
          <h1 className="ev-hero__title">{title.toUpperCase()}</h1>
          <p className="ev-hero__subtitle">{subtitle}</p>

          <div className="ev-hero__meta">
            <span className="ev-hero__pill">
              <Calendar size={14} aria-hidden="true" />
              {dateDisplay}
            </span>
            <span className="ev-hero__pill">
              <MapPin size={14} aria-hidden="true" />
              {venueCity}
            </span>
            {timeDisplay && (
              <span className="ev-hero__pill ev-hero__pill--time">
                <Clock size={14} aria-hidden="true" />
                {timeDisplay}
              </span>
            )}
          </div>

          <div className="ev-hero__bottom-row">
            {showCountdown && (
              <Countdown
                targetDate={event?.startDate}
                label={content.countdownLabel || 'Live Countdown Timer'}
              />
            )}

            <div className="ev-hero__cta-wrap">
              <button type="button" className="ev-hero__cta" onClick={onRegisterClick}>
                {ctaText}
              </button>
              {content.urgencyNote && (
                <span className="ev-hero__urgency">{content.urgencyNote}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

Hero.propTypes = {
  event: PropTypes.object,
  content: PropTypes.object,
  onRegisterClick: PropTypes.func,
};

