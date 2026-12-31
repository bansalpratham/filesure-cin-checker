import {
  DIGITS_ONLY_REGEX,
  LETTERS_ONLY_REGEX,
  LLPIN_LENGTH,
  LLPIN_NO_HYPHEN_REGEX,
  LLPIN_STRICT_REGEX,
} from './constants';
import type { ValidationResult } from './types';
import { normalizeIdentifier } from './validateCin';

/**
 * Validates an Indian MCA Limited Liability Partnership Identification Number (LLPIN).
 * - Standard format: AAA-0001 (3 uppercase letters + hyphen + 4 digits, sequence != 0000).
 * - Missing-hyphen format (AAA1234): kept valid and normalized to AAA-1234 with an amber warning.
 * - Other separators (spaces, slashes, underscores) are rejected explicitly.
 */
export function validateLlpin(rawInput: string, rowIndex = 1): ValidationResult {
  const normalizedRaw = normalizeIdentifier(rawInput);
  let normalizedId = normalizedRaw;
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!normalizedRaw) {
    errors.push('Empty value.');
  } else if (LLPIN_NO_HYPHEN_REGEX.test(normalizedRaw)) {
    normalizedId = `${normalizedRaw.slice(0, 3)}-${normalizedRaw.slice(3)}`;
    warnings.push(`Missing hyphen; normalized to ${normalizedId}.`);
  } else if (!LLPIN_STRICT_REGEX.test(normalizedRaw)) {
    if (normalizedRaw.length !== LLPIN_LENGTH) {
      errors.push(
        `Expected LLPIN format AAA-1234 (8 characters), got ${normalizedRaw.length} character(s).`
      );
    } else {
      const prefix = normalizedRaw.slice(0, 3);
      const separator = normalizedRaw.slice(3, 4);
      const suffix = normalizedRaw.slice(4, 8);

      if (!LETTERS_ONLY_REGEX.test(prefix)) {
        errors.push(
          `Invalid LLPIN prefix "${prefix}" (expected 3 uppercase letters A–Z).`
        );
      }
      if (separator !== '-') {
        const sepLabel = separator === ' ' ? 'space' : `"${separator}"`;
        errors.push(
          `Invalid LLPIN separator ${sepLabel} at position 4 (expected a hyphen "-").`
        );
      }
      if (!DIGITS_ONLY_REGEX.test(suffix)) {
        errors.push(
          `Invalid LLPIN sequence "${suffix}" (expected 4 digits 0–9).`
        );
      }
    }
  }

  // Sequence check applies to both strict and normalized-hyphen forms.
  if (errors.length === 0 && normalizedId.endsWith('-0000')) {
    errors.push(
      'LLPIN sequence number cannot be 0000 (MCA serial numbers start at 0001).'
    );
  }

  return {
    rowIndex,
    rawInput,
    normalizedId,
    isValid: errors.length === 0,
    entityKind: 'LLP',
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
