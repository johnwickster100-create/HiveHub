'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getOrder } from '@/lib/api';

function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

function formatTime(isoString) {
  return new Date(isoString).toLocaleString('en-US', {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function ConfirmationPage() {
  const router          = useRouter();
  const { orderId }     = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await getOrder(orderId);
        setOrder(data);
      } catch (_) {
        // show partial confirmation even if fetch fails
        setOrder({ id: orderId, status: 'paid' });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <svg className="animate-spin h-8 w-8 text-brand-500" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

  return (
    <div className="page-enter min-h-screen flex flex-col">
      {/* Success banner */}
      <div className="bg-gradient-to-br from-emerald-400 to-teal-500 px-6 pt-14 pb-10 text-white text-center">
        {/* Animated checkmark */}
        <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
              d="M5 13l4 4L19 7"
              style={{ strokeDasharray: 30, strokeDashoffset: 0 }}
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold mb-2">Order Confirmed!</h1>
        <p className="text-emerald-100 text-base">
          Your flowers are being prepared 🌸
        </p>
      </div>

      <div className="page-padding pt-6 flex-1 space-y-4">
        {/* Order details card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-3">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Order Details</p>

          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Order ID</span>
            <span className="font-mono text-gray-700 text-xs bg-gray-100 px-2 py-1 rounded-lg">
              {order?.id?.slice(0, 8).toUpperCase()}
            </span>
          </div>

          {order?.product_title && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Bouquet</span>
              <span className="font-medium text-gray-700">{order.product_title}</span>
            </div>
          )}

          {order?.recipient_name && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Recipient</span>
              <span className="font-medium text-gray-700">{order.recipient_name}</span>
            </div>
          )}

          {order?.delivery_address && (
            <div className="flex items-start justify-between text-sm gap-4">
              <span className="text-gray-500 flex-shrink-0">Address</span>
              <span className="font-medium text-gray-700 text-right">{order.delivery_address}</span>
            </div>
          )}

          {order?.total_amount && (
            <div className="flex items-center justify-between text-sm border-t border-gray-100 pt-3">
              <span className="text-gray-500">Total Paid</span>
              <span className="font-bold text-brand-600">{formatPrice(order.total_amount)}</span>
            </div>
          )}
        </div>

        {/* Delivery timeline */}
        <div className="bg-brand-50 rounded-2xl p-5">
          <p className="text-xs font-semibold text-brand-700 uppercase tracking-wide mb-3">
            What happens next
          </p>
          {[
            { emoji: '✅', text: 'Order received by florist', done: true  },
            { emoji: '💐', text: 'Bouquet being prepared',    done: false },
            { emoji: '🛵', text: 'Out for delivery',          done: false },
            { emoji: '🏠', text: 'Delivered!',                done: false },
          ].map((step, i) => (
            <div key={i} className="flex items-center gap-3 py-2">
              <span className="text-lg">{step.emoji}</span>
              <span className={`text-sm ${step.done ? 'text-gray-900 font-semibold' : 'text-gray-400'}`}>
                {step.text}
              </span>
              {step.done && (
                <span className="ml-auto text-xs text-emerald-500 font-medium">✓ Done</span>
              )}
            </div>
          ))}
        </div>

        {/* CTA */}
        <button onClick={() => router.push('/')} className="btn-primary">
          Order Another Bouquet
        </button>

        <button onClick={() => router.push('/admin')} className="btn-ghost">
          View All Orders
        </button>
      </div>
    </div>
  );
}
