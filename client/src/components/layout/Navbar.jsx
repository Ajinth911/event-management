import './Navbar.css';
import { useState } from 'react';
import PropTypes from 'prop-types';
import { Menu, X, Sun, Moon, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'speakers', label: 'Speakers' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'tickets', label: 'Pricing' },
  { id: 'faq', label: 'FAQs' },
];

export default function Navbar({
  brandLabel = 'VIBE 2026',
  logoUrl = '',
  visibleSections = [],
  onRegisterClick,
  compact = false,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { mode, toggleMode } = useTheme();

  const visibleSet = new Set(
    visibleSections.length ? visibleSections.map((s) => s.type) : NAV_ITEMS.map((n) => n.id)
  );
  const links = NAV_ITEMS.filter((item) => visibleSet.has(item.id));

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: brandLabel, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Event link copied to clipboard!');
      }
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <header className={`ev-navbar ${compact ? 'ev-navbar--compact' : ''}`}>
      <div className="container ev-navbar__inner">
        <a href="#top" className="ev-navbar__brand" aria-label={brandLabel}>
          {logoUrl ? (
            <img src={logoUrl} alt={brandLabel} className="ev-navbar__logo-img" />
          ) : (
            <span className="ev-navbar__brand-text">{brandLabel}</span>
          )}
        </a>

        <nav className="ev-navbar__links" aria-label="Primary navigation">
          {links.map((item) => (
            <a key={item.id} href={`#${item.id}`} className="ev-navbar__link">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ev-navbar__actions">
          <button
            type="button"
            className="ev-navbar__icon-btn"
            onClick={toggleMode}
            aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
            title="Toggle theme"
          >
            {mode === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          <button
            type="button"
            className="ev-navbar__icon-btn ev-navbar__share-mobile"
            onClick={handleShare}
            aria-label="Share event"
          >
            <Share2 size={16} />
          </button>

          <button type="button" className="ev-navbar__cta" onClick={onRegisterClick}>
            Register Now
          </button>

          <button
            type="button"
            className="ev-navbar__menu-btn"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="ev-navbar__drawer">
          <div className="container ev-navbar__drawer-inner">
            {links.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="ev-navbar__drawer-link"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              className="ev-navbar__cta ev-navbar__cta--drawer"
              onClick={() => {
                setMobileOpen(false);
                onRegisterClick?.();
              }}
            >
              Register Now
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

Navbar.propTypes = {
  brandLabel: PropTypes.string,
  logoUrl: PropTypes.string,
  visibleSections: PropTypes.array,
  onRegisterClick: PropTypes.func,
  compact: PropTypes.bool,
};

