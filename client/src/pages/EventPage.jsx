import './EventPage.css';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { useEvent } from '../hooks/useEvent';
import { buildSectionStyle } from '../context/ThemeContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Hero from '../components/sections/Hero';
import About from '../components/sections/About';
import Speakers from '../components/sections/Speakers';
import Schedule from '../components/sections/Schedule';
import Tickets from '../components/sections/Tickets';
import Gallery from '../components/sections/Gallery';
import Sponsors from '../components/sections/Sponsors';
import FAQ from '../components/sections/FAQ';
import Venue from '../components/sections/Venue';
import RegistrationModal from '../components/registration/RegistrationModal';
import Skeleton from '../components/common/Skeleton';
import Button from '../components/common/Button';

export default function EventPage() {
  const { slug } = useParams();
  const { event, sections, speakers, schedule, tickets, formFields, theme, loading, error, refetch } =
    useEvent(slug || null);

  const [regOpen, setRegOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);

  const openRegistration = (ticket = null) => {
    setSelectedTicket(ticket);
    setRegOpen(true);
  };

  if (loading) {
    return (
      <div className="ev-page-skeleton">
        <div className="container ev-page-skeleton__inner">
          <Skeleton height="64px" radius="14px" />
          <div className="ev-page-skeleton__hero">
            <div className="ev-page-skeleton__col">
              <Skeleton height="54px" width="85%" />
              <Skeleton height="54px" width="70%" />
              <Skeleton height="24px" width="90%" />
              <Skeleton height="62px" width="260px" />
            </div>
            <Skeleton height="320px" radius="20px" />
          </div>
          <div className="ev-page-skeleton__cards">
            <Skeleton height="260px" radius="20px" />
            <Skeleton height="260px" radius="20px" />
            <Skeleton height="260px" radius="20px" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="ev-page-error">
        <div className="state-card">
          <div className="state-card-icon">
            <AlertCircle size={24} />
          </div>
          <h1 className="state-card-title">Event Unavailable</h1>
          <p className="state-card-desc">
            {error || 'No live event is published yet. Publish an event from the Admin Panel.'}
          </p>
          <Button variant="gradient" icon={<RefreshCw size={15} />} onClick={refetch}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const visibleSections = [...sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const seoTitle = event.seo?.title || theme?.seo?.title || `${event.brandLabel} — ${event.title}`;
  const seoDesc = event.seo?.description || theme?.seo?.description || event.subtitle;
  const seoImage = event.seo?.ogImage || theme?.seo?.ogImage || event.bannerImage;

  const renderSection = (sec) => {
    let node = null;
    switch (sec.type) {
      case 'hero':
        node = (
          <Hero
            event={event}
            content={sec.content}
            onRegisterClick={() => openRegistration(null)}
          />
        );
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
        node = (
          <Tickets
            tickets={tickets}
            content={sec.content}
            onSelectTicket={(ticket) => openRegistration(ticket)}
          />
        );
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
        className="ev-custom-section-wrap"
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
    <div
      className="ev-event-page"
      style={
        event.themeColorOverride
          ? {
              '--color-primary': event.themeColorOverride,
              '--gradient-brand': `linear-gradient(90deg, ${event.themeColorOverride} 0%, var(--color-secondary) 100%)`,
            }
          : undefined
      }
    >
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDesc} />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDesc} />
        {seoImage && <meta property="og:image" content={seoImage} />}
      </Helmet>

      <Navbar
        brandLabel={event.brandLabel || 'VIBE 2026'}
        logoUrl={theme?.logoUrl}
        visibleSections={visibleSections}
        onRegisterClick={() => openRegistration(null)}
      />

      <main>{visibleSections.map(renderSection)}</main>

      <Footer event={event} theme={theme} />

      <RegistrationModal
        isOpen={regOpen}
        onClose={() => setRegOpen(false)}
        event={event}
        tickets={tickets}
        formFields={formFields}
        initialTicket={selectedTicket}
      />
    </div>
  );
}

