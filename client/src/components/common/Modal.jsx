import './Modal.css';
import { useEffect } from 'react';
import PropTypes from 'prop-types';
import { X } from 'lucide-react';

export default function Modal({
  isOpen,
  onClose,
  title = '',
  size = 'md',
  glass = false,
  hideHeader = false,
  children,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="ev-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className={`ev-modal ev-modal--${size} ${glass ? 'ev-modal--glass' : ''}`}>
        {!hideHeader && (
          <div className="ev-modal__header">
            {title && <h2 className="ev-modal__title">{title}</h2>}
            <button
              type="button"
              className="ev-modal__close"
              onClick={onClose}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>
        )}
        {hideHeader && (
          <button
            type="button"
            className="ev-modal__close ev-modal__close--floating"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        )}
        <div className="ev-modal__body">{children}</div>
      </div>
    </div>
  );
}

Modal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string,
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl']),
  glass: PropTypes.bool,
  hideHeader: PropTypes.bool,
  children: PropTypes.node.isRequired,
};

