import './Loader.css';
import PropTypes from 'prop-types';

export default function Loader({ size = 'md', label = 'Loading...', fullScreen = false }) {
  return (
    <div
      className={`ev-loader ${fullScreen ? 'ev-loader--fullscreen' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className={`ev-loader__ring ev-loader__ring--${size}`} />
      {label && <span className="ev-loader__label">{label}</span>}
    </div>
  );
}

Loader.propTypes = {
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  label: PropTypes.string,
  fullScreen: PropTypes.bool,
};

