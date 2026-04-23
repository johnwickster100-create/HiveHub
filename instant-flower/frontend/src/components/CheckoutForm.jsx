'use client';

import { useState } from 'react';
import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';

export default function CheckoutForm({ onSuccess, totalAmount, returnUrl }) {
  const stripe   = useStripe();
  const elements = useElements();
  const [error, setError]     = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    setError(null);

    const { error: submitErr } = await elements.submit();
    if (submitErr) {
      setError(submitErr.message);
      setLoading(false);
      return;
    }

    const { paymentIntent, error: confirmErr } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: returnUrl },
      redirect: 'if_required',
    });

    if (confirmErr) {
      setError(confirmErr.message);
      setLoading(false);
      return;
    }

    if (paymentIntent?.status === 'succeeded') {
      onSuccess(paymentIntent.id);
    }

    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement options={{ layout: 'tabs' }} />

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-600 rounded-xl px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <button type="submit" disabled={!stripe || loading} className="btn-primary">
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Processing…
          </span>
        ) : (
          `Pay $${(totalAmount / 100).toFixed(2)}`
        )}
      </button>

      <p className="text-center text-xs text-gray-400">
        Secured by{' '}
        <svg className="inline h-3.5" viewBox="0 0 60 25" fill="currentColor">
          <path d="M59.64 14.28h-8.06c.19 1.93 1.6 2.55 3.2 2.55 1.64 0 2.96-.37 4.05-.95v3.32a12.08 12.08 0 0 1-4.56.88c-4.08 0-6.83-2.5-6.83-7.48 0-4.19 2.39-7.52 6.3-7.52 3.92 0 5.96 3.28 5.96 7.5 0 .4-.04 1.26-.06 1.7zm-5.92-5.62c-1.03 0-2.17.73-2.17 2.58h4.25c0-1.85-1.07-2.58-2.08-2.58zM40.95 20.3c-1.44 0-2.32-.6-2.9-1.04l-.02 4.63-4.45.94V5.2h3.96l.1 1.05c.54-.68 1.6-1.33 3.1-1.33 3.26 0 5.58 2.76 5.58 7.6 0 5.38-2.55 7.78-5.37 7.78zm-.96-11.46c-.93 0-1.48.34-1.96.8l.04 6.05c.46.45 1 .77 1.92.77 1.8 0 2.55-1.74 2.55-3.81 0-2.07-.76-3.81-2.55-3.81zM28.24 5.2h4.46v14.88h-4.46zm0-4.7 4.46-.94v3.67l-4.46.94zm-7.32 4.7h2.84v3.45h-2.84v5.07c0 1.55.4 2.1 1.62 2.1.44 0 .99-.05 1.35-.15v3.32c-.5.2-1.37.35-2.47.35-3.14 0-4.95-1.5-4.95-5.07V8.65H13.7V5.2h2.12V2.42l4.1-.87V5.2zm-12.44 9.24c0 2.82 1.28 3.46 3.33 3.46.8 0 1.67-.15 2.35-.43v3.32a9.17 9.17 0 0 1-3.1.51c-4.08 0-6.97-2.13-6.97-7.49 0-4.92 2.92-7.51 6.4-7.51 1.1 0 2.1.25 2.8.6l-.03 3.43c-.7-.28-1.47-.45-2.27-.45-1.8 0-2.51 1.27-2.51 4.56z" />
        </svg>
      </p>
    </form>
  );
}
