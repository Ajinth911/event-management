import './Sidebar.css';
import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  Calendar,
  Ticket,
  Percent,
  FileText,
  CheckSquare,
  Palette,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/admin/events', label: 'Events', icon: Calendar },
  { to: '/admin/tickets', label: 'Tickets & Pricing', icon: Ticket },
  { to: '/admin/coupons', label: 'Coupons', icon: Percent },
  { to: '/admin/registrations', label: 'Registrations', icon: FileText },
  { to: '/admin/checkin', label: 'Check-in', icon: CheckSquare },
  { to: '/admin/theme', label: 'Theme', icon: Palette },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ open = false, onClose }) {
  const { admin, logout } = useAuth();
  const { theme } = useTheme();

  return (
    <>
      {open && <div className="ev-sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className={`ev-sidebar ${open ? 'ev-sidebar--open' : ''}`} aria-label="Admin sidebar">
        <div className="ev-sidebar__top">
          <div className="ev-sidebar__brand">
            <span className="ev-sidebar__logo" aria-hidden="true">
              <span className="ev-sidebar__logo-dot" />
            </span>
            <span className="ev-sidebar__brand-name">{theme?.siteName || 'EventVibe Hub'}</span>
          </div>
          <button
            type="button"
            className="ev-sidebar__close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="ev-sidebar__nav">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `ev-sidebar__link ${isActive ? 'ev-sidebar__link--active' : ''}`
                }
              >
                <Icon size={18} className="ev-sidebar__icon" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="ev-sidebar__profile">
          <div className="ev-sidebar__user">
            {admin?.avatar ? (
              <img src={admin.avatar} alt={admin.name} className="ev-sidebar__avatar" />
            ) : (
              <div className="ev-sidebar__avatar-fallback">
                {(admin?.name || 'A').slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="ev-sidebar__user-meta">
              <strong>{admin?.name || 'Arjun M.'}</strong>
              <span>{admin?.role || 'Admin'}</span>
            </div>
          </div>
          <button
            type="button"
            className="ev-sidebar__logout"
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={17} />
          </button>
        </div>
      </aside>
    </>
  );
}

Sidebar.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
};

