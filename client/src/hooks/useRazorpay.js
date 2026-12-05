import { useState, useCallback } from 'react';
import { paymentApi } from '../services/api';

/**
 * Dynamically loads the official Razorpay Checkout script once into the document.
 */
function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Custom hook encapsulating the secure Razorpay Checkout flow:
 * 1. Requests server-calculated order via POST /api/payment/create-order.
 * 2. If totalAmount === 0 (e.g. 100% coupon), immediately resolves with confirmed ticket.
 * 3. Otherwise loads Razorpay Checkout JS and opens the payment modal with `order_id`.
 * 4. Sends Razorpay's response to POST /api/payment/verify for HMAC-SHA256 verification.
 * 5. Handles dismissal, failure, and clean retries gracefully.
 */
export function useRazorpay() {
  const [processing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState(null);

  const startPayment = useCallback(async ({ orderPayload, onSuccess, onFailure, onCancel }) => {
    setProcessing(true);
    setPaymentError(null);

    try {
      // Step 1: Server computes final INR amount, verifies seats, creates Razorpay order
      const { data: orderData } = await paymentApi.createOrder(orderPayload);

      // Step 2: Handle free / 100%-discounted order directly
      if (orderData.freeOrder) {
        setProcessing(false);
        onSuccess?.(orderData.registration);
        return;
      }

      // Step 3: Load Razorpay Checkout SDK
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        throw new Error('Could not load Razorpay Checkout. Please check your internet connection.');
      }

      const keyId = orderData.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID;

      // Step 4: Configure & open Razorpay Checkout modal
      const options = {
        key: keyId,
        amount: orderData.amount, // in paise from server
        currency: orderData.currency || 'INR',
        name: orderData.eventTitle || 'EventVibe Hub',
        description: `Ticket Ref: ${orderData.ticketCode}`,
        order_id: orderData.orderId,
        prefill: orderData.prefill,
        theme: {
          color:
            getComputedStyle(document.documentElement)
              .getPropertyValue('--color-primary')
              .trim() || '#7C3AED',
        },
        // Step 5: Verify HMAC-SHA256 signature on backend
        handler: async (response) => {
          try {
            const { data: verifyData } = await paymentApi.verifyPayment({
              registrationId: orderData.registrationId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setProcessing(false);
            onSuccess?.(verifyData.registration);
          } catch (verifyErr) {
            const msg =
              verifyErr.response?.data?.message ||
              'Payment verification failed. If debited, your ticket will confirm via webhook.';
            setPaymentError(msg);
            setProcessing(false);
            onFailure?.(msg);
          }
        },
        modal: {
          ondismiss: async () => {
            try {
              await paymentApi.markFailed({
                registrationId: orderData.registrationId,
                reason: 'Checkout dismissed by user',
              });
            } catch {
              // Ignore telemetry errors
            }
            setProcessing(false);
            onCancel?.();
          },
        },
      };

      const rzp = new window.Razorpay(options);

      rzp.on('payment.failed', async (failureResponse) => {
        const msg =
          failureResponse?.error?.description ||
          'Payment failed. Please try another payment method or retry.';
        try {
          await paymentApi.markFailed({
            registrationId: orderData.registrationId,
            reason: msg,
          });
        } catch {
          // Ignore telemetry errors
        }
        setPaymentError(msg);
        setProcessing(false);
        onFailure?.(msg);
      });

      rzp.open();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Unable to initialize payment. Please try again.';
      setPaymentError(msg);
      setProcessing(false);
      onFailure?.(msg);
    }
  }, []);

  return {
    startPayment,
    processing,
    paymentError,
    clearPaymentError: () => setPaymentError(null),
  };
}

export default useRazorpay;

