'use client';

const TABS = [
  { id: 'best_value', label: '⭐ Best Value' },
  { id: 'fastest',    label: '⚡ Fastest'    },
  { id: 'popular',    label: '🔥 Popular'    },
];

export default function SortTabs({ active, onChange }) {
  return (
    <div className="bg-gray-100 rounded-xl p-1 flex gap-1 mx-4 mb-4">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`sort-tab ${active === tab.id ? 'sort-tab-active' : 'sort-tab-inactive'}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
