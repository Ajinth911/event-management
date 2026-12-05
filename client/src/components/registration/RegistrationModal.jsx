import './RegistrationModal.css';
import { useState, useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import Button from '../common/Button';
import StepIndicator from './StepIndicator';
import TicketSelect from './TicketSelect';
import AttendeeForm from './AttendeeForm';
import OrderSummary from './OrderSummary';
import PaymentStep from './PaymentStep';
import { publicApi } from '../../services/api';
import { useRazorpay } from '../../hooks/useRazorpay';

export default function RegistrationModal({
  isOpen,
  onClose,
  event,
  tickets = [],
  formFields = [],
  initialTicket = null,
}) {
  const navigate = useNavigate();
  const { startPayment, processing, paymentError, clearPaymentError } = useRazorpay();

  const firstAvailable = useMemo(
    () => tickets.find((t) => !(t.isSoldOut ?? t.soldCount >= t.seatLimit)) || null,
    [tickets]
  );

  const [step, setStep] = useState(1);
  const [selectedTicket, setSelectedTicket] = useState(initialTicket || firstAvailable);
  const [quantity, setQuantity] = useState(1);
  const [attendee, setAttendee] = useState({
    fullName: '',
    email: '',
    phone: '',
    customFields: {},
  });
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [errors, setErrors] = useState({});
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [serverPricing, setServerPricing] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const target = initialTicket || firstAvailable;
      setSelectedTicket(target);
      setStep(initialTicket ? 2 : 1);
      setErrors({});
      clearPaymentError();
    }
  }, [isOpen, initialTicket, firstAvailable]);

  // Live preview pricing (authoritative total is always recalculated server-side on order create)
  const pricing = useMemo(() => {
    if (serverPricing) return serverPricing;
    const unitPrice = Number(selectedTicket?.effectivePrice ?? selectedTicket?.price ?? 0);
    const subtotal = Number((unitPrice * quantity).toFixed(2));
    const gstPercent = Number(selectedTicket?.gstPercent ?? 18);
    const gstAmount = Number(((subtotal * gstPercent) / 100).toFixed(2));
    return {
      unitPrice,
      subtotal,
      gstPercent,
      gstAmount,
      couponCode: '',
      discountAmount: 0,
      totalAmount: Number((subtotal + gstAmount).toFixed(2)),
    };
  }, [selectedTicket, quantity, serverPricing]);

  // Re-validate applied coupon whenever ticket or quantity changes
  const revalidateCoupon = async (code, ticketObj, qty) => {
    if (!code || !ticketObj || !event?._id) return;
    setCouponLoading(true);
    try {
      const { data } = await publicApi.validateCoupon({
        eventId: event._id,
        ticketTypeId: ticketObj._id,
        quantity: qty,
        code,
      });
      setAppliedCoupon(data.coupon);
      setServerPricing(data.pricing);
      toast.success(data.message);
    } catch (err) {
      setAppliedCoupon(null);
      setServerPricing(null);
      toast.error(err.response?.data?.message || 'Coupon is not valid for this order.');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleSelectTicket = (ticket) => {
    setSelectedTicket(ticket);
    setQuantity(1);
    if (appliedCoupon) {
      revalidateCoupon(appliedCoupon.code, ticket, 1);
    } else {
      setServerPricing(null);
    }
  };

  const handleQuantityChange = (newQty) => {
    setQuantity(newQty);
    if (appliedCoupon) {
      revalidateCoupon(appliedCoupon.code, selectedTicket, newQty);
    } else {
      setServerPricing(null);
    }
  };

  const validateAttendeeForm = () => {
    const nextErrors = {};
    if (!attendee.fullName || attendee.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!attendee.email || !/^\S+@\S+\.\S+$/.test(attendee.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!attendee.phone || !/^[0-9\s-]{8,15}$/.test(attendee.phone.trim())) {
      nextErrors.phone = 'Enter a valid 10-digit phone number.';
    }
    if (!agreedTerms) {
      nextErrors.agreedTerms = 'You must agree to the terms & privacy policy.';
    }

    for (const field of formFields) {
      const val = attendee.customFields?.[field.name];
      if (field.required) {
        if (field.type === 'checkbox' && !val) {
          nextErrors[`custom_${field.name}`] = `${field.label} is required.`;
        } else if (field.type !== 'checkbox' && (!val || !String(val).trim())) {
          nextErrors[`custom_${field.name}`] = `${field.label} is required.`;
        }
      }
      if (val && field.validationRegex) {
        try {
          if (!new RegExp(field.validationRegex).test(String(val))) {
            nextErrors[`custom_${field.name}`] = `Invalid format for ${field.label}.`;
          }
        } catch {
          // Ignore invalid admin regex
        }
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNextAction = () => {
    if (step === 1) {
      if (!selectedTicket) {
        toast.error('Please select an available ticket tier.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (validateAttendeeForm()) {
        setStep(3);
      } else {
        toast.error('Please fix the highlighted attendee fields.');
      }
    } else if (step === 3) {
      setStep(4);
    } else if (step === 4) {
      handleRazorpayCheckout();
    }
  };

  const handleRazorpayCheckout = () => {
    if (!event?._id || !selectedTicket?._id) return;
    startPayment({
      orderPayload: {
        eventId: event._id,
        ticketTypeId: selectedTicket._id,
        quantity,
        attendee: {
          fullName: attendee.fullName.trim(),
          email: attendee.email.trim(),
          phone: `+91${attendee.phone.replace(/^\+91/, '').trim()}`,
          customFields: attendee.customFields,
        },
        couponCode: appliedCoupon?.code || '',
      },
      onSuccess: (registration) => {
        toast.success('Registration confirmed! Your e-ticket is ready.');
        onClose();
        navigate(`/registration/success/${registration.ticketCode}`, {
          state: { registration },
        });
      },
      onFailure: (msg) => {
        toast.error(msg || 'Payment failed. You can retry anytime.');
      },
      onCancel: () => {
        toast('Checkout cancelled. Your details are saved if you wish to retry.');
      },
    });
  };

  const maxQuantity = Math.min(
    selectedTicket?.maxPerOrder || 10,
    selectedTicket?.seatsLeft ?? 10
  );

  const summaryCta =
    step === 1
      ? 'Continue to Details'
      : step === 2
        ? 'Review Order'
        : step === 3
          ? 'Proceed to Pay'
          : 'Pay with Razorpay';

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg" glass hideHeader>
      <div className="ev-reg-modal">
        <StepIndicator
          currentStep={step}
          onStepClick={(targetStep) => {
            if (targetStep < step) setStep(targetStep);
          }}
        />

        <div className="ev-reg-modal__grid">
          <div className="ev-reg-modal__main">
            {step === 1 && (
              <TicketSelect
                tickets={tickets}
                selectedTicket={selectedTicket}
                onSelectTicket={handleSelectTicket}
                quantity={quantity}
                onQuantityChange={handleQuantityChange}
              />
            )}

            {step === 2 && (
              <AttendeeForm
                attendee={attendee}
                onChange={setAttendee}
                formFields={formFields}
                errors={errors}
                quantity={quantity}
                maxQuantity={maxQuantity}
                onQuantityChange={handleQuantityChange}
                appliedCoupon={appliedCoupon}
                onApplyCoupon={(code) => revalidateCoupon(code, selectedTicket, quantity)}
                onRemoveCoupon={() => {
                  setAppliedCoupon(null);
                  setServerPricing(null);
                }}
                couponLoading={couponLoading}
                agreedTerms={agreedTerms}
                onAgreeTermsChange={setAgreedTerms}
              />
            )}

            {step === 3 && (
              <div className="ev-reg-review">
                <h3 className="ev-reg-review__title">Review Your Registration</h3>
                <p className="ev-reg-review__sub">
                  Verify your pass selection and attendee details before payment.
                </p>

                <div className="ev-reg-review__box">
                  <div className="ev-reg-review__row">
                    <span>Selected Pass</span>
                    <strong>
                      {selectedTicket?.name} &times; {quantity}
                    </strong>
                  </div>
                  <div className="ev-reg-review__row">
                    <span>Attendee Name</span>
                    <strong>{attendee.fullName}</strong>
                  </div>
                  <div className="ev-reg-review__row">
                    <span>Email</span>
                    <strong>{attendee.email}</strong>
                  </div>
                  <div className="ev-reg-review__row">
                    <span>Phone</span>
                    <strong>+91 {attendee.phone}</strong>
                  </div>
                  {Object.entries(attendee.customFields || {}).map(([key, val]) =>
                    val ? (
                      <div key={key} className="ev-reg-review__row">
                        <span>{formFields.find((f) => f.name === key)?.label || key}</span>
                        <strong>{String(val)}</strong>
                      </div>
                    ) : null
                  )}
                </div>

                <div className="ev-reg-review__nav">
                  <Button variant="outline" onClick={() => setStep(2)}>
                    Edit Details
                  </Button>
                </div>
              </div>
            )}

            {step === 4 && (
              <PaymentStep
                event={event}
                ticket={selectedTicket}
                quantity={quantity}
                attendee={attendee}
                pricing={pricing}
                processing={processing}
                paymentError={paymentError}
                onPayNow={handleRazorpayCheckout}
                onBack={() => setStep(3)}
              />
            )}
          </div>

          <div className="ev-reg-modal__side">
            <OrderSummary
              ticket={selectedTicket}
              quantity={quantity}
              pricing={pricing}
              ctaLabel={summaryCta}
              isPaymentAction={step >= 3}
              loading={processing}
              disabled={!selectedTicket}
              onAction={handleNextAction}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
}

RegistrationModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  event: PropTypes.object,
  tickets: PropTypes.array,
  formFields: PropTypes.array,
  initialTicket: PropTypes.object,
};

