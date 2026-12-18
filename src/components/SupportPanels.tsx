import React from 'react';
import { CheckCircle2, Play, Trash2 } from 'lucide-react';
import { BASE_MAP } from '../engine/validator';
import { convertNumber, TEST_CASES } from '../engine/converter';
import { Base, HistoryItem, TargetSelection, TestCaseSpec } from '../engine/types';

const HEX_DIGITS = Array.from({ length: 16 }, (_, dec) => ({
  dec,
  hex: dec.toString(16).toUpperCase(),
  bin: dec.toString(2).padStart(4, '0'),
  oct: dec.toString(8),
}));

export const HexReferenceSection: React.FC = () => {
  return (
    <section
      id="hex-reference"
      aria-label="Hexadecimal digit reference"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4"
    >
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          Hexadecimal &amp; 4-Bit Mapping Reference
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          In Base 16, remainders 10 through 15 map to letters A through F. Each hex digit corresponds directly to 4 binary bits.
        </p>
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-16 gap-2">
        {HEX_DIGITS.map((item) => {
          const isLetter = item.dec >= 10;
          return (
            <div
              key={item.hex}
              className={`flex flex-col items-center p-2.5 rounded-lg border text-center tabular-nums ${
                isLetter
                  ? 'bg-blue-50/60 border-blue-200'
                  : 'bg-slate-50/70 border-slate-200'
              }`}
            >
              <span
                className={`font-mono text-base font-bold ${
                  isLetter ? 'text-blue-700' : 'text-slate-900'
                }`}
              >
                {item.hex}
              </span>
              <span className="font-mono text-xs text-slate-600 mt-0.5">
                {item.dec}
              </span>
              <span className="font-mono text-[11px] text-slate-500 mt-1">
                {item.bin}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
};

interface SessionHistorySectionProps {
  history: HistoryItem[];
  onRestore: (item: HistoryItem) => void;
  onClearHistory: () => void;
}

export const SessionHistorySection: React.FC<SessionHistorySectionProps> = ({
  history,
  onRestore,
  onClearHistory,
}) => {
  return (
    <section
      id="history"
      aria-label="Session conversion history"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Session History
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Recent valid conversions from this session. Select any row to reload it.
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-red-700 bg-slate-100 hover:bg-red-50 rounded-lg border border-slate-200 hover:border-red-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="py-8 text-center border border-dashed border-slate-200 rounded-lg text-sm text-slate-500">
          No conversions saved yet. Enter a number above or try an example to record history.
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Input</th>
                <th className="py-2.5 px-4">Conversion</th>
                <th className="py-2.5 px-4">Result</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {history.map((item) => {
                const fromName = BASE_MAP[item.sourceBase].shortName;
                const toName =
                  item.target === 'all' ? 'ALL' : BASE_MAP[item.target].shortName;
                return (
                  <tr key={item.id} className="bg-white hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-4 font-mono font-medium text-slate-900 tabular-nums">
                      {item.input}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">
                      {fromName} ({item.sourceBase}) →{' '}
                      {item.target === 'all' ? 'All 4 Bases' : `${toName} (${item.target})`}
                    </td>
                    <td className="py-2.5 px-4 font-mono font-semibold text-blue-700 tabular-nums">
                      {item.output}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onRestore(item)}
                        className="text-xs font-semibold text-blue-700 hover:text-blue-800 px-2.5 py-1.5 rounded hover:bg-blue-50 transition-colors whitespace-nowrap"
                      >
                        Load
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

interface TestCasesSectionProps {
  onLoadTestCase: (input: string, sourceBase: Base, target: TargetSelection) => void;
}

export const TestCasesSection: React.FC<TestCasesSectionProps> = ({ onLoadTestCase }) => {
  const evaluated = TEST_CASES.map((tc: TestCaseSpec) => {
    const res = convertNumber(tc.input, tc.sourceBase, tc.targetBase);
    let actual = '';
    let passed = false;

    if ('error' in res) {
      actual = `Error: ${res.error}`;
      passed = Boolean(tc.expectError);
    } else {
      actual = res.output;
      passed = !tc.expectError && actual === tc.expected;
    }

    return { tc, actual, passed };
  });

  const passCount = evaluated.filter((e) => e.passed).length;

  return (
    <section
      id="test-cases"
      aria-label="Built-in verification test cases"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Verification Test Cases
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Live engine check against standard specification cases and invalid-digit error handling.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 tabular-nums">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {passCount} of {evaluated.length} passing
        </span>
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-2.5 px-4">Input</th>
              <th className="py-2.5 px-4">From → To</th>
              <th className="py-2.5 px-4">Expected</th>
              <th className="py-2.5 px-4">Actual Engine Output</th>
              <th className="py-2.5 px-4">Status</th>
              <th className="py-2.5 px-4 text-right">Try</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {evaluated.map(({ tc, actual, passed }) => (
              <tr key={tc.id} className="bg-white">
                <td className="py-2.5 px-4 font-mono font-semibold text-slate-900 tabular-nums">
                  {tc.input}
                </td>
                <td className="py-2.5 px-4 text-slate-700 whitespace-nowrap">
                  {BASE_MAP[tc.sourceBase].shortName} → {BASE_MAP[tc.targetBase].shortName}
                </td>
                <td className="py-2.5 px-4 font-mono text-slate-700 tabular-nums">
                  {tc.expected}
                </td>
                <td className="py-2.5 px-4 font-mono text-slate-900 tabular-nums">
                  {actual}
                </td>
                <td className="py-2.5 px-4">
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${
                      passed ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {passed ? 'Pass' : 'Fail'}
                  </span>
                </td>
                <td className="py-2.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => onLoadTestCase(tc.input, tc.sourceBase, tc.targetBase)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 px-2.5 py-1.5 rounded hover:bg-blue-50 transition-colors whitespace-nowrap"
                  >
                    <Play className="w-3 h-3" />
                    <span>Load</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
