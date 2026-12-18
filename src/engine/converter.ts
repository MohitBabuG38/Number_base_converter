import {
  AllBasesEntry,
  Base,
  ConversionResult,
  ConversionStage,
  DivisionRow,
  DivisionStage,
  FractionMultiplyRow,
  GroupingPair,
  GroupingStage,
  MultiplicationRow,
  MultiplicationStage,
  TestCaseSpec,
  VerificationResult,
} from './types';
import { charToDigitValue, validateNumberInput } from './validator';

const DIGITS = '0123456789ABCDEF';
const MAX_FRACTION_DIGITS = 12;
const MAX_DECIMAL_PLACE_EXPANSION = 16;

function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x === 0n ? 1n : x;
}

function powBigInt(base: bigint, exp: number): bigint {
  let result = 1n;
  for (let i = 0; i < exp; i++) {
    result *= base;
  }
  return result;
}

function formatExactFractionAsDecimal(num: bigint, den: bigint, maxDigits = MAX_DECIMAL_PLACE_EXPANSION): string {
  if (num === 0n) return '0';
  const intPart = num / den;
  let rem = num % den;
  if (rem === 0n) return intPart.toString();

  let fracChars = '';
  let count = 0;
  while (rem !== 0n && count < maxDigits) {
    rem *= 10n;
    const digit = rem / den;
    fracChars += digit.toString();
    rem = rem % den;
    count++;
  }
  fracChars = fracChars.replace(/0+$/, '');
  return fracChars ? `${intPart.toString()}.${fracChars}` : intPart.toString();
}

function formatPowerNegativeDecimal(base: Base, negExpPos: number): string {
  // Computes 1 / (base ^ negExpPos) accurately as a decimal string
  const den = powBigInt(BigInt(base), negExpPos);
  return formatExactFractionAsDecimal(1n, den, MAX_DECIMAL_PLACE_EXPANSION);
}

function parseToExactRational(
  integerDigits: string,
  fractionDigits: string,
  base: Base
): { intVal: bigint; fracNum: bigint; fracDen: bigint } {
  const b = BigInt(base);
  let intVal = 0n;
  for (const ch of integerDigits) {
    intVal = intVal * b + BigInt(charToDigitValue(ch));
  }

  let fracNum = 0n;
  let fracDen = 1n;
  if (fractionDigits.length > 0) {
    fracDen = powBigInt(b, fractionDigits.length);
    for (let i = 0; i < fractionDigits.length; i++) {
      const digit = BigInt(charToDigitValue(fractionDigits[i]));
      fracNum = fracNum * b + digit;
    }
    const d = gcd(fracNum, fracDen);
    fracNum /= d;
    fracDen /= d;
  }

  return { intVal, fracNum, fracDen };
}

