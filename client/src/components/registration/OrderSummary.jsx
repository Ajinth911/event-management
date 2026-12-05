import './OrderSummary.css';
import PropTypes from 'prop-types';
import { ShieldCheck, Zap } from 'lucide-react';
import { formatINR } from '../../utils/format';
import Button from '../common/Button';

export default function OrderSummary({
  ticket,
  quantity,
  pricing,
  ctaLabel = 'Pay with Razorpay',
  onAction,
  loading = false,
  disabled = false,
  isPaymentAction = false,
}) {
  return (
    <aside className="ev-summary" aria-label="Order Summary">
      <h4 className="ev-summary__title">Order Summary</h4>

      {ticket ? (
        <>
          <div className="ev-summary__rows">
            <div className="ev-summary__row">
              <span>
                {ticket.name} &times; {quantity}
              </span>
              <strong>{formatINR(pricing.subtotal)}</strong>
            </div>

            <div className="ev-summary__row">
              <span>GST ({pricing.gstPercent}%)</span>
              <span>{formatINR(pricing.gstAmount, true)}</span>
            </div>

            {pricing.discountAmount > 0 && (
              <div className="ev-summary__row ev-summary__row--discount">
                <span>Discount ({pricing.couponCode})</span>
                <strong>-{formatINR(pricing.discountAmount)}</strong>
              </div>
            )}
          </div>

          <div className="ev-summary__divider" />

          <div className="ev-summary__total-block">
            <span className="ev-summary__total-label">Total Amount</span>
            <span className="ev-summary__total-val">
              {formatINR(pricing.totalAmount, true)}
            </span>
          </div>

          <Button
            variant={isPaymentAction ? 'razorpay' : 'gradient'}
            size="lg"
            fullWidth
            loading={loading}
            disabled={disabled}
            onClick={onAction}
            icon={isPaymentAction ? <Zap size={16} /> : null}
          >
            {ctaLabel}
          </Button>

          <div className="ev-summary__trust">
            <div className="ev-summary__methods" aria-label="Accepted payment methods">
              <span>UPI</span>
              <span>VISA</span>
              <span>Mastercard</span>
              <span>Netbanking</span>
            </div>
            <p className="ev-summary__ssl">
              <ShieldCheck size={13} aria-hidden="true" />
              Secure SSL Encryption &bull; Powered by Razorpay
            </p>
          </div>
        </>
      ) : (
        <p className="ev-summary__empty">Select a ticket tier to see live pricing.</p>
      )}
    </aside>
  );
}

OrderSummary.propTypes = {
  ticket: PropTypes.object,
  quantity: PropTypes.number.isRequired,
  pricing: PropTypes.object.isRequired,
  ctaLabel: PropTypes.string,
  onAction: PropTypes.func,
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
  isPaymentAction: PropTypes.bool,
};

