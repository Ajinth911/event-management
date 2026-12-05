import './Button.css';
import PropTypes from 'prop-types';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  icon = null,
  type = 'button',
  className = '',
  onClick,
  ...rest
}) {
  return (
    <button
      type={type}
      className={`ev-btn ev-btn--${variant} ev-btn--${size} ${fullWidth ? 'ev-btn--full' : ''} ${
        loading ? 'ev-btn--loading' : ''
      } ${className}`.trim()}
      disabled={disabled || loading}
      onClick={onClick}
      {...rest}
    >
      {loading && <span className="ev-btn__spinner" aria-hidden="true" />}
      {!loading && icon && <span className="ev-btn__icon">{icon}</span>}
      <span className="ev-btn__label">{children}</span>
    </button>
  );
}

Button.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf([
    'primary',
    'gradient',
    'razorpay',
    'dark',
    'secondary',
    'outline',
    'outline-gradient',
    'ghost',
    'danger',
  ]),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  fullWidth: PropTypes.bool,
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
  icon: PropTypes.node,
  type: PropTypes.oneOf(['button', 'submit', 'reset']),
  className: PropTypes.string,
  onClick: PropTypes.func,
};

