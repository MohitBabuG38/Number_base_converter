import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  Info,
} from 'lucide-react';
import { BASE_MAP } from '../engine/validator';
import { formatConversionAsText } from '../engine/formatter';
import {
  ConversionResult,
  DivisionStage,
  GroupingStage,
  MultiplicationStage,
} from '../engine/types';

interface StepsViewerProps {
  result: ConversionResult;
}

const MultiplicationTable: React.FC<{ stage: MultiplicationStage }> = ({ stage }) => {
  const allRows = [...stage.integerRows, ...stage.fractionRows];
  const hasHexDigits = allRows.some((r) => r.digitChar !== String(r.digitValue));

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-semibold text-slate-900">{stage.title}</h3>
        <p className="text-sm text-slate-600 mt-0.5">{stage.subtitle}</p>
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-2.5 px-4">Digit</th>
              {hasHexDigits && <th className="py-2.5 px-4">Decimal Value</th>}
              <th className="py-2.5 px-4">Position Power</th>
              <th className="py-2.5 px-4">Place Value</th>
              <th className="py-2.5 px-4">Multiplication</th>
              <th className="py-2.5 px-4 text-right">Term Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono text-sm tabular-nums">
            {allRows.map((row, idx) => (
              <tr
                key={`${row.exponent}-${idx}`}
                className={row.isFraction ? 'bg-slate-50/40' : 'bg-white'}
              >
                <td className="py-2.5 px-4 font-semibold text-slate-900">
                  {row.digitChar}
                  {row.isFraction && (
                    <span className="ml-2 font-sans text-xs font-normal text-slate-500">
                      fraction
                    </span>
                  )}
                </td>
                {hasHexDigits && (
                  <td className="py-2.5 px-4 text-slate-700">
                    {row.digitChar !== String(row.digitValue) ? (
                      <span className="text-blue-700 font-semibold">
                        {row.digitChar} = {row.digitValue}
                      </span>
                    ) : (
                      row.digitValue
                    )}
                  </td>
                )}
                <td className="py-2.5 px-4 text-slate-700">
                  {row.base}
                  <sup>{row.exponent}</sup>
                </td>
                <td className="py-2.5 px-4 text-slate-600">{row.placeValue}</td>
                <td className="py-2.5 px-4 text-slate-800">
                  {row.digitValue} × {row.base}
                  <sup>{row.exponent}</sup>
                </td>
                <td className="py-2.5 px-4 text-right font-semibold text-slate-900">
                  {row.termDecimal}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-slate-50 border-t border-slate-200">
              <td
                colSpan={hasHexDigits ? 5 : 4}
                className="py-3 px-4 text-sm font-medium text-slate-700"
              >
                Sum of all place-value terms
                {allRows.length <= 8 && (
                  <span className="ml-2 font-mono text-xs text-slate-500">
                    ({allRows.map((r) => r.termDecimal).join(' + ')})
                  </span>
                )}
              </td>
              <td className="py-3 px-4 text-right font-mono text-base font-bold text-blue-700 tabular-nums">
                {stage.totalDecimal}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};

const DivisionTable: React.FC<{ stage: DivisionStage }> = ({ stage }) => {
  const isHex = stage.targetBase === 16;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-semibold text-slate-900">{stage.title}</h3>
        <p className="text-sm text-slate-600 mt-0.5">{stage.subtitle}</p>
      </div>

      {/* Integer Part: Repeated Division */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-800">
            Integer Part (Repeated Division by {stage.targetBase})
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700">
            <ArrowUp className="w-3.5 h-3.5" />
            Read remainders bottom to top
          </span>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Step</th>
                <th className="py-2.5 px-4">Division</th>
                <th className="py-2.5 px-4">Quotient</th>
                <th className="py-2.5 px-4">Remainder</th>
                {isHex && <th className="py-2.5 px-4">Hex Digit (10–15 → A–F)</th>}
                <th className="py-2.5 px-4 text-right">Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-sm tabular-nums">
              {stage.divisionRows.map((row, idx) => {
                const isLast = idx === stage.divisionRows.length - 1;
                const isFirst = idx === 0;
                const isHexLetter = row.remainder >= 10;
                return (
                  <tr key={row.stepIndex} className="bg-white">
                    <td className="py-2.5 px-4 text-slate-500">{row.stepIndex}</td>
                    <td className="py-2.5 px-4 text-slate-900">
                      {row.dividend} ÷ {row.divisor}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-800">
                      {row.quotient}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900">
                      {row.remainder}
                    </td>
                    {isHex && (
                      <td className="py-2.5 px-4">
                        {isHexLetter ? (
                          <span className="font-semibold text-blue-700">
                            {row.remainder} → {row.remainderChar}
                          </span>
                        ) : (
                          <span className="text-slate-600">{row.remainderChar}</span>
                        )}
                      </td>
                    )}
                    <td className="py-2.5 px-4 text-right font-sans text-xs text-slate-500">
                      {stage.divisionRows.length === 1
                        ? 'Single digit'
                        : isLast
                        ? 'Most significant (first)'
                        : isFirst
                        ? 'Least significant (last)'
                        : ''}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t border-slate-200">
                <td
                  colSpan={isHex ? 5 : 4}
                  className="py-3 px-4 text-sm font-medium text-slate-700"
                >
                  Remainders read bottom to top
                </td>
                <td className="py-3 px-4 text-right font-mono text-base font-bold text-blue-700 tabular-nums">
                  {stage.integerResult}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Fractional Part: Repeated Multiplication */}
      {stage.fractionRows.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-800">
              Fractional Part (Repeated Multiplication by {stage.targetBase})
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700">
              <ArrowDown className="w-3.5 h-3.5" />
              Read integer parts top to bottom
            </span>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-4">Step</th>
                  <th className="py-2.5 px-4">Multiply Fraction</th>
                  <th className="py-2.5 px-4">Product</th>
                  <th className="py-2.5 px-4">Integer Digit</th>
                  <th className="py-2.5 px-4 text-right">Remaining Fraction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-sm tabular-nums">
                {stage.fractionRows.map((row) => (
                  <tr key={row.stepIndex} className="bg-white">
                    <td className="py-2.5 px-4 text-slate-500">{row.stepIndex}</td>
                    <td className="py-2.5 px-4 text-slate-900">
                      {row.fractionBefore} × {row.multiplier}
                    </td>
                    <td className="py-2.5 px-4 text-slate-800">{row.product}</td>
                    <td className="py-2.5 px-4 font-semibold text-blue-700">
                      {row.integerPart >= 10
                        ? `${row.integerPart} → ${row.digitChar}`
                        : row.digitChar}
                    </td>
                    <td className="py-2.5 px-4 text-right text-slate-600">
                      {row.fractionAfter}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-50 border-t border-slate-200">
                  <td colSpan={4} className="py-3 px-4 text-sm font-medium text-slate-700">
                    Fractional digits read top to bottom
                    {stage.fractionTruncated && ' (capped at 12 digits)'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-base font-bold text-blue-700 tabular-nums">
                    .{stage.fractionResult}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

const GroupingTable: React.FC<{ stage: GroupingStage }> = ({ stage }) => {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-semibold text-slate-900">{stage.title}</h3>
        <p className="text-sm text-slate-600 mt-0.5">{stage.subtitle}</p>
        {stage.paddedNotice && (
          <p className="text-xs text-slate-500 mt-1">{stage.paddedNotice}</p>
        )}
      </div>

      <div className="border border-slate-200 rounded-lg bg-slate-50/50 p-4 sm:p-5 overflow-x-auto">
        <div className="flex flex-wrap items-center gap-3">
          {stage.integerGroups.map((g, i) => (
            <div
              key={`int-${i}`}
              className="flex flex-col items-center bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 min-w-[74px]"
            >
              <span className="font-mono text-xs text-slate-500">
                {stage.direction === 'bin-to-group' ? g.bits : g.digitChar}
              </span>
              <span className="text-slate-400 text-xs my-1">↓</span>
              <span className="font-mono text-lg font-bold text-blue-700">
                {stage.direction === 'bin-to-group' ? g.digitChar : g.bits}
              </span>
            </div>
          ))}

          {stage.fractionGroups.length > 0 && (
            <>
              <div className="font-mono text-2xl font-bold text-slate-400 px-1">.</div>
              {stage.fractionGroups.map((g, i) => (
                <div
                  key={`frac-${i}`}
                  className="flex flex-col items-center bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 min-w-[74px]"
                >
                  <span className="font-mono text-xs text-slate-500">
                    {stage.direction === 'bin-to-group' ? g.bits : g.digitChar}
                  </span>
                  <span className="text-slate-400 text-xs my-1">↓</span>
                  <span className="font-mono text-lg font-bold text-blue-700">
                    {stage.direction === 'bin-to-group' ? g.digitChar : g.bits}
                  </span>
                </div>
              ))}
            </>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">
            Combined Base {stage.targetBase} result
          </span>
          <span className="font-mono text-base font-bold text-blue-700 tabular-nums">
            {stage.combinedResult}
          </span>
        </div>
      </div>
    </div>
  );
};

export const StepsViewer: React.FC<StepsViewerProps> = ({ result }) => {
  const [copiedAnswer, setCopiedAnswer] = useState(false);
  const [copiedSteps, setCopiedSteps] = useState(false);
  const [methodTab, setMethodTab] = useState<'standard' | 'shortcut'>('standard');

  const hasShortcut = Boolean(result.shortcutStages && result.shortcutStages.length > 0);
  const activeTab = hasShortcut ? methodTab : 'standard';
  const activeStages =
    activeTab === 'shortcut' && result.shortcutStages
      ? result.shortcutStages
      : result.stages;

  const sourceInfo = BASE_MAP[result.sourceBase];
  const targetInfo = BASE_MAP[result.targetBase];

  const handleCopyAnswer = async () => {
    try {
      await navigator.clipboard.writeText(result.output);
      setCopiedAnswer(true);
      setTimeout(() => setCopiedAnswer(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleCopySteps = async () => {
    try {
      const text = formatConversionAsText(result, activeTab === 'shortcut');
      await navigator.clipboard.writeText(text);
      setCopiedSteps(true);
      setTimeout(() => setCopiedSteps(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <div className="space-y-6">
      {/* Highlighted Final Answer Card */}
      <section
        aria-label="Converted result"
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>
                {sourceInfo.name} ({result.sourceBase})
              </span>
              <span aria-hidden="true">→</span>
              <span>
                {targetInfo.name} ({result.targetBase})
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-mono text-lg sm:text-xl text-slate-500 tabular-nums break-all">
                {result.inputNormalized}
                <sub className="text-xs ml-0.5">{result.sourceBase}</sub>
              </span>
              <span className="text-slate-400 text-lg">=</span>
              <span
                data-testid="final-output"
                className="font-mono text-3xl sm:text-4xl font-bold text-blue-700 tabular-nums tracking-tight break-all"
              >
                {result.output}
                <sub className="text-sm font-semibold text-blue-500 ml-0.5">
                  {result.targetBase}
                </sub>
              </span>
            </div>

            {result.fractionTruncated && (
              <p className="text-xs text-amber-700 pt-1">
                Repeating fraction rounded to 12 fractional digits in {targetInfo.name}.
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyAnswer}
              className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg border border-slate-200 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {copiedAnswer ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Result</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Round-trip Verification Strip */}
        <div
          className={`mt-5 pt-4 border-t border-slate-100 flex items-start gap-2.5 text-sm ${
            result.verification.matchesExact ? 'text-emerald-800' : 'text-amber-800'
          }`}
        >
          {result.verification.matchesExact ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          )}
          <div>
            <span className="font-semibold">
              {result.verification.matchesExact ? 'Verified:' : 'Approximation Note:'}
            </span>{' '}
            <span className="text-slate-700">{result.verification.reason}</span>
          </div>
        </div>
      </section>

      {/* Step-by-Step Breakdown Card */}
      <section
        aria-label="Step-by-step breakdown"
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Step-by-Step Solution
            </h2>
            {result.isNegative && (
              <p className="text-sm text-slate-600 mt-1">
                Negative sign rule: convert the positive magnitude first, then attach the{' '}
                <span className="font-mono font-semibold">−</span> sign to the final answer.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {hasShortcut && (
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setMethodTab('standard')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'standard'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Via Decimal
                </button>
                <button
                  type="button"
                  onClick={() => setMethodTab('shortcut')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'shortcut'
                      ? 'bg-white text-blue-700 font-semibold shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Bit Grouping Shortcut
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleCopySteps}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 rounded-lg border border-slate-200 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {copiedSteps ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Steps Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Steps</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="space-y-8">
          {activeStages.map((stage, idx) => (
            <div
              key={`${stage.kind}-${idx}`}
              className={idx > 0 ? 'pt-8 border-t border-slate-200' : ''}
            >
              {stage.kind === 'multiplication' && <MultiplicationTable stage={stage} />}
              {stage.kind === 'division' && <DivisionTable stage={stage} />}
              {stage.kind === 'grouping' && <GroupingTable stage={stage} />}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
