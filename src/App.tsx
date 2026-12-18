import { useEffect, useMemo, useState } from 'react';
import { AllBasesGrid } from './components/AllBasesGrid';
import { ConverterControls } from './components/ConverterControls';
import { StepsViewer } from './components/StepsViewer';
import {
  HexReferenceSection,
  SessionHistorySection,
  TestCasesSection,
} from './components/SupportPanels';
import { convertNumber, convertToAllBases } from './engine/converter';
import { Base, ExampleCase, HistoryItem, TargetSelection } from './engine/types';
import { validateNumberInput } from './engine/validator';

const HISTORY_STORAGE_KEY = 'base_converter_session_history_v1';
const MAX_HISTORY_ITEMS = 12;

export default function App() {
  const [rawInput, setRawInput] = useState<string>('25');
  const [sourceBase, setSourceBase] = useState<Base>(10);
  const [target, setTarget] = useState<TargetSelection>(2);
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as HistoryItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota issues
    }
  }, [history]);

  const validation = useMemo(
    () => validateNumberInput(rawInput, sourceBase),
    [rawInput, sourceBase]
  );

  const singleResult = useMemo(() => {
    if (target === 'all') return null;
    const res = convertNumber(rawInput, sourceBase, target);
    return 'error' in res ? null : res;
  }, [rawInput, sourceBase, target]);

  const allBasesResult = useMemo(() => {
    if (target !== 'all') return null;
    return convertToAllBases(rawInput, sourceBase);
  }, [rawInput, sourceBase, target]);

  const errorMessage = validation.valid ? null : validation.error || 'Invalid input.';

  // Record valid conversions into session history (debounced slightly to avoid partial keystroke spam)
  useEffect(() => {
    if (!validation.valid || !validation.normalized) return;

    const outputText =
      target === 'all'
        ? allBasesResult
            ?.map((e) => `${e.value} (${e.base})`)
            .join(' · ') || ''
        : singleResult?.output || '';

    if (!outputText) return;

    const timer = setTimeout(() => {
      setHistory((prev) => {
        const latest = prev[0];
        if (
          latest &&
          latest.input === validation.normalized &&
          latest.sourceBase === sourceBase &&
          latest.target === target
        ) {
          return prev;
        }
        const entry: HistoryItem = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          input: validation.normalized!,
          sourceBase,
          target,
          output: outputText,
          timestamp: Date.now(),
        };
        return [entry, ...prev].slice(0, MAX_HISTORY_ITEMS);
      });
    }, 650);

    return () => clearTimeout(timer);
  }, [validation.valid, validation.normalized, sourceBase, target, singleResult?.output, allBasesResult]);

  const handleSwapBases = () => {
    if (target === 'all' || target === sourceBase) return;
    const oldSource = sourceBase;
    const oldTarget = target;
    // If we have a valid converted output, optionally keep current text or put output into input for seamless reverse check
    if (singleResult) {
      setRawInput(singleResult.output);
    }
    setSourceBase(oldTarget);
    setTarget(oldSource);
  };

  const handleSelectExample = (ex: ExampleCase) => {
    setRawInput(ex.input);
    setSourceBase(ex.sourceBase);
    setTarget(ex.target);
  };

  const handleLoadHistory = (item: HistoryItem) => {
    setRawInput(item.input);
    setSourceBase(item.sourceBase);
    setTarget(item.target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadTestCase = (input: string, from: Base, to: TargetSelection) => {
    setRawInput(input);
    setSourceBase(from);
    setTarget(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToTestCases = () => {
    const el = document.getElementById('test-cases');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#converter"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Number Base Converter
          </a>

          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#converter"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Converter
            </a>
            <a
              href="#hex-reference"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Hex Table
            </a>
            <a
              href="#history"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              History
            </a>
            <a
              href="#test-cases"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Test Cases
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleJumpToTestCases}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Run Test Cases
            </button>
          </div>
        </div>
      </header>

      <main id="converter" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Compact Editorial Hero Header */}
        <div className="max-w-3xl space-y-2">
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
            style={{ textWrap: 'balance' }}
          >
            Number Base Converter with Steps
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Convert integers, fractions, and negative numbers across Binary, Octal, Decimal, and Hexadecimal with full positional multiplication, repeated division, and bit-grouping steps.
          </p>
        </div>

        {/* Input & Base Controls */}
        <ConverterControls
          rawInput={rawInput}
          sourceBase={sourceBase}
          target={target}
          error={errorMessage}
          onInputChange={setRawInput}
          onSourceBaseChange={setSourceBase}
          onTargetChange={setTarget}
          onSwapBases={handleSwapBases}
          onClear={() => setRawInput('')}
          onSelectExample={handleSelectExample}
        />

        {/* Output & Steps Area */}
        {validation.valid && target === 'all' && allBasesResult && validation.normalized && (
          <AllBasesGrid
            normalizedInput={validation.normalized}
            sourceBase={sourceBase}
            entries={allBasesResult}
            onInspectBase={(base) => setTarget(base)}
          />
        )}

        {validation.valid && target !== 'all' && singleResult && (
          <StepsViewer result={singleResult} />
        )}

        {!validation.valid && (
          <section
            aria-label="Conversion waiting for valid input"
            className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500 text-sm"
          >
            Enter a valid number for the selected source base above to view the result and step-by-step calculation.
          </section>
        )}

        {/* Hex Reference, History & Test Cases */}
        <HexReferenceSection />

        <SessionHistorySection
          history={history}
          onRestore={handleLoadHistory}
          onClearHistory={() => setHistory([])}
        />

        <TestCasesSection onLoadTestCase={handleLoadTestCase} />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>Number Base Converter with Steps · Binary, Octal, Decimal &amp; Hexadecimal</span>
          <span>Supports integers, fractional values, negative numbers, and bit-grouping shortcuts</span>
        </div>
      </footer>
    </div>
  );
}
