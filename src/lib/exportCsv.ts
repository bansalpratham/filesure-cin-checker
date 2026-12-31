import type { ValidationResult } from './types';

const CSV_HEADERS = [
  'Row',
  'Input',
  'Normalized ID',
  'Status',
  'Entity Kind',
  'Listed / Unlisted',
  'NIC Code',
  'State Code',
  'State / ROC',
  'Incorporation Year',
  'Company Type Code',
  'Company Type',
  'Registration No.',
  'Duplicate Of Row',
  'Errors',
  'Warnings',
] as const;

const FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]/;

function sanitizeForSpreadsheet(value: string): string {
  if (FORMULA_PREFIX_REGEX.test(value)) {
    return `'${value}`;
  }
  return value;
}

function escapeCsvCell(value: string | number | null): string {
  if (value === null) {
    return '';
  }
  const safe = sanitizeForSpreadsheet(String(value));
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function escapeTsvCell(value: string | number | null): string {
  if (value === null) {
    return '';
  }
  return sanitizeForSpreadsheet(String(value)).replace(/[\t\r\n]+/g, ' ');
}

function resultToCells(result: ValidationResult): Array<string | number | null> {
  const status = !result.isValid
    ? 'Invalid'
    : result.warnings.length > 0
      ? 'Valid (Warning)'
      : 'Valid';

  return [
    result.rowIndex,
    result.rawInput,
    result.normalizedId,
    status,
    result.entityKind,
    result.listingStatus ?? 'N/A',
    result.nicCode ?? 'N/A',
    result.stateCode ?? 'N/A',
    result.stateName ?? 'N/A',
    result.incorporationYear ?? 'N/A',
    result.companyTypeCode ?? 'N/A',
    result.companyTypeName ?? 'N/A',
    result.registrationNumber ?? 'N/A',
    result.isDuplicate ? result.duplicateOfRow : '',
    result.errors.join(' | '),
    result.warnings.join(' | '),
  ];
}

/**
 * Pure CSV string formatter (no DOM, Blob, or download side effects).
 * Prepends UTF-8 BOM only at the component download layer if desired.
 */
export function formatResultsCsv(results: ValidationResult[]): string {
  const headerLine = CSV_HEADERS.map(escapeCsvCell).join(',');
  const dataLines = results.map((row) =>
    resultToCells(row).map(escapeCsvCell).join(',')
  );
  return [headerLine, ...dataLines].join('\r\n');
}

/**
 * Pure TSV string formatter for clipboard copy-paste straight into Excel/Sheets.
 */
export function formatResultsTsv(results: ValidationResult[]): string {
  const headerLine = CSV_HEADERS.map(escapeTsvCell).join('\t');
  const dataLines = results.map((row) =>
    resultToCells(row).map(escapeTsvCell).join('\t')
  );
  return [headerLine, ...dataLines].join('\n');
}
