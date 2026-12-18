import { ConversionResult, ConversionStage, DivisionStage, GroupingStage, MultiplicationStage } from './types';

function formatMultiplicationText(stage: MultiplicationStage): string {
  const lines: string[] = [stage.title];
  if (stage.integerRows.length > 0) {
    for (const r of stage.integerRows) {
      const hexNote = r.digitChar !== String(r.digitValue) ? ` (${r.digitValue})` : '';
      lines.push(`  ${r.digitChar}${hexNote} × ${r.base}^${r.exponent} = ${r.digitValue} × ${r.placeValue} = ${r.termDecimal}`);
    }
  }
  if (stage.fractionRows.length > 0) {
    for (const r of stage.fractionRows) {
      const hexNote = r.digitChar !== String(r.digitValue) ? ` (${r.digitValue})` : '';
      lines.push(`  ${r.digitChar}${hexNote} × ${r.base}^(${r.exponent}) = ${r.digitValue} × ${r.placeValue} = ${r.termDecimal}`);
    }
  }
  lines.push(`  Sum = ${stage.totalDecimal}`);
  return lines.join('\n');
}

function formatDivisionText(stage: DivisionStage): string {
  const lines: string[] = [stage.title];
  for (const r of stage.divisionRows) {
    const hexMap = r.remainder >= 10 ? ` (→ ${r.remainderChar})` : '';
    lines.push(`  ${r.dividend} ÷ ${r.divisor} = ${r.quotient}, remainder ${r.remainder}${hexMap}`);
  }
  lines.push(`  Remainders (bottom to top) = ${stage.integerResult}`);

  if (stage.fractionRows.length > 0) {
    lines.push('  Fractional part:');
    for (const f of stage.fractionRows) {
      const hexMap = f.integerPart >= 10 ? ` (→ ${f.digitChar})` : '';
      lines.push(`  ${f.fractionBefore} × ${f.multiplier} = ${f.product} → integer ${f.integerPart}${hexMap}`);
    }
    lines.push(`  Fractional digits (top to bottom) = .${stage.fractionResult}`);
  }
  lines.push(`  Combined = ${stage.combinedResult}`);
  return lines.join('\n');
}

function formatGroupingText(stage: GroupingStage): string {
  const lines: string[] = [stage.title];
  const allGroups = [...stage.integerGroups, ...stage.fractionGroups];
  for (const g of allGroups) {
    if (stage.direction === 'bin-to-group') {
      lines.push(`  ${g.bits} → ${g.digitChar}`);
    } else {
      lines.push(`  ${g.digitChar} → ${g.bits}`);
    }
  }
  lines.push(`  Combined = ${stage.combinedResult}`);
  return lines.join('\n');
}

export function formatStageAsText(stage: ConversionStage): string {
  if (stage.kind === 'multiplication') return formatMultiplicationText(stage);
  if (stage.kind === 'division') return formatDivisionText(stage);
  return formatGroupingText(stage);
}

export function formatConversionAsText(result: ConversionResult, useShortcut = false): string {
  const stagesToUse = useShortcut && result.shortcutStages ? result.shortcutStages : result.stages;
  const header = `Convert ${result.inputNormalized} (Base ${result.sourceBase}) → ${result.output} (Base ${result.targetBase})`;
  const body = stagesToUse.map(formatStageAsText).join('\n\n');
  return `${header}\n${'='.repeat(header.length)}\n\n${body}`;
}
