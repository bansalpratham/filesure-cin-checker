import {
  CIN_LENGTH,
  COMPANY_TYPE_CODES,
  DIGITS_ONLY_REGEX,
  INVISIBLE_CHARS_REGEX,
  LETTERS_ONLY_REGEX,
  LISTING_STATUS_CODES,
  MIN_INCORPORATION_YEAR,
  ONLY_ALPHANUMERIC_REGEX,
  OPC_MIN_YEAR,
  STATE_CODES,
} from './constants';
import type { ListingCode, ValidationResult } from './types';

/**
 * Normalizes a single pasted line for validation while preserving internal
 * typos (like stray spaces or wrong separators) so errors remain transparent.
 */
export function normalizeIdentifier(rawInput: string): string {
  let cleaned = rawInput.replace(INVISIBLE_CHARS_REGEX, '').trim();

  // Strip a trailing comma commonly left when copying from CSV / spreadsheets.
  if (cleaned.endsWith(',')) {
    cleaned = cleaned.slice(0, -1).trim();
  }

  // Strip matching outer quotes from CSV cells.
  if (
    cleaned.length >= 2 &&
    ((cleaned.startsWith('"') && cleaned.endsWith('"')) ||
      (cleaned.startsWith("'") && cleaned.endsWith("'")))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  return cleaned.toUpperCase();
}

function describeInvalidChars(value: string): string {
  const uniqueBad = Array.from(new Set(value.match(/[^A-Z0-9]/g) ?? []));
  return uniqueBad
    .map((ch) => (ch === ' ' ? 'space' : ch === '\t' ? 'tab' : `"${ch}"`))
    .join(', ');
}

/**
 * Validates a 21-character Indian MCA Corporate Identification Number (CIN)
 * and decodes all structured fields, collecting every failing rule and amber warning.
 */
export function validateCin(
  rawInput: string,
  currentYear: number = new Date().getFullYear(),
  rowIndex = 1
): ValidationResult {
  const normalizedId = normalizeIdentifier(rawInput);
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!normalizedId) {
    return {
      rowIndex,
      rawInput,
      normalizedId,
      isValid: false,
      entityKind: 'Unknown',
      listingCode: null,
      listingStatus: null,
      nicCode: null,
      stateCode: null,
      stateName: null,
      incorporationYear: null,
      companyTypeCode: null,
      companyTypeName: null,
      registrationNumber: null,
      errors: ['Empty value.'],
      warnings,
      isDuplicate: false,
      duplicateOfRow: null,
    };
  }

  const hasInvalidChars = !ONLY_ALPHANUMERIC_REGEX.test(normalizedId);
  if (hasInvalidChars) {
    errors.push(
      `Contains invalid character(s): ${describeInvalidChars(normalizedId)} (only A–Z and 0–9 allowed in a CIN).`
    );
  }

  if (normalizedId.length !== CIN_LENGTH) {
    errors.push(
      `Expected ${CIN_LENGTH} characters for a CIN, got ${normalizedId.length}.`
    );
    return {
      rowIndex,
      rawInput,
      normalizedId,
      isValid: false,
      entityKind: 'Company',
      listingCode: null,
      listingStatus: null,
      nicCode: null,
      stateCode: null,
      stateName: null,
      incorporationYear: null,
      companyTypeCode: null,
      companyTypeName: null,
      registrationNumber: null,
      errors,
      warnings,
      isDuplicate: false,
      duplicateOfRow: null,
    };
  }

  // Extract segments (1 + 5 + 2 + 4 + 3 + 6 = 21).
  const listingRaw = normalizedId.slice(0, 1);
  const nicRaw = normalizedId.slice(1, 6);
  const stateRaw = normalizedId.slice(6, 8);
  const yearRaw = normalizedId.slice(8, 12);
  const typeRaw = normalizedId.slice(12, 15);
  const regRaw = normalizedId.slice(15, 21);

  // 1. Listing status (pos 1)
  let listingCode: ListingCode | null = null;
  let listingStatus = null;
  if (listingRaw === 'L' || listingRaw === 'U') {
    listingCode = listingRaw;
    listingStatus = LISTING_STATUS_CODES[listingRaw];
  } else {
    errors.push(
      `Invalid listing status "${listingRaw}" at position 1 (expected L for Listed or U for Unlisted).`
    );
  }

  // 2. NIC industry code (pos 2–6)
  let nicCode: string | null = null;
  if (DIGITS_ONLY_REGEX.test(nicRaw)) {
    nicCode = nicRaw;
    if (nicRaw === '00000') {
      warnings.push(
        'NIC industry code 00000 is unusual; verify against MCA master data.'
      );
    }
  } else {
    errors.push(
      `Invalid NIC industry code "${nicRaw}" at positions 2–6 (expected 5 digits).`
    );
  }

  // 3. State / ROC code (pos 7–8)
  let stateCode: string | null = null;
  let stateName: string | null = null;
  const stateInfo = STATE_CODES[stateRaw];
  if (!LETTERS_ONLY_REGEX.test(stateRaw)) {
    errors.push(
      `Invalid state/ROC code "${stateRaw}" at positions 7–8 (expected 2 letters).`
    );
  } else if (!stateInfo) {
    errors.push(`Unknown state/ROC code "${stateRaw}" at positions 7–8.`);
  } else {
    stateCode = stateRaw;
    stateName = stateInfo.name;
  }

  // 4. Incorporation year (pos 9–12)
  let incorporationYear: number | null = null;
  if (!DIGITS_ONLY_REGEX.test(yearRaw)) {
    errors.push(
      `Invalid incorporation year "${yearRaw}" at positions 9–12 (expected 4 digits).`
    );
  } else {
    const parsedYear = Number.parseInt(yearRaw, 10);
    if (parsedYear < MIN_INCORPORATION_YEAR || parsedYear > currentYear) {
      errors.push(
        `Incorporation year ${yearRaw} is out of range (must be between ${MIN_INCORPORATION_YEAR} and ${currentYear}).`
      );
    } else {
      incorporationYear = parsedYear;
    }
  }

  // 5. Company type code (pos 13–15)
  let companyTypeCode: string | null = null;
  let companyTypeName: string | null = null;
  const typeInfo = COMPANY_TYPE_CODES[typeRaw];
  if (!LETTERS_ONLY_REGEX.test(typeRaw)) {
    errors.push(
      `Invalid company type code "${typeRaw}" at positions 13–15 (expected 3 letters).`
    );
  } else if (!typeInfo) {
    errors.push(`Unknown company type code "${typeRaw}" at positions 13–15.`);
  } else {
    companyTypeCode = typeRaw;
    companyTypeName = typeInfo.name;
  }

  // 6. Registration number (pos 16–21)
  let registrationNumber: string | null = null;
  if (!DIGITS_ONLY_REGEX.test(regRaw)) {
    errors.push(
      `Invalid registration number "${regRaw}" at positions 16–21 (expected 6 digits).`
    );
  } else if (regRaw === '000000') {
    errors.push(
      'Registration number cannot be 000000 (MCA serial numbers start at 000001).'
    );
  } else {
    registrationNumber = regRaw;
  }

  // 7. Cross-field rules (Hard Errors vs Amber Warnings)
  if (companyTypeCode === 'OPC') {
    if (listingCode === 'L') {
      errors.push('One Person Companies (OPC) cannot be Listed (L).');
    }
    if (incorporationYear !== null && incorporationYear < OPC_MIN_YEAR) {
      errors.push(
        `OPC cannot have incorporation year ${incorporationYear} (OPCs were introduced under the Companies Act, 2013 effective ${OPC_MIN_YEAR}).`
      );
    }
  }

  if (typeInfo && listingCode === 'L' && typeInfo.listedWarning) {
    warnings.push(typeInfo.listedWarning);
  }

  if (
    typeInfo &&
    typeInfo.preYearWarning &&
    incorporationYear !== null &&
    incorporationYear < typeInfo.minExpectedYear
  ) {
    warnings.push(typeInfo.preYearWarning);
  }

  if (
    stateInfo?.formedYear &&
    incorporationYear !== null &&
    incorporationYear < stateInfo.formedYear
  ) {
    warnings.push(
      `${stateName} (${stateCode}) was formed in ${stateInfo.formedYear}, after incorporation year ${incorporationYear}. Valid if the company later shifted its registered office.`
    );
  }

  return {
    rowIndex,
    rawInput,
    normalizedId,
    isValid: errors.length === 0,
    entityKind: 'Company',
    listingCode,
    listingStatus,
    nicCode,
    stateCode,
    stateName,
    incorporationYear,
    companyTypeCode,
    companyTypeName,
    registrationNumber,
    errors,
    warnings,
    isDuplicate: false,
    duplicateOfRow: null,
  };
}
