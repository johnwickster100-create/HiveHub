'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAllOrders } from '@/lib/api';

const STATUS_CONFIG = {
  pending:           { label: 'Pending',          color: 'bg-yellow-100 text-yellow-700' },
  paid:              { label: 'Paid',             color: 'bg-blue-100 text-blue-700'    },
  preparing:         { label: 'Preparing',        color: 'bg-purple-100 text-purple-700' },
  out_for_delivery:  { label: 'Out for Delivery', color: 'bg-orange-100 text-orange-700' },
  delivered:         { label: 'Delivered',        color: 'bg-green-100 text-green-700'  },
  cancelled:         { label: 'Cancelled',        color: 'bg-red-100 text-red-600'      },
};

function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function AdminPage() {
  const router  = useRouter();
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  async function loadOrders() {
    setLoading(true);
    setError(null);
    try {
      setOrders(await getAllOrders());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadOrders(); }, []);

  const totalRevenue = orders
    .filter((o) => o.status === 'paid' || o.status === 'delivered')
    .reduce((sum, o) => sum + (o.total_amount || 0), 0);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="sticky top-0 bg-white z-10 border-b border-gray-100 px-4 py-4 flex items-center gap-3">
        <button onClick={() => router.push('/')} className="back-btn">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 className="font-bold text-gray-900">Orders Dashboard</h1>
          <p className="text-gray-400 text-xs">{orders.length} total orders</p>
        </div>
        <button
          onClick={loadOrders}
          className="ml-auto text-brand-500 text-sm font-medium active:opacity-70"
        >
          Refresh
        </button>
      </div>

      <div className="page-padding pt-4">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <p className="text-xs text-gray-400">Total Orders</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{orders.length}</p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <p className="text-xs text-gray-400">Revenue</p>
            <p className="text-3xl font-bold text-brand-600 mt-1">{formatPrice(totalRevenue)}</p>
          </div>
        </div>

        {/* Status breakdown */}
        {orders.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-5">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">By Status</p>
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
              const count = orders.filter((o) => o.status === key).length;
              if (count === 0) return null;
              return (
                <div key={key} className="flex items-center justify-between py-1.5">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cfg.color}`}>
                    {cfg.label}
                  </span>
                  <span className="text-sm font-semibold text-gray-700">{count}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Orders list */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <svg className="animate-spin h-6 w-6 text-brand-500" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-400 text-sm">{error}</p>
            <button onClick={loadOrders} className="mt-3 text-brand-500 text-sm font-medium">
              Retry
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-gray-400 text-sm">No orders yet.</p>
            <button onClick={() => router.push('/')} className="mt-4 text-brand-500 text-sm font-medium">
              Place a test order
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const sc = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{order.product_title || '—'}</p>
                      <p className="text-xs text-gray-400">{order.florist_name || '—'}</p>
                    </div>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${sc.color}`}>
                      {sc.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                    <div>
                      <span className="text-gray-400">To: </span>
                      <span className="text-gray-700">{order.recipient_name}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-brand-600">{formatPrice(order.total_amount)}</span>
                    </div>
                    <div className="col-span-2 text-gray-400 truncate">{order.delivery_address}</div>
                    <div className="col-span-2 flex items-center justify-between mt-1">
                      <span className="font-mono text-gray-300">{order.id?.slice(0, 8).toUpperCase()}</span>
                      <span className="text-gray-300">{order.created_at ? formatDate(order.created_at) : ''}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
