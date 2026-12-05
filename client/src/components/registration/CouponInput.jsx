import './CouponInput.css';
import { useState } from 'react';
import PropTypes from 'prop-types';
import { Tag, X } from 'lucide-react';
import Button from '../common/Button';

export default function CouponInput({ appliedCoupon, onApply, onRemove, loading = false }) {
  const [code, setCode] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    onApply(code.trim().toUpperCase());
  };

  if (appliedCoupon) {
    return (
      <div className="ev-coupon-applied">
        <div className="ev-coupon-applied__info">
          <Tag size={14} />
          <span>
            <strong>{appliedCoupon.code}</strong> applied
          </span>
        </div>
        <button
          type="button"
          className="ev-coupon-applied__remove"
          onClick={() => {
            setCode('');
            onRemove();
          }}
          aria-label="Remove coupon"
        >
          <X size={14} />
          Remove
        </button>
      </div>
    );
  }

  return (
    <form className="ev-coupon" onSubmit={handleSubmit}>
      <label htmlFor="coupon-code-input" className="ev-coupon__label">
        Coupon Code
      </label>
      <div className="ev-coupon__row">
        <input
          id="coupon-code-input"
          type="text"
          className="ev-coupon__input"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Enter code (e.g. VIBE500)"
        />
        <Button type="submit" variant="secondary" size="md" loading={loading}>
          Apply
        </Button>
      </div>
    </form>
  );
}

CouponInput.propTypes = {
  appliedCoupon: PropTypes.object,
  onApply: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