function buildMultiplicationStage(
  integerDigits: string,
  fractionDigits: string,
  sourceBase: Base,
  title: string,
  subtitle: string
): { stage: MultiplicationStage; intVal: bigint; fracNum: bigint; fracDen: bigint; decimalStr: string } {
  const integerRows: MultiplicationRow[] = [];
  const b = BigInt(sourceBase);
  let intVal = 0n;

  for (let i = 0; i < integerDigits.length; i++) {
    const ch = integerDigits[i];
    const digitValue = charToDigitValue(ch);
    const exponent = integerDigits.length - 1 - i;
    const placeVal = powBigInt(b, exponent);
    const termVal = BigInt(digitValue) * placeVal;
    intVal += termVal;

    integerRows.push({
      digitChar: ch,
      digitValue,
      base: sourceBase,
      exponent,
      placeValue: placeVal.toString(),
      termDecimal: termVal.toString(),
      isFraction: false,
    });
  }

  const fractionRows: MultiplicationRow[] = [];
  let fracNum = 0n;
  let fracDen = 1n;

  if (fractionDigits.length > 0) {
    fracDen = powBigInt(b, fractionDigits.length);
    for (let i = 0; i < fractionDigits.length; i++) {
      const ch = fractionDigits[i];
      const digitValue = charToDigitValue(ch);
      const pos = i + 1;
      const exponent = -pos;
      const placeDen = powBigInt(b, pos);
      const termDecimal = formatExactFractionAsDecimal(BigInt(digitValue), placeDen);
      const placeValue = formatPowerNegativeDecimal(sourceBase, pos);

      fracNum = fracNum * b + BigInt(digitValue);

      fractionRows.push({
        digitChar: ch,
        digitValue,
        base: sourceBase,
        exponent,
        placeValue,
        termDecimal,
        isFraction: true,
      });
    }
    const d = gcd(fracNum, fracDen);
    fracNum /= d;
    fracDen /= d;
  }

  const fracDecimal = fracNum > 0n ? formatExactFractionAsDecimal(fracNum, fracDen) : null;
  const fracOnlyDigits = fracDecimal && fracDecimal.includes('.') ? fracDecimal.split('.')[1] : '';
  const decimalStr = fracOnlyDigits ? `${intVal.toString()}.${fracOnlyDigits}` : intVal.toString();

  return {
    stage: {
      kind: 'multiplication',
      title,
      subtitle,
      sourceBase,
      integerRows,
      fractionRows,
      integerSum: intVal.toString(),
      fractionSum: fracDecimal,
      totalDecimal: decimalStr,
    },
    intVal,
    fracNum,
    fracDen,
    decimalStr,
  };
}

function buildDivisionStage(
  intVal: bigint,
  fracNum: bigint,
  fracDen: bigint,
  targetBase: Base,
  inputDecimal: string,
  title: string,
  subtitle: string
): { stage: DivisionStage; unsignedOutput: string; fractionTruncated: boolean } {
  const b = BigInt(targetBase);
  const divisionRows: DivisionRow[] = [];

  let integerResult = '';
  if (intVal === 0n) {
    divisionRows.push({
      stepIndex: 1,
      dividend: '0',
      divisor: targetBase,
      quotient: '0',
      remainder: 0,
      remainderChar: '0',
    });
    integerResult = '0';
  } else {
    let current = intVal;
    let stepIndex = 1;
    const remainders: string[] = [];
    while (current > 0n) {
      const quotient = current / b;
      const rem = Number(current % b);
      const remChar = DIGITS[rem];
      divisionRows.push({
        stepIndex,
        dividend: current.toString(),
        divisor: targetBase,
        quotient: quotient.toString(),
        remainder: rem,
        remainderChar: remChar,
      });
      remainders.push(remChar);
      current = quotient;
      stepIndex++;
    }
    integerResult = remainders.reverse().join('');
  }

  const fractionRows: FractionMultiplyRow[] = [];
  let fractionResult = '';
  let fractionTruncated = false;

  if (fracNum > 0n) {
    let num = fracNum;
    const den = fracDen;
    let stepIndex = 1;

    while (num > 0n && stepIndex <= MAX_FRACTION_DIGITS) {
      const beforeStr = formatExactFractionAsDecimal(num, den);
      const prodNum = num * b;
      const intDigit = Number(prodNum / den);
      const nextNum = prodNum % den;
      const prodStr = formatExactFractionAsDecimal(prodNum, den);
      const afterStr = formatExactFractionAsDecimal(nextNum, den);
      const digitChar = DIGITS[intDigit];

      fractionRows.push({
        stepIndex,
        fractionBefore: beforeStr,
        multiplier: targetBase,
        product: prodStr,
        integerPart: intDigit,
        digitChar,
        fractionAfter: afterStr,
      });

      fractionResult += digitChar;
      num = nextNum;
      stepIndex++;
    }

    if (num > 0n) {
      fractionTruncated = true;
    }
  }

  const combinedResult = fractionResult ? `${integerResult}.${fractionResult}` : integerResult;

  return {
    stage: {
      kind: 'division',
      title,
      subtitle,
      targetBase,
      inputDecimal,
      divisionRows,
      integerResult,
      fractionRows,
      fractionResult,
      fractionTruncated,
      combinedResult,
    },
    unsignedOutput: combinedResult,
    fractionTruncated,
  };
}

