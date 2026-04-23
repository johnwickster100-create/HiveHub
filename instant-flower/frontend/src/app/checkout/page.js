'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import StepIndicator from '@/components/StepIndicator';
import CheckoutForm from '@/components/CheckoutForm';
import { createOrder, createPaymentIntent, updateOrderStatus } from '@/lib/api';

const stripePromise = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
  : null;

function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

function DemoPaymentForm({ onSuccess, totalAmount }) {
  const [loading, setLoading] = useState(false);

  function handlePay() {
    setLoading(true);
    setTimeout(() => onSuccess('demo_' + Math.random().toString(36).slice(2)), 1200);
  }

  return (
    <div className="space-y-4">
      <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-xs text-amber-700">
        <strong>Demo Mode</strong> — Stripe is not configured. Payments are simulated.
        <br />Add <code className="bg-amber-100 px-1 rounded">NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> to enable real payments.
      </div>

      <div className="border border-gray-200 rounded-xl p-4 space-y-3">
        <p className="text-xs text-gray-400 font-medium">Demo card details</p>
        <div className="input-field bg-gray-50 text-gray-400 text-sm">4242 4242 4242 4242</div>
        <div className="grid grid-cols-2 gap-2">
          <div className="input-field bg-gray-50 text-gray-400 text-sm">12/30</div>
          <div className="input-field bg-gray-50 text-gray-400 text-sm">123</div>
        </div>
      </div>

      <button onClick={handlePay} disabled={loading} className="btn-primary">
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Processing…
          </span>
        ) : (
          `Pay ${formatPrice(totalAmount)} (Demo)`
        )}
      </button>
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const [product, setProduct]         = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);
  const [clientSecret, setClientSecret] = useState(null);
  const [orderId, setOrderId]         = useState(null);
  const [demoMode, setDemoMode]       = useState(false);
  const [initError, setInitError]     = useState(null);
  const [initialising, setInitialising] = useState(true);

  useEffect(() => {
    const p = sessionStorage.getItem('selectedProduct');
    const d = sessionStorage.getItem('orderDetails');
    if (!p || !d) { router.replace('/'); return; }

    const parsedProduct = JSON.parse(p);
    const parsedDetails = JSON.parse(d);
    setProduct(parsedProduct);
    setOrderDetails(parsedDetails);

    async function init() {
      try {
        const order = await createOrder({
          product_id:       parsedProduct.id,
          recipient_name:   parsedDetails.recipient_name,
          delivery_address: parsedDetails.delivery_address,
          message:          parsedDetails.message,
          occasion:         parsedDetails.occasion,
        });
        setOrderId(order.id);

        const intent = await createPaymentIntent(parsedProduct.total_price, order.id);
        if (intent.demo_mode) {
          setDemoMode(true);
        } else {
          setClientSecret(intent.client_secret);
        }
      } catch (e) {
        setInitError(e.message);
      } finally {
        setInitialising(false);
      }
    }
    init();
  }, [router]);

  async function handlePaymentSuccess(paymentIntentId) {
    try {
      await updateOrderStatus(orderId, 'paid', paymentIntentId);
    } catch (_) {}
    sessionStorage.removeItem('selectedProduct');
    sessionStorage.removeItem('orderDetails');
    router.push(`/confirmation/${orderId}`);
  }

  if (!product || !orderDetails) return null;

  const stripeOptions = clientSecret
    ? {
        clientSecret,
        appearance: {
          theme: 'stripe',
          variables: { colorPrimary: '#f43f5e', borderRadius: '12px', fontFamily: 'system-ui, sans-serif' },
        },
      }
    : null;

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="sticky top-0 bg-white z-10 border-b border-gray-100">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={() => router.back()} className="back-btn">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="font-bold text-gray-900 text-base">Payment</h1>
        </div>
        <StepIndicator currentStep={4} />
      </div>

      <div className="page-padding pt-4 space-y-5">
        {/* Order summary */}
        <div className="bg-gray-50 rounded-2xl p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Order Summary</p>
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
              style={{ backgroundColor: product.color + '30' }}
            >
              {product.emoji}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 text-sm">{product.title}</p>
              <p className="text-gray-400 text-xs">{product.florist_name}</p>
            </div>
          </div>

          <div className="space-y-1.5 text-sm border-t border-gray-200 pt-3">
            <div className="flex justify-between">
              <span className="text-gray-500">To</span>
              <span className="font-medium text-gray-700">{orderDetails.recipient_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Bouquet</span>
              <span className="text-gray-700">{formatPrice(product.price)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Delivery</span>
              <span className="text-gray-700">{formatPrice(product.delivery_fee)}</span>
            </div>
            <div className="flex justify-between font-bold border-t border-gray-200 pt-2 mt-2">
              <span>Total</span>
              <span className="text-brand-600">{formatPrice(product.total_price)}</span>
            </div>
          </div>
        </div>

        {/* Payment form */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Payment Details</p>

          {initialising && (
            <div className="flex items-center justify-center py-8">
              <svg className="animate-spin h-6 w-6 text-brand-500" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
          )}

          {initError && (
            <div className="bg-red-50 border border-red-100 text-red-600 rounded-xl px-4 py-3 text-sm">
              {initError}
            </div>
          )}

          {!initialising && !initError && demoMode && (
            <DemoPaymentForm
              totalAmount={product.total_price}
              onSuccess={handlePaymentSuccess}
            />
          )}

          {!initialising && !initError && !demoMode && clientSecret && stripeOptions && stripePromise && (
            <Elements stripe={stripePromise} options={stripeOptions}>
              <CheckoutForm
                totalAmount={product.total_price}
                onSuccess={handlePaymentSuccess}
                returnUrl={`${typeof window !== 'undefined' ? window.location.origin : ''}/confirmation/${orderId}`}
              />
            </Elements>
          )}
        </div>
      </div>
    </div>
  );
}
