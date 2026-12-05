import './Speakers.css';
import PropTypes from 'prop-types';
import { useScrollReveal } from '../../utils/format';

export default function Speakers({ speakers = [], content = {} }) {
  const [ref, visible] = useScrollReveal();

  return (
    <section
      id="speakers"
      ref={ref}
      className={`section-wrapper ev-speakers reveal ${visible ? 'is-visible' : ''}`}
    >
      <div className="container">
        <span className="section-overline">{content.overline || 'Speakers'}</span>
        <h2 className="section-title">{content.heading || 'Featured Speakers'}</h2>

        {speakers.length === 0 ? (
          <div className="state-card">
            <p className="state-card-title">Speaker lineup coming soon</p>
            <p className="state-card-desc">
              We are finalizing our keynote speakers. Check back shortly!
            </p>
          </div>
        ) : (
          <div className="ev-speakers__grid">
            {speakers.map((speaker) => (
              <article key={speaker._id || speaker.name} className="ev-speaker-card">
                <div className="ev-speaker-card__avatar-wrap">
                  {speaker.avatar ? (
                    <img
                      src={speaker.avatar}
                      alt={speaker.name}
                      className="ev-speaker-card__avatar"
                      loading="lazy"
                    />
                  ) : (
                    <div className="ev-speaker-card__initials">
                      {speaker.name
                        ?.split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')}
                    </div>
                  )}
                </div>
                <h3 className="ev-speaker-card__name">{speaker.name}</h3>
                <p className="ev-speaker-card__role">{speaker.role}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

Speakers.propTypes = {
  speakers: PropTypes.array,
  content: PropTypes.object,
};