function buildGroupingShortcutStage(
  integerDigits: string,
  fractionDigits: string,
  sourceBase: Base,
  targetBase: Base
): GroupingStage | null {
  const isBinToOct = sourceBase === 2 && targetBase === 8;
  const isOctToBin = sourceBase === 8 && targetBase === 2;
  const isBinToHex = sourceBase === 2 && targetBase === 16;
  const isHexToBin = sourceBase === 16 && targetBase === 2;

  if (!isBinToOct && !isOctToBin && !isBinToHex && !isHexToBin) {
    return null;
  }

  const groupSize: 3 | 4 = isBinToOct || isOctToBin ? 3 : 4;

  if (isBinToOct || isBinToHex) {
    const intRem = integerDigits.length % groupSize;
    const padLeft = intRem === 0 ? 0 : groupSize - intRem;
    const paddedInt = '0'.repeat(padLeft) + integerDigits;

    const integerGroups: GroupingPair[] = [];
    for (let i = 0; i < paddedInt.length; i += groupSize) {
      const bits = paddedInt.slice(i, i + groupSize);
      const val = parseInt(bits, 2);
      integerGroups.push({
        bits,
        digitChar: DIGITS[val],
        decimalValue: val,
        isFraction: false,
        wasPadded: i === 0 && padLeft > 0,
      });
    }

    const fractionGroups: GroupingPair[] = [];
    let padRight = 0;
    if (fractionDigits.length > 0) {
      const fracRem = fractionDigits.length % groupSize;
      padRight = fracRem === 0 ? 0 : groupSize - fracRem;
      const paddedFrac = fractionDigits + '0'.repeat(padRight);
      for (let i = 0; i < paddedFrac.length; i += groupSize) {
        const bits = paddedFrac.slice(i, i + groupSize);
        const val = parseInt(bits, 2);
        fractionGroups.push({
          bits,
          digitChar: DIGITS[val],
          decimalValue: val,
          isFraction: true,
          wasPadded: i + groupSize >= paddedFrac.length && padRight > 0,
        });
      }
    }

    const intOut = integerGroups.map((g) => g.digitChar).join('').replace(/^0+/, '') || '0';
    const fracOut = fractionGroups.map((g) => g.digitChar).join('').replace(/0+$/, '');
    const combinedResult = fracOut ? `${intOut}.${fracOut}` : intOut;

    return {
      kind: 'grouping',
      title: `Shortcut Method: ${groupSize}-Bit Grouping`,
      subtitle: `Group binary digits in sets of ${groupSize} bits (${groupSize === 3 ? '2³ = 8' : '2⁴ = 16'}), moving outward from the radix point.`,
      direction: 'bin-to-group',
      groupSize,
      sourceBase,
      targetBase,
      paddedNotice:
        padLeft > 0 || padRight > 0
          ? `Added ${padLeft > 0 ? `${padLeft} leading zero${padLeft > 1 ? 's' : ''}` : ''}${
              padLeft > 0 && padRight > 0 ? ' and ' : ''
            }${padRight > 0 ? `${padRight} trailing zero${padRight > 1 ? 's' : ''}` : ''} to complete ${groupSize}-bit groups.`
          : undefined,
      integerGroups,
      fractionGroups,
      combinedResult,
    };
  } else {
    // Octal -> Binary or Hex -> Binary
    const integerGroups: GroupingPair[] = integerDigits.split('').map((ch) => {
      const val = charToDigitValue(ch);
      return {
        bits: val.toString(2).padStart(groupSize, '0'),
        digitChar: ch,
        decimalValue: val,
        isFraction: false,
      };
    });

    const fractionGroups: GroupingPair[] = fractionDigits
      ? fractionDigits.split('').map((ch) => {
          const val = charToDigitValue(ch);
          return {
            bits: val.toString(2).padStart(groupSize, '0'),
            digitChar: ch,
            decimalValue: val,
            isFraction: true,
          };
        })
      : [];

    const rawIntBits = integerGroups.map((g) => g.bits).join('');
    const intOut = rawIntBits.replace(/^0+/, '') || '0';
    const rawFracBits = fractionGroups.map((g) => g.bits).join('');
    const fracOut = rawFracBits.replace(/0+$/, '');
    const combinedResult = fracOut ? `${intOut}.${fracOut}` : intOut;

    return {
      kind: 'grouping',
      title: `Shortcut Method: Expand Each Digit to ${groupSize} Bits`,
      subtitle: `Replace each ${sourceBase === 8 ? 'Octal' : 'Hex'} digit directly with its ${groupSize}-bit Binary equivalent.`,
      direction: 'group-to-bin',
      groupSize,
      sourceBase,
      targetBase,
      integerGroups,
      fractionGroups,
      combinedResult,
    };
  }
}

