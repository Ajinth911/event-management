import './PaymentStep.css';
import PropTypes from 'prop-types';
import { AlertCircle, CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react';
import Button from '../common/Button';
import { formatINR } from '../../utils/format';

export default function PaymentStep({
  event,
  ticket,
  quantity,
  attendee,
  pricing,
  processing,
  paymentError,
  onPayNow,
  onBack,
}) {
  return (
    <div className="ev-paystep">
      <div>
        <h3 className="ev-paystep__title">Complete Payment</h3>
        <p className="ev-paystep__sub">
          Final amount is verified server-side and processed securely via Razorpay.
        </p>
      </div>

      <div className="ev-paystep__review-card">
        <div className="ev-paystep__kv">
          <span>Event</span>
          <strong>{event?.title}</strong>
        </div>
        <div className="ev-paystep__kv">
          <span>Attendee</span>
          <strong>
            {attendee.fullName} ({attendee.email})
          </strong>
        </div>
        <div className="ev-paystep__kv">
          <span>Phone</span>
          <strong>+91 {attendee.phone}</strong>
        </div>
        <div className="ev-paystep__kv">
          <span>Pass Selection</span>
          <strong>
            {ticket?.name} &times; {quantity}
          </strong>
        </div>
        <div className="ev-paystep__kv">
          <span>Payable Total</span>
          <strong className="ev-paystep__total">{formatINR(pricing.totalAmount, true)}</strong>
        </div>
      </div>

      {paymentError && (
        <div className="ev-paystep__error" role="alert">
          <AlertCircle size={18} />
          <div>
            <strong>Payment did not complete</strong>
            <p>{paymentError}</p>
          </div>
        </div>
      )}

      <div className="ev-paystep__guarantees">
        <span>
          <CheckCircle2 size={14} /> Instant QR e-ticket generation
        </span>
        <span>
          <ShieldCheck size={14} /> HMAC-SHA256 verified checkout
        </span>
      </div>

      <div className="ev-paystep__actions">
        <Button variant="outline" onClick={onBack} disabled={processing}>
          Back to Review
        </Button>
        <Button
          variant="razorpay"
          size="lg"
          loading={processing}
          onClick={onPayNow}
          icon={paymentError ? <RefreshCw size={16} /> : null}
        >
          {paymentError
            ? 'Retry Payment'
            : pricing.totalAmount <= 0
              ? 'Confirm Free Registration'
              : `Pay ${formatINR(pricing.totalAmount, true)} with Razorpay`}
        </Button>
      </div>
    </div>
  );
}

PaymentStep.propTypes = {
  event: PropTypes.object,
  ticket: PropTypes.object,
  quantity: PropTypes.number.isRequired,
  attendee: PropTypes.object.isRequired,
  pricing: PropTypes.object.isRequired,
  processing: PropTypes.bool,
  paymentError: PropTypes.string,
  onPayNow: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
};

