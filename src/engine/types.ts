export type Base = 2 | 8 | 10 | 16;

export type TargetSelection = Base | 'all';

export interface BaseInfo {
  base: Base;
  name: string;
  shortName: string;
  prefix: string;
  allowedCharsLabel: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  normalized?: string;
  isNegative?: boolean;
  integerDigits?: string;
  fractionDigits?: string;
}

export interface MultiplicationRow {
  digitChar: string;
  digitValue: number;
  base: Base;
  exponent: number;
  placeValue: string;
  termDecimal: string;
  isFraction: boolean;
}

export interface MultiplicationStage {
  kind: 'multiplication';
  title: string;
  subtitle: string;
  sourceBase: Base;
  integerRows: MultiplicationRow[];
  fractionRows: MultiplicationRow[];
  integerSum: string;
  fractionSum: string | null;
  totalDecimal: string;
}

export interface DivisionRow {
  stepIndex: number;
  dividend: string;
  divisor: number;
  quotient: string;
  remainder: number;
  remainderChar: string;
}

export interface FractionMultiplyRow {
  stepIndex: number;
  fractionBefore: string;
  multiplier: number;
  product: string;
  integerPart: number;
  digitChar: string;
  fractionAfter: string;
}

export interface DivisionStage {
  kind: 'division';
  title: string;
  subtitle: string;
  targetBase: Base;
  inputDecimal: string;
  divisionRows: DivisionRow[];
  integerResult: string;
  fractionRows: FractionMultiplyRow[];
  fractionResult: string;
  fractionTruncated: boolean;
  combinedResult: string;
}

export interface GroupingPair {
  bits: string;
  digitChar: string;
  decimalValue: number;
  isFraction: boolean;
  wasPadded?: boolean;
}

export interface GroupingStage {
  kind: 'grouping';
  title: string;
  subtitle: string;
  direction: 'bin-to-group' | 'group-to-bin';
  groupSize: 3 | 4;
  sourceBase: Base;
  targetBase: Base;
  paddedNotice?: string;
  integerGroups: GroupingPair[];
  fractionGroups: GroupingPair[];
  combinedResult: string;
}

export type ConversionStage = MultiplicationStage | DivisionStage | GroupingStage;

export interface VerificationResult {
  roundTripValue: string;
  matchesExact: boolean;
  reason: string;
}

export interface ConversionResult {
  inputNormalized: string;
  isNegative: boolean;
  sourceBase: Base;
  targetBase: Base;
  output: string;
  decimalIntermediate: string;
  fractionTruncated: boolean;
  stages: ConversionStage[];
  shortcutStages: ConversionStage[] | null;
  verification: VerificationResult;
}

export interface AllBasesEntry {
  base: Base;
  value: string;
  fractionTruncated: boolean;
}

export interface HistoryItem {
  id: string;
  input: string;
  sourceBase: Base;
  target: TargetSelection;
  output: string;
  timestamp: number;
}

export interface ExampleCase {
  label: string;
  input: string;
  sourceBase: Base;
  target: TargetSelection;
  note: string;
}

export interface TestCaseSpec {
  id: string;
  input: string;
  sourceBase: Base;
  targetBase: Base;
  expected: string;
  expectError?: boolean;
}