function quickConvertUnsigned(
  integerDigits: string,
  fractionDigits: string,
  fromBase: Base,
  toBase: Base
): { output: string; fractionTruncated: boolean } {
  if (fromBase === toBase) {
    const intOut = integerDigits.replace(/^0+/, '') || '0';
    const fracOut = fractionDigits.replace(/0+$/, '');
    return {
      output: fracOut ? `${intOut}.${fracOut}` : intOut,
      fractionTruncated: false,
    };
  }

  const { intVal, fracNum, fracDen } = parseToExactRational(integerDigits, fractionDigits, fromBase);
  const b = BigInt(toBase);

  let intOut = '';
  if (intVal === 0n) {
    intOut = '0';
  } else {
    let cur = intVal;
    const chars: string[] = [];
    while (cur > 0n) {
      chars.push(DIGITS[Number(cur % b)]);
      cur /= b;
    }
    intOut = chars.reverse().join('');
  }

  let fracOut = '';
  let fractionTruncated = false;
  if (fracNum > 0n) {
    let num = fracNum;
    let count = 0;
    while (num > 0n && count < MAX_FRACTION_DIGITS) {
      const prod = num * b;
      const d = Number(prod / fracDen);
      fracOut += DIGITS[d];
      num = prod % fracDen;
      count++;
    }
    if (num > 0n) fractionTruncated = true;
    fracOut = fracOut.replace(/0+$/, '');
  }

  return {
    output: fracOut ? `${intOut}.${fracOut}` : intOut,
    fractionTruncated,
  };
}

export function verifyRoundTrip(
  normalizedInput: string,
  convertedOutput: string,
  sourceBase: Base,
  targetBase: Base,
  fractionTruncated: boolean
): VerificationResult {
  const isNeg = convertedOutput.startsWith('-');
  const unsigned = isNeg ? convertedOutput.slice(1) : convertedOutput;
  const [intPart = '0', fracPart = ''] = unsigned.split('.');

  const back = quickConvertUnsigned(intPart, fracPart, targetBase, sourceBase);
  const isZero = back.output === '0';
  const roundTripValue = `${isNeg && !isZero ? '-' : ''}${back.output}`;
  const matchesExact = roundTripValue === normalizedInput;

  if (matchesExact) {
    return {
      roundTripValue,
      matchesExact: true,
      reason: `Converting ${convertedOutput} (Base ${targetBase}) back to Base ${sourceBase} yields ${roundTripValue}, matching your input exactly.`,
    };
  }

  return {
    roundTripValue,
    matchesExact: false,
    reason: fractionTruncated
      ? `The fractional part repeats in Base ${targetBase} and was rounded to ${MAX_FRACTION_DIGITS} digits, so reverse conversion produces ${roundTripValue}.`
      : `Reverse conversion yields ${roundTripValue}.`,
  };
}

