import { Base, BaseInfo, ValidationResult } from './types';

export const BASES: BaseInfo[] = [
  { base: 2, name: 'Binary', shortName: 'BIN', prefix: '0b', allowedCharsLabel: '0–1' },
  { base: 8, name: 'Octal', shortName: 'OCT', prefix: '0o', allowedCharsLabel: '0–7' },
  { base: 10, name: 'Decimal', shortName: 'DEC', prefix: '0d', allowedCharsLabel: '0–9' },
  { base: 16, name: 'Hexadecimal', shortName: 'HEX', prefix: '0x', allowedCharsLabel: '0–9, A–F' },
];

export const BASE_MAP: Record<Base, BaseInfo> = {
  2: BASES[0],
  8: BASES[1],
  10: BASES[2],
  16: BASES[3],
};

export const MAX_INPUT_LENGTH = 64;

const DIGITS = '0123456789ABCDEF';

export function charToDigitValue(ch: string): number {
  return DIGITS.indexOf(ch.toUpperCase());
}

export function validateNumberInput(rawInput: string, base: Base): ValidationResult {
  if (rawInput === '') {
    return {
      valid: false,
      error: 'Please enter a number to convert.',
    };
  }

  if (/\s/.test(rawInput)) {
    return {
      valid: false,
      error: 'Spaces are not allowed. Enter a continuous number without spaces.',
    };
  }

  if (rawInput.length > MAX_INPUT_LENGTH) {
    return {
      valid: false,
      error: `Input exceeds the ${MAX_INPUT_LENGTH}-character limit for instant display.`,
    };
  }

  let working = rawInput;
  let isNegative = false;

  if (working.startsWith('-')) {
    isNegative = true;
    working = working.slice(1);
  } else if (working.startsWith('+')) {
    return {
      valid: false,
      error: '+ is not needed; enter positive numbers directly or use - for negative numbers.',
    };
  }

  if (working === '' || working === '.') {
    return {
      valid: false,
      error: 'Enter at least one valid digit.',
    };
  }

  const dotCount = (working.match(/\./g) || []).length;
  if (dotCount > 1) {
    return {
      valid: false,
      error: 'A number can contain at most one decimal point.',
    };
  }

  const [rawInt = '', rawFrac = ''] = working.split('.');
  const baseName = BASE_MAP[base].name === 'Hexadecimal' ? 'Hex' : BASE_MAP[base].name;

  // Validate integer part characters
  for (const ch of rawInt) {
    const val = charToDigitValue(ch);
    if (val === -1 || val >= base) {
      return {
        valid: false,
        error: `${ch} is not valid in ${baseName}`,
      };
    }
  }

  // Validate fractional part characters
  for (const ch of rawFrac) {
    const val = charToDigitValue(ch);
    if (val === -1 || val >= base) {
      return {
        valid: false,
        error: `${ch} is not valid in ${baseName}`,
      };
    }
  }

  const upperInt = rawInt.toUpperCase();
  const upperFrac = rawFrac.toUpperCase();

  // Normalize leading zeros in integer part and trailing zeros in fraction part
  const trimmedInt = upperInt.replace(/^0+/, '') || '0';
  const trimmedFrac = upperFrac.replace(/0+$/, '');

  // If value is effectively 0, sign is non-negative
  const isZero = trimmedInt === '0' && trimmedFrac === '';
  const finalNegative = isNegative && !isZero;

  const normalized = `${finalNegative ? '-' : ''}${trimmedInt}${trimmedFrac ? `.${trimmedFrac}` : ''}`;

  return {
    valid: true,
    normalized,
    isNegative: finalNegative,
    integerDigits: trimmedInt,
    fractionDigits: trimmedFrac,
  };
}
