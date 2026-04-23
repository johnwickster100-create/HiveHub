'use client';

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`w-3 h-3 ${star <= Math.round(rating) ? 'text-amber-400' : 'text-gray-200'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      <span className="text-xs text-gray-500 ml-1">{rating.toFixed(1)}</span>
    </div>
  );
}

function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

export default function ProductCard({ product, onSelect }) {
  return (
    <div
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden active:scale-[0.98] transition-transform cursor-pointer"
      onClick={() => onSelect(product)}
    >
      {/* Image area — gradient with large emoji */}
      <div
        className="h-36 flex items-center justify-center relative"
        style={{ backgroundColor: product.color + '22' }}
      >
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background: `radial-gradient(circle at 60% 40%, ${product.color}88, transparent 70%)`,
          }}
        />
        <span className="text-6xl select-none z-10">{product.emoji}</span>
        {product.popularity_score >= 90 && (
          <span className="absolute top-2 right-2 bg-white text-brand-600 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
            🔥 Popular
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-gray-900 text-sm leading-snug">{product.title}</h3>
          <span className="text-brand-600 font-bold text-sm whitespace-nowrap">
            {formatPrice(product.total_price)}
          </span>
        </div>

        <p className="text-gray-400 text-xs mb-2 leading-relaxed line-clamp-2">{product.description}</p>

        <div className="flex items-center justify-between">
          <div>
            <StarRating rating={product.florist_rating} />
            <p className="text-[11px] text-gray-400 mt-0.5">{product.florist_name}</p>
          </div>

          <div className="flex items-center gap-1 text-gray-500 text-xs">
            <svg className="w-3.5 h-3.5 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{product.delivery_time_min} min</span>
          </div>
        </div>

        <div className="mt-3 text-[11px] text-gray-400">
          Incl. {formatPrice(product.delivery_fee)} delivery
        </div>
      </div>
    </div>
  );
}
