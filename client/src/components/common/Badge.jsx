import './Badge.css';
import PropTypes from 'prop-types';

export default function Badge({ children, variant = 'neutral', dot = false, className = '' }) {
  return (
    <span className={`ev-badge ev-badge--${variant} ${className}`.trim()}>
      {dot && <span className="ev-badge__dot" aria-hidden="true" />}
      {children}
    </span>
  );
}

Badge.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(['neutral', 'primary', 'success', 'warning', 'danger', 'info']),
  dot: PropTypes.bool,
  className: PropTypes.string,
};