export function convertNumber(
  rawInput: string,
  sourceBase: Base,
  targetBase: TargetSelectionBase
): ConversionResult | { error: string } {
  const validation = validateNumberInput(rawInput, sourceBase);
  if (!validation.valid || !validation.normalized || validation.integerDigits === undefined) {
    return { error: validation.error || 'Invalid input.' };
  }

  const { normalized, isNegative, integerDigits, fractionDigits = '' } = validation;
  const stages: ConversionStage[] = [];
  let decimalIntermediate = '';
  let unsignedOutput = '';
  let fractionTruncated = false;

  if (sourceBase === targetBase) {
    // Show multiplication to decimal, or division if source is 10
    if (sourceBase === 10) {
      decimalIntermediate = fractionDigits ? `${integerDigits}.${fractionDigits}` : integerDigits;
      unsignedOutput = decimalIntermediate;
      const mul = buildMultiplicationStage(
        integerDigits,
        fractionDigits,
        10,
        'Base 10 Positional Breakdown',
        'Each digit is already weighted by powers of 10.'
      );
      stages.push(mul.stage);
    } else {
      const mul = buildMultiplicationStage(
        integerDigits,
        fractionDigits,
        sourceBase,
        'Step 1: Verify Value in Decimal (Base 10)',
        `Expand Base ${sourceBase} digits using powers of ${sourceBase}.`
      );
      stages.push(mul.stage);
      decimalIntermediate = mul.decimalStr;
      unsignedOutput = fractionDigits ? `${integerDigits}.${fractionDigits}` : integerDigits;
    }
  } else if (sourceBase === 10) {
    // Decimal -> Any other base: Division method
    const { intVal, fracNum, fracDen } = parseToExactRational(integerDigits, fractionDigits, 10);
    decimalIntermediate = fractionDigits ? `${integerDigits}.${fractionDigits}` : integerDigits;
    const div = buildDivisionStage(
      intVal,
      fracNum,
      fracDen,
      targetBase,
      decimalIntermediate,
      `Decimal (Base 10) → Base ${targetBase} by Repeated Division`,
      `Divide the integer part by ${targetBase} repeatedly and read remainders from bottom to top.`
    );
    stages.push(div.stage);
    unsignedOutput = div.unsignedOutput;
    fractionTruncated = div.fractionTruncated;
  } else if (targetBase === 10) {
    // Any base -> Decimal: Multiplication method
    const mul = buildMultiplicationStage(
      integerDigits,
      fractionDigits,
      sourceBase,
      `Base ${sourceBase} → Decimal (Base 10) by Place Value`,
      `Multiply each digit by ${sourceBase} raised to its positional power and sum all terms.`
    );
    stages.push(mul.stage);
    decimalIntermediate = mul.decimalStr;
    unsignedOutput = mul.decimalStr;
  } else {
    // Non-decimal -> Non-decimal: Via Decimal (2 stages)
    const mul = buildMultiplicationStage(
      integerDigits,
      fractionDigits,
      sourceBase,
      `Stage 1: Base ${sourceBase} → Decimal (Base 10)`,
      `First convert Base ${sourceBase} to Decimal by multiplying each digit by powers of ${sourceBase}.`
    );
    stages.push(mul.stage);
    decimalIntermediate = mul.decimalStr;

    const div = buildDivisionStage(
      mul.intVal,
      mul.fracNum,
      mul.fracDen,
      targetBase,
      mul.decimalStr,
      `Stage 2: Decimal (Base 10) → Base ${targetBase}`,
      `Now divide the Decimal intermediate (${mul.decimalStr}) repeatedly by ${targetBase}.`
    );
    stages.push(div.stage);
    unsignedOutput = div.unsignedOutput;
    fractionTruncated = div.fractionTruncated;
  }

  // Strip trailing fractional zeros from non-zero fractional output if any
  if (unsignedOutput.includes('.')) {
    const [iP, fP] = unsignedOutput.split('.');
    const cleanFrac = fP.replace(/0+$/, '');
    unsignedOutput = cleanFrac ? `${iP}.${cleanFrac}` : iP;
  }

  const outputIsZero = unsignedOutput === '0';
  const finalOutput = `${isNegative && !outputIsZero ? '-' : ''}${unsignedOutput}`;
  const finalDecimal = `${isNegative && decimalIntermediate !== '0' ? '-' : ''}${decimalIntermediate}`;

  const shortcutStage = buildGroupingShortcutStage(integerDigits, fractionDigits, sourceBase, targetBase);
  const shortcutStages = shortcutStage ? [shortcutStage] : null;

  const verification = verifyRoundTrip(normalized, finalOutput, sourceBase, targetBase, fractionTruncated);

  return {
    inputNormalized: normalized,
    isNegative: Boolean(isNegative && !outputIsZero),
    sourceBase,
    targetBase,
    output: finalOutput,
    decimalIntermediate: finalDecimal,
    fractionTruncated,
    stages,
    shortcutStages,
    verification,
  };
}

