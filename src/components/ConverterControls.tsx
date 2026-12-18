import React from 'react';
import { AlertCircle, ArrowLeftRight, Eraser } from 'lucide-react';
import { BASES, BASE_MAP, MAX_INPUT_LENGTH } from '../engine/validator';
import { EXAMPLE_CASES } from '../engine/converter';
import { Base, ExampleCase, TargetSelection } from '../engine/types';

interface ConverterControlsProps {
  rawInput: string;
  sourceBase: Base;
  target: TargetSelection;
  error: string | null;
  onInputChange: (value: string) => void;
  onSourceBaseChange: (base: Base) => void;
  onTargetChange: (target: TargetSelection) => void;
  onSwapBases: () => void;
  onClear: () => void;
  onSelectExample: (ex: ExampleCase) => void;
}

export const ConverterControls: React.FC<ConverterControlsProps> = ({
  rawInput,
  sourceBase,
  target,
  error,
  onInputChange,
  onSourceBaseChange,
  onTargetChange,
  onSwapBases,
  onClear,
  onSelectExample,
}) => {
  const sourceInfo = BASE_MAP[sourceBase];
  const canSwap = target !== 'all' && target !== sourceBase;

  return (
    <section
      aria-label="Number input and base selection"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-col gap-6">
        {/* Input field */}
        <div>
          <div className="flex items-baseline justify-between gap-4 mb-2">
            <label htmlFor="number-input" className="text-sm font-semibold text-slate-900">
              Number to Convert
            </label>
            <span className="text-xs text-slate-500 tabular-nums">
              {sourceInfo.name} digits: {sourceInfo.allowedCharsLabel} · optional − and . · max {MAX_INPUT_LENGTH} chars
            </span>
          </div>

          <div className="relative flex items-center">
            <input
              id="number-input"
              type="text"
              value={rawInput}
              onChange={(e) => onInputChange(e.target.value)}
              placeholder={
                sourceBase === 16
                  ? 'e.g. 2F or -FF.8'
                  : sourceBase === 2
                  ? 'e.g. 1010 or 101.101'
                  : sourceBase === 8
                  ? 'e.g. 377 or 17.4'
                  : 'e.g. 25 or 10.625'
              }
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="characters"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'input-error-message' : undefined}
              className={`w-full font-mono text-2xl sm:text-3xl font-semibold tabular-nums tracking-tight px-4 py-3.5 pr-12 rounded-lg border transition-colors focus:outline-none focus-visible:ring-2 ${
                error
                  ? 'border-red-400 bg-red-50/40 text-red-900 focus-visible:ring-red-500'
                  : 'border-slate-300 bg-slate-50/60 text-slate-900 focus:bg-white focus:border-blue-600 focus-visible:ring-blue-600'
              }`}
            />
            {rawInput.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                title="Clear input"
                aria-label="Clear input"
                className="absolute right-3 p-2 text-slate-400 hover:text-slate-700 rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <Eraser className="w-4 h-4" />
              </button>
            )}
          </div>

          {error && (
            <div
              id="input-error-message"
              role="alert"
              className="mt-2.5 flex items-center gap-2 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>Error: {error}</span>
            </div>
          )}
        </div>

        {/* Base Selectors Row */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-4 items-end">
          {/* Source Base */}
          <div>
            <span className="block text-sm font-semibold text-slate-900 mb-2">
              From Base
            </span>
            <div
              role="radiogroup"
              aria-label="Source base"
              className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200"
            >
              {BASES.map((b) => {
                const active = sourceBase === b.base;
                return (
                  <button
                    key={b.base}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onSourceBaseChange(b.base)}
                    className={`min-h-[42px] px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-all whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      active
                        ? 'bg-white text-blue-700 font-semibold shadow-sm border border-slate-200/80'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                    }`}
                  >
                    {b.name === 'Hexadecimal' ? 'Hex' : b.name} ({b.base})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center lg:pb-1">
            <button
              type="button"
              onClick={onSwapBases}
              disabled={!canSwap}
              title={
                target === 'all'
                  ? 'Select a single target base to swap'
                  : sourceBase === target
                  ? 'Source and target bases are identical'
                  : 'Swap source and target bases'
              }
              className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                canSwap
                  ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 cursor-pointer'
                  : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span className="lg:hidden">Swap Bases</span>
            </button>
          </div>

          {/* Target Base */}
          <div>
            <span className="block text-sm font-semibold text-slate-900 mb-2">
              To Base
            </span>
            <div
              role="radiogroup"
              aria-label="Target base"
              className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200"
            >
              {BASES.map((b) => {
                const active = target === b.base;
                return (
                  <button
                    key={b.base}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onTargetChange(b.base)}
                    className={`min-h-[42px] px-2.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-all whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      active
                        ? 'bg-blue-600 text-white font-semibold shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                    }`}
                  >
                    {b.shortName} ({b.base})
                  </button>
                );
              })}
              <button
                type="button"
                role="radio"
                aria-checked={target === 'all'}
                onClick={() => onTargetChange('all')}
                className={`min-h-[42px] px-2.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-all whitespace-nowrap shrink-0 col-span-2 sm:col-span-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  target === 'all'
                    ? 'bg-blue-600 text-white font-semibold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                All 4
              </button>
            </div>
          </div>
        </div>

        {/* Example Inputs */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">Try an example:</span>
          {EXAMPLE_CASES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => onSelectExample(ex)}
              title={ex.note}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded-md border border-slate-200/80 hover:border-blue-200 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {ex.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
