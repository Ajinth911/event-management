import './Sponsors.css';
import PropTypes from 'prop-types';
import { useScrollReveal } from '../../utils/format';

export default function Sponsors({ content = {} }) {
  const [ref, visible] = useScrollReveal();
  const sponsors = Array.isArray(content.sponsors) ? content.sponsors : [];

  if (sponsors.length === 0) return null;

  return (
    <section
      id="sponsors"
      ref={ref}
      className={`section-wrapper ev-sponsors reveal ${visible ? 'is-visible' : ''}`}
    >
      <div className="container">
        <span className="section-overline">{content.overline || 'Sponsor Logo Strip'}</span>
        <h2 className="section-title ev-sponsors__title">
          {content.heading || 'Partnered with Industry Leaders'}
        </h2>

        <div className="ev-sponsors__strip">
          {sponsors.map((sp, idx) => (
            <div key={idx} className="ev-sponsors__item">
              {sp.logoUrl ? (
                <img src={sp.logoUrl} alt={sp.name} className="ev-sponsors__logo" />
              ) : (
                <span className="ev-sponsors__wordmark">{sp.name}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

Sponsors.propTypes = {
  content: PropTypes.object,
};

