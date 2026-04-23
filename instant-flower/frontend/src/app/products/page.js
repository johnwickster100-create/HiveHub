'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import StepIndicator from '@/components/StepIndicator';
import SortTabs from '@/components/SortTabs';
import ProductCard from '@/components/ProductCard';
import { getProducts } from '@/lib/api';

const OCCASION_LABELS = {
  romantic:    { label: 'Romantic',     emoji: '💝' },
  apology:     { label: 'Apology',      emoji: '🙏' },
  birthday:    { label: 'Birthday',     emoji: '🎂' },
  just_because: { label: 'Just Because', emoji: '💐' },
};

function ProductsSkeleton() {
  return (
    <div className="px-4 grid grid-cols-1 gap-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-2xl overflow-hidden border border-gray-100">
          <div className="skeleton h-36 w-full" />
          <div className="p-4 space-y-2">
            <div className="skeleton h-4 w-3/4" />
            <div className="skeleton h-3 w-full" />
            <div className="skeleton h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ProductsContent() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const occasion     = searchParams.get('occasion') || '';
  const [sort, setSort]         = useState('best_value');
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [location, setLocation] = useState({ lat: null, lng: null });

  const occasionMeta = OCCASION_LABELS[occasion] || { label: 'All Flowers', emoji: '🌸' };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProducts({ occasion, sort, lat: location.lat, lng: location.lng });
      setProducts(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [occasion, sort, location]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  function handleSelectProduct(product) {
    sessionStorage.setItem('selectedProduct', JSON.stringify(product));
    sessionStorage.setItem('occasion', occasion);
    router.push('/order');
  }

  function requestLocation() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {},
    );
  }

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="sticky top-0 bg-white z-10 border-b border-gray-100">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={() => router.push('/')} className="back-btn">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="font-bold text-gray-900 text-base">
              {occasionMeta.emoji} {occasionMeta.label} Flowers
            </h1>
            <p className="text-gray-400 text-xs">{products.length} options nearby</p>
          </div>
          {!location.lat && (
            <button
              onClick={requestLocation}
              className="ml-auto text-xs text-brand-500 font-medium whitespace-nowrap"
            >
              📍 Near me
            </button>
          )}
        </div>
        <StepIndicator currentStep={2} />
      </div>

      {/* Sort tabs */}
      <div className="pt-3">
        <SortTabs active={sort} onChange={setSort} />
      </div>

      {/* Product list */}
      {loading ? (
        <ProductsSkeleton />
      ) : error ? (
        <div className="px-4 py-8 text-center">
          <p className="text-red-400 text-sm">{error}</p>
          <button onClick={fetchProducts} className="mt-3 text-brand-500 text-sm font-medium">
            Retry
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="px-4 py-12 text-center">
          <div className="text-4xl mb-3">🌿</div>
          <p className="text-gray-500 text-sm">No flowers found for this occasion.</p>
          <button onClick={() => router.push('/')} className="mt-4 text-brand-500 text-sm font-medium">
            Choose a different occasion
          </button>
        </div>
      ) : (
        <div className="px-4 grid grid-cols-1 gap-3 pb-8">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} onSelect={handleSelectProduct} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsSkeleton />}>
      <ProductsContent />
    </Suspense>
  );
}
