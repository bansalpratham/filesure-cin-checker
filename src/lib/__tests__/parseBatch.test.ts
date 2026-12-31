import { describe, expect, it } from 'vitest';
import { formatResultsCsv, formatResultsTsv } from '../exportCsv';
import { parseBatch } from '../parseBatch';

const TEST_YEAR = 2026;

describe('parseBatch', () => {
  it('handles empty and whitespace-only input cleanly', () => {
    const empty = parseBatch('   \n\r\n\t  ', TEST_YEAR);
    expect(empty.results).toEqual([]);
    expect(empty.summary.nonEmptyLines).toBe(0);
    expect(empty.summary.processedLines).toBe(0);
  });

  it('routes CINs, LLPINs, and common wrong IDs accurately and detects canonical duplicates', () => {
    const input = [
      'L17110MH1973PLC019786',
      'aab4567',
      'AAB-4567',
      '27AAPFU0939F1ZV',
      'ABCDE1234F',
      'F01234',
      '12345678',
      '',
      'l17110mh1973plc019786',
    ].join('\n');

    const { results, summary } = parseBatch(input, TEST_YEAR);
    expect(results.length).toBe(8);
    expect(summary.companies).toBe(2);
    expect(summary.llps).toBe(2);
    expect(summary.unknown).toBe(4);
    expect(summary.valid).toBe(4);
    expect(summary.validWithWarnings).toBe(1);
    expect(summary.invalid).toBe(4);
    expect(summary.duplicates).toBe(2);

    // Canonical LLPIN duplicate
    expect(results[1].normalizedId).toBe('AAB-4567');
    expect(results[2].isDuplicate).toBe(true);
    expect(results[2].duplicateOfRow).toBe(2);

    // Friendly hints for other IDs
    expect(results[3].errors[0]).toContain('GSTIN');
    expect(results[4].errors[0]).toContain('PAN');
    expect(results[5].errors[0]).toContain('FCRN');
    expect(results[6].errors[0]).toContain('DIN');

    // Canonical CIN duplicate
    expect(results[7].isDuplicate).toBe(true);
    expect(results[7].duplicateOfRow).toBe(1);
  });

  it('flags large batches and enforces max line cap', () => {
    const lines = Array.from({ length: 120 }, () => 'AAA-1234').join('\n');
    const capped = parseBatch(lines, TEST_YEAR, 100);
    expect(capped.summary.nonEmptyLines).toBe(120);
    expect(capped.summary.processedLines).toBe(100);
    expect(capped.summary.truncatedLines).toBe(20);
    expect(capped.summary.wasTruncated).toBe(true);
  });

  it('formats CSV and TSV cleanly and neutralizes spreadsheet formula injection', () => {
    const { results } = parseBatch('=CMD("calc")\nU01631KA2020PTC000042', TEST_YEAR);
    const csv = formatResultsCsv(results);
    expect(csv.startsWith('Row,Input,Normalized ID,Status')).toBe(true);
    expect(csv).toContain(`"'=CMD(""calc"")"`);
    expect(csv).toContain('Private Limited Company');
    expect(csv).toContain('01631');
    expect(csv).toContain('000042');

    const tsv = formatResultsTsv(results);
    expect(tsv.split('\n').length).toBe(3);
    expect(tsv).toContain(`'=CMD("calc")`);
  });

  it('handles messy copy-paste quotes, trailing commas, and CRLF line endings', () => {
    const input = '\uFEFF"U72900KA2020PTC135421",\r\n\r\n  "aab4567",  \r\n\u200B   \r\n';
    const { results, summary } = parseBatch(input, TEST_YEAR);
    expect(summary.nonEmptyLines).toBe(2);
    expect(results[0].isValid).toBe(true);
    expect(results[0].normalizedId).toBe('U72900KA2020PTC135421');
    expect(results[1].isValid).toBe(true);
    expect(results[1].normalizedId).toBe('AAB-4567');
    expect(results[1].warnings).toEqual(['Missing hyphen; normalized to AAB-4567.']);
  });
});
