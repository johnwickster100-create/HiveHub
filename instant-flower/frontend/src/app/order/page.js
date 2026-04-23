'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import StepIndicator from '@/components/StepIndicator';

function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

export default function OrderPage() {
  const router = useRouter();

  const [product, setProduct]   = useState(null);
  const [occasion, setOccasion] = useState('');
  const [form, setForm]         = useState({ recipient_name: '', delivery_address: '', message: '' });
  const [errors, setErrors]     = useState({});

  useEffect(() => {
    const p = sessionStorage.getItem('selectedProduct');
    const o = sessionStorage.getItem('occasion');
    if (!p) { router.replace('/'); return; }
    setProduct(JSON.parse(p));
    setOccasion(o || '');
  }, [router]);

  function validate() {
    const e = {};
    if (!form.recipient_name.trim())    e.recipient_name    = 'Recipient name is required';
    if (!form.delivery_address.trim())  e.delivery_address  = 'Delivery address is required';
    return e;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((err) => ({ ...err, [name]: undefined }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }

    sessionStorage.setItem('orderDetails', JSON.stringify({ ...form, occasion }));
    router.push('/checkout');
  }

  if (!product) return null;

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
          <h1 className="font-bold text-gray-900 text-base">Delivery Details</h1>
        </div>
        <StepIndicator currentStep={3} />
      </div>

      {/* Selected product summary */}
      <div
        className="mx-4 mt-4 rounded-2xl p-4 flex items-center gap-4"
        style={{ backgroundColor: product.color + '18' }}
      >
        <div
          className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl flex-shrink-0"
          style={{ backgroundColor: product.color + '30' }}
        >
          {product.emoji}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 text-sm truncate">{product.title}</p>
          <p className="text-gray-500 text-xs">{product.florist_name}</p>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-brand-600 font-bold text-sm">{formatPrice(product.total_price)}</span>
            <span className="text-gray-400 text-xs">· {product.delivery_time_min} min delivery</span>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="page-padding pt-4 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
            Recipient Name *
          </label>
          <input
            type="text"
            name="recipient_name"
            value={form.recipient_name}
            onChange={handleChange}
            placeholder="Who are these for?"
            className={`input-field ${errors.recipient_name ? 'border-red-300 ring-1 ring-red-300' : ''}`}
            autoComplete="name"
          />
          {errors.recipient_name && (
            <p className="text-red-500 text-xs mt-1">{errors.recipient_name}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
            Delivery Address *
          </label>
          <input
            type="text"
            name="delivery_address"
            value={form.delivery_address}
            onChange={handleChange}
            placeholder="Full delivery address"
            className={`input-field ${errors.delivery_address ? 'border-red-300 ring-1 ring-red-300' : ''}`}
            autoComplete="street-address"
          />
          {errors.delivery_address && (
            <p className="text-red-500 text-xs mt-1">{errors.delivery_address}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
            Message <span className="text-gray-300 font-normal">(optional)</span>
          </label>
          <textarea
            name="message"
            value={form.message}
            onChange={handleChange}
            placeholder="Add a personal note…"
            rows={3}
            maxLength={200}
            className="input-field resize-none"
          />
          <p className="text-right text-xs text-gray-300 mt-1">{form.message.length}/200</p>
        </div>

        {/* Price breakdown */}
        <div className="bg-gray-50 rounded-2xl p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Bouquet</span>
            <span className="text-gray-700">{formatPrice(product.price)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Delivery</span>
            <span className="text-gray-700">{formatPrice(product.delivery_fee)}</span>
          </div>
          <div className="border-t border-gray-200 pt-2 flex justify-between font-bold">
            <span>Total</span>
            <span className="text-brand-600">{formatPrice(product.total_price)}</span>
          </div>
        </div>

        <button type="submit" className="btn-primary">
          Continue to Payment
        </button>
      </form>
    </div>
  );
}
