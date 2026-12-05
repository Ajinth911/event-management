import './Footer.css';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Instagram, Twitter, Linkedin, Sparkles } from 'lucide-react';

export default function Footer({ event, theme }) {
  const brand = event?.brandLabel?.split(' ')[0] || 'VIBE';
  const tagline =
    theme?.brandTagline ||
    event?.subtitle ||
    'The ultimate gathering for creatives, builders, and visionaries.';
  const email = theme?.contactEmail || 'contact@vibe2026.in';
  const socials = theme?.socialLinks || {};

  return (
    <footer className="ev-footer">
      <div className="container ev-footer__grid">
        <div className="ev-footer__brand-col">
          <div className="ev-footer__brand">
            <span className="ev-footer__brand-mark" aria-hidden="true">
              <Sparkles size={15} />
            </span>
            <span className="ev-footer__brand-name">{brand}</span>
          </div>
          <p className="ev-footer__tagline">{tagline}</p>
        </div>

        <div className="ev-footer__col">
          <h3 className="ev-footer__heading">Quick Links</h3>
          <ul className="ev-footer__list">
            <li>
              <a href="#about">About</a>
            </li>
            <li>
              <a href="#speakers">Speakers</a>
            </li>
            <li>
              <a href="#schedule">Schedule</a>
            </li>
            <li>
              <a href="#tickets">Tickets</a>
            </li>
            <li>
              <a href="#venue">Venue</a>
            </li>
          </ul>
        </div>

        <div className="ev-footer__col">
          <h3 className="ev-footer__heading">Contact Info</h3>
          <a href={`mailto:${email}`} className="ev-footer__email">
            {email}
          </a>
          {theme?.contactPhone && <p className="ev-footer__phone">{theme.contactPhone}</p>}
          <div className="ev-footer__socials">
            {socials.instagram && (
              <a href={socials.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
                <Instagram size={17} />
              </a>
            )}
            {socials.twitter && (
              <a href={socials.twitter} target="_blank" rel="noreferrer" aria-label="Twitter">
                <Twitter size={17} />
              </a>
            )}
            {socials.linkedin && (
              <a href={socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <Linkedin size={17} />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="container ev-footer__bottom">
        <span>
          &copy; {new Date().getFullYear()} {theme?.siteName || 'EventVibe Hub'}. All rights reserved.
        </span>
        <Link to="/admin/login" className="ev-footer__admin-link">
          Organizer Portal
        </Link>
      </div>
    </footer>
  );
}

Footer.propTypes = {
  event: PropTypes.object,
  theme: PropTypes.object,
};

