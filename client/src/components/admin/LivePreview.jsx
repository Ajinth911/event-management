import './LivePreview.css';
import PropTypes from 'prop-types';
import { Radio } from 'lucide-react';
import { buildSectionStyle } from '../../context/ThemeContext';
import Navbar from '../layout/Navbar';
import Footer from '../layout/Footer';
import Hero from '../sections/Hero';
import About from '../sections/About';
import Speakers from '../sections/Speakers';
import Schedule from '../sections/Schedule';
import Tickets from '../sections/Tickets';
import Gallery from '../sections/Gallery';
import Sponsors from '../sections/Sponsors';
import FAQ from '../sections/FAQ';
import Venue from '../sections/Venue';

export default function LivePreview({
  device = 'desktop',
  event,
  sections = [],
  speakers = [],
  schedule = [],
  tickets = [],
  theme,
}) {
  const visibleSections = [...sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const renderSection = (sec) => {
    let node = null;
    switch (sec.type) {
      case 'hero':
        node = <Hero event={event} content={sec.content} />;
        break;
      case 'about':
        node = <About event={event} content={sec.content} />;
        break;
      case 'speakers':
        node = <Speakers speakers={speakers} content={sec.content} />;
        break;
      case 'schedule':
        node = <Schedule schedule={schedule} content={sec.content} />;
        break;
      case 'tickets':
        node = <Tickets tickets={tickets} content={sec.content} />;
        break;
      case 'gallery':
        node = <Gallery content={sec.content} />;
        break;
      case 'sponsors':
        node = <Sponsors content={sec.content} />;
        break;
      case 'faq':
        node = <FAQ content={sec.content} />;
        break;
      case 'venue':
        node = <Venue event={event} content={sec.content} />;
        break;
      default:
        return null;
    }

    const customStyle = buildSectionStyle(sec.content?.style);
    if (!customStyle) return <div key={sec.type}>{node}</div>;
    return (
      <div
        key={sec.type}
        style={{
          ...customStyle,
          '--hero-bg': customStyle.background || undefined,
        }}
      >
        {node}
      </div>
    );
  };

  return (
    <div className="ev-preview">
      <div className="ev-preview__bar">
        <span className="ev-preview__live">
          <Radio size={14} className="ev-preview__live-icon" />
          Live Preview (Updates instantly)
        </span>
        <span className="ev-preview__mode">
          Previewing: <strong>{device === 'mobile' ? 'mobile-view' : 'desktop-view'}</strong>
        </span>
      </div>

      <div className={`ev-preview__stage ev-preview__stage--${device}`}>
        <div className={`ev-preview__browser ev-preview__browser--${device}`}>
          <div className="ev-preview__chrome">
            <div className="ev-preview__dots">
              <span className="ev-preview__dot ev-preview__dot--red" />
              <span className="ev-preview__dot ev-preview__dot--yellow" />
              <span className="ev-preview__dot ev-preview__dot--green" />
            </div>
            <div className="ev-preview__address">
              vibe2026.in/{event?.slug || 'live'}
            </div>
          </div>

          <div
            className="ev-preview__viewport"
            style={
              event?.themeColorOverride
                ? {
                    '--color-primary': event.themeColorOverride,
                    '--gradient-brand': `linear-gradient(90deg, ${event.themeColorOverride} 0%, var(--color-secondary) 100%)`,
                  }
                : undefined
            }
          >
            <Navbar
              brandLabel={event?.brandLabel || 'VIBE 2026'}
              visibleSections={visibleSections}
              compact
            />
            {visibleSections.map(renderSection)}
            <Footer event={event} theme={theme} />
          </div>
        </div>
      </div>
    </div>
  );
}

LivePreview.propTypes = {
  device: PropTypes.oneOf(['desktop', 'mobile']),
  event: PropTypes.object,
  sections: PropTypes.array,
  speakers: PropTypes.array,
  schedule: PropTypes.array,
  tickets: PropTypes.array,
  theme: PropTypes.object,
};

