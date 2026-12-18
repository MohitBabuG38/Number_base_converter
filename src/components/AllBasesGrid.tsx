import React, { useState } from 'react';
import { Check, Copy, ArrowRight } from 'lucide-react';
import { BASE_MAP } from '../engine/validator';
import { AllBasesEntry, Base } from '../engine/types';

interface AllBasesGridProps {
  normalizedInput: string;
  sourceBase: Base;
  entries: AllBasesEntry[];
  onInspectBase: (targetBase: Base) => void;
}

export const AllBasesGrid: React.FC<AllBasesGridProps> = ({
  normalizedInput,
  sourceBase,
  entries,
  onInspectBase,
}) => {
  const [copiedBase, setCopiedBase] = useState<Base | null>(null);

  const handleCopy = async (base: Base, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedBase(base);
      setTimeout(() => setCopiedBase(null), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section
      aria-label="All four bases conversion matrix"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            All Four Bases at Once
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Converting <span className="font-mono font-semibold">{normalizedInput}</span> from{' '}
            {BASE_MAP[sourceBase].name} (Base {sourceBase}). Click any card to view its full steps.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {entries.map((entry) => {
          const info = BASE_MAP[entry.base];
          const isSource = entry.base === sourceBase;
          return (
            <div
              key={entry.base}
              className={`flex flex-col justify-between p-4 rounded-lg border transition-colors ${
                isSource
                  ? 'bg-slate-50 border-slate-200'
                  : 'bg-white border-slate-200 hover:border-blue-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">
                    {info.name} ({info.base})
                  </span>
                  {isSource && <span>Source</span>}
                </div>

                <div className="mt-2.5 font-mono text-xl font-bold text-slate-900 tabular-nums break-all">
                  {entry.value}
                </div>
                {entry.fractionTruncated && (
                  <p className="text-xs text-amber-700 mt-1">Rounded to 12 digits</p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(entry.base, entry.value)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 py-1 px-2 rounded hover:bg-slate-100 transition-colors whitespace-nowrap"
                >
                  {copiedBase === entry.base ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onInspectBase(entry.base)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 py-1 px-2 rounded hover:bg-blue-50 transition-colors whitespace-nowrap"
                >
                  <span>View Steps</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
