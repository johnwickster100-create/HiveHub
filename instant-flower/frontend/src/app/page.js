'use client';

import { useRouter } from 'next/navigation';

const OCCASIONS = [
  {
    id: 'romantic',
    label: 'Romantic',
    emoji: '💝',
    tagline: 'Tell them you love them',
    from: '#f43f5e',
    to: '#dc2626',
  },
  {
    id: 'apology',
    label: 'Apology',
    emoji: '🙏',
    tagline: 'Say sorry beautifully',
    from: '#94a3b8',
    to: '#475569',
  },
  {
    id: 'birthday',
    label: 'Birthday',
    emoji: '🎂',
    tagline: 'Celebrate in style',
    from: '#f59e0b',
    to: '#d97706',
  },
  {
    id: 'just_because',
    label: 'Just Because',
    emoji: '💐',
    tagline: 'No reason needed',
    from: '#10b981',
    to: '#059669',
  },
];

export default function Home() {
  const router = useRouter();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <div className="bg-gradient-to-br from-brand-500 to-brand-700 px-6 pt-14 pb-10 text-white">
        <div className="text-3xl mb-2">🌸</div>
        <h1 className="text-3xl font-bold leading-tight">Instant Flower</h1>
        <p className="text-brand-100 mt-2 text-base leading-relaxed">
          Order beautiful flowers from nearby florists.<br />
          <span className="font-semibold text-white">Delivered in under 60 min.</span>
        </p>
      </div>

      {/* Occasion grid */}
      <div className="page-padding pt-6 flex-1">
        <h2 className="text-gray-500 text-xs font-semibold uppercase tracking-widest mb-4">
          What's the occasion?
        </h2>

        <div className="grid grid-cols-2 gap-3">
          {OCCASIONS.map((occ) => (
            <button
              key={occ.id}
              onClick={() => router.push(`/products?occasion=${occ.id}`)}
              className="relative overflow-hidden rounded-2xl p-5 text-left text-white active:scale-95 transition-transform shadow-md"
              style={{ background: `linear-gradient(135deg, ${occ.from}, ${occ.to})` }}
            >
              <div className="text-4xl mb-3">{occ.emoji}</div>
              <div className="font-bold text-base leading-snug">{occ.label}</div>
              <div className="text-white/70 text-xs mt-0.5 leading-snug">{occ.tagline}</div>
            </button>
          ))}
        </div>

        {/* Footer hint */}
        <p className="text-center text-gray-400 text-xs mt-8">
          No account needed · Pay securely · Fast delivery
        </p>
      </div>

      {/* Admin link — subtle */}
      <div className="text-center pb-6">
        <a href="/admin" className="text-gray-300 text-[11px]">Admin ›</a>
      </div>
    </div>
  );
}
