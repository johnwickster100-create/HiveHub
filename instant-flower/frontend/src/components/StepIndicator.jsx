'use client';

const STEPS = ['Occasion', 'Flowers', 'Details', 'Payment'];

export default function StepIndicator({ currentStep }) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      {STEPS.map((label, idx) => {
        const step = idx + 1;
        const done    = step < currentStep;
        const active  = step === currentStep;
        const pending = step > currentStep;

        return (
          <div key={label} className="flex items-center flex-1">
            <div className="flex flex-col items-center gap-1">
              <div
                className={[
                  'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                  done    ? 'bg-brand-500 text-white'         : '',
                  active  ? 'bg-brand-500 text-white ring-4 ring-brand-100' : '',
                  pending ? 'bg-gray-100 text-gray-400'       : '',
                ].join(' ')}
              >
                {done ? '✓' : step}
              </div>
              <span className={`text-[10px] font-medium ${active ? 'text-brand-600' : 'text-gray-400'}`}>
                {label}
              </span>
            </div>

            {idx < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-1 mb-4 rounded-full transition-colors ${
                  done ? 'bg-brand-500' : 'bg-gray-100'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
