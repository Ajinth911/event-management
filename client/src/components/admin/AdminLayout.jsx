import './AdminLayout.css';
import { useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Menu, ExternalLink, Sun, Moon } from 'lucide-react';
import Sidebar from './Sidebar';
import { useTheme } from '../../context/ThemeContext';

export default function AdminLayout({
  breadcrumb = 'Dashboard',
  title = '',
  actions = null,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { mode, toggleMode } = useTheme();

  return (
    <div className="ev-admin-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="ev-admin-main">
        <header className="ev-admin-header">
          <div className="ev-admin-header__left">
            <button
              type="button"
              className="ev-admin-header__menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <p className="ev-admin-header__crumb">{breadcrumb}</p>
              {title && <h1 className="ev-admin-header__title">{title}</h1>}
            </div>
          </div>

          <div className="ev-admin-header__right">
            <button
              type="button"
              className="ev-admin-header__icon-btn"
              onClick={toggleMode}
              aria-label="Toggle theme"
              title="Toggle light/dark mode"
            >
              {mode === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            <Link to="/" target="_blank" className="ev-admin-header__live-link">
              <span>Live Site</span>
              <ExternalLink size={14} />
            </Link>
            {actions}
          </div>
        </header>

        <main className="ev-admin-content">{children}</main>
      </div>
    </div>
  );
}

AdminLayout.propTypes = {
  breadcrumb: PropTypes.string,
  title: PropTypes.string,
  actions: PropTypes.node,
  children: PropTypes.node.isRequired,
};

