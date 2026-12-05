import './About.css';
import PropTypes from 'prop-types';
import { useScrollReveal } from '../../utils/format';

export default function About({ content = {}, event }) {
  const [ref, visible] = useScrollReveal();
  const overline = content.overline || 'About the Event';
  const heading = content.heading || 'Unleash Your Creative Potential';
  const description =
    content.description ||
    event?.description ||
    'Join designers, builders, and visionaries for three days of inspiring keynotes and hands-on workshops.';
  const images =
    Array.isArray(content.images) && content.images.length > 0
      ? content.images.slice(0, 4)
      : [
          'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80',
        ];

  return (
    <section
      id="about"
      ref={ref}
      className={`section-wrapper ev-about reveal ${visible ? 'is-visible' : ''}`}
    >
      <div className="container ev-about__grid">
        <div className="ev-about__copy">
          <span className="section-overline">{overline}</span>
          <h2 className="section-title ev-about__title">{heading}</h2>
          <p className="ev-about__desc">{description}</p>
        </div>

        <div className="ev-about__mosaic">
          {images.map((src, idx) => (
            <div key={idx} className="ev-about__photo-wrap">
              <img
                src={src}
                alt={`Event atmosphere highlight ${idx + 1}`}
                className="ev-about__photo"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

About.propTypes = {
  content: PropTypes.object,
  event: PropTypes.object,
};