export type TargetSelectionBase = Base;

export function convertToAllBases(rawInput: string, sourceBase: Base): AllBasesEntry[] | null {
  const validation = validateNumberInput(rawInput, sourceBase);
  if (!validation.valid || validation.integerDigits === undefined) {
    return null;
  }
  const { isNegative, integerDigits, fractionDigits = '' } = validation;
  const bases: Base[] = [2, 8, 10, 16];

  return bases.map((b) => {
    const res = quickConvertUnsigned(integerDigits, fractionDigits, sourceBase, b);
    const isZero = res.output === '0';
    return {
      base: b,
      value: `${isNegative && !isZero ? '-' : ''}${res.output}`,
      fractionTruncated: res.fractionTruncated,
    };
  });
}

export const EXAMPLE_CASES = [
  { label: '25 (Dec → Bin)', input: '25', sourceBase: 10 as Base, target: 2 as Base, note: 'Classic repeated division' },
  { label: '1010 (Bin → Dec)', input: '1010', sourceBase: 2 as Base, target: 10 as Base, note: 'Powers of 2 expansion' },
  { label: 'FF (Hex → Dec)', input: 'FF', sourceBase: 16 as Base, target: 10 as Base, note: 'Hex letter mapping' },
  { label: '255 (Dec → Oct)', input: '255', sourceBase: 10 as Base, target: 8 as Base, note: 'Base 8 division' },
  { label: '2F (Hex → Bin)', input: '2F', sourceBase: 16 as Base, target: 2 as Base, note: '4-bit grouping shortcut' },
  { label: '10.625 (Dec → Bin)', input: '10.625', sourceBase: 10 as Base, target: 2 as Base, note: 'Fractional conversion' },
  { label: '-42 (Dec → Hex)', input: '-42', sourceBase: 10 as Base, target: 16 as Base, note: 'Negative sign preserved' },
];

export const TEST_CASES: TestCaseSpec[] = [
  { id: 'tc-1', input: '25', sourceBase: 10, targetBase: 2, expected: '11001' },
  { id: 'tc-2', input: '1010', sourceBase: 2, targetBase: 10, expected: '10' },
  { id: 'tc-3', input: 'FF', sourceBase: 16, targetBase: 10, expected: '255' },
  { id: 'tc-4', input: '255', sourceBase: 10, targetBase: 8, expected: '377' },
  { id: 'tc-5', input: '2F', sourceBase: 16, targetBase: 2, expected: '101111' },
  { id: 'tc-6', input: '0', sourceBase: 10, targetBase: 2, expected: '0' },
  { id: 'tc-7', input: '9', sourceBase: 8, targetBase: 10, expected: 'Error: 9 is not valid in Octal', expectError: true },
];
