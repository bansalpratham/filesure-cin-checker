import {
  DIN_REGEX,
  FCRN_REGEX,
  GSTIN_REGEX,
  LARGE_BATCH_WARNING_THRESHOLD,
  LLPIN_CANDIDATE_REGEX,
  LLPIN_NO_HYPHEN_REGEX,
  LLPIN_STRICT_REGEX,
  MAX_BATCH_LINES,
  PAN_REGEX,
} from './constants';
import type { BatchParseResult, BatchSummary, ValidationResult } from './types';
import { normalizeIdentifier, validateCin } from './validateCin';
import { validateLlpin } from './validateLlpin';

function detectOtherIdentifierError(normalizedId: string): string | null {
  if (GSTIN_REGEX.test(normalizedId)) {
    return 'Looks like a GSTIN (15 chars), not a CIN or LLPIN.';
  }
  if (PAN_REGEX.test(normalizedId)) {
    return 'Looks like a PAN (10 chars), not a CIN or LLPIN.';
  }
  if (FCRN_REGEX.test(normalizedId)) {
    return 'Looks like an FCRN (Foreign Company Registration Number), which is not supported by this checker.';
  }
  if (DIN_REGEX.test(normalizedId)) {
    return 'Looks like an 8-digit DIN, not a CIN or LLPIN.';
  }
  return null;
}

function looksLikeLlpin(normalizedId: string): boolean {
  return (
    LLPIN_STRICT_REGEX.test(normalizedId) ||
    LLPIN_NO_HYPHEN_REGEX.test(normalizedId) ||
    LLPIN_CANDIDATE_REGEX.test(normalizedId)
  );
}

/**
 * Splits a multi-line pasted batch, normalizes and routes each non-empty line to
 * the right validator, detects canonical duplicates, and computes summary counts.
 */
export function parseBatch(
  rawText: string,
  currentYear: number = new Date().getFullYear(),
  maxLines: number = MAX_BATCH_LINES
): BatchParseResult {
  const allLines = rawText.split(/\r\n|\n|\r/);
  const nonEmptyLines = allLines.filter((line) => normalizeIdentifier(line).length > 0);
  const wasTruncated = nonEmptyLines.length > maxLines;
  const linesToProcess = wasTruncated ? nonEmptyLines.slice(0, maxLines) : nonEmptyLines;

  const seenRows = new Map<string, number>();
  const results: ValidationResult[] = [];

  let valid = 0;
  let validWithWarnings = 0;
  let invalid = 0;
  let companies = 0;
  let llps = 0;
  let unknown = 0;
  let duplicates = 0;

  linesToProcess.forEach((rawLine, index) => {
    const rowIndex = index + 1;
    const normalizedPreview = normalizeIdentifier(rawLine);

    let result: ValidationResult;

    const otherIdHint = detectOtherIdentifierError(normalizedPreview);
    if (otherIdHint) {
      result = {
        rowIndex,
        rawInput: rawLine,
        normalizedId: normalizedPreview,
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
        errors: [otherIdHint],
        warnings: [],
        isDuplicate: false,
        duplicateOfRow: null,
      };
    } else if (looksLikeLlpin(normalizedPreview)) {
      result = validateLlpin(rawLine, rowIndex);
    } else {
      result = validateCin(rawLine, currentYear, rowIndex);
    }

    // Track duplicates using the canonical normalized ID (so aab4567 and AAB-4567 match).
    if (result.normalizedId) {
      const firstRow = seenRows.get(result.normalizedId);
      if (firstRow !== undefined) {
        result.isDuplicate = true;
        result.duplicateOfRow = firstRow;
        duplicates += 1;
      } else {
        seenRows.set(result.normalizedId, rowIndex);
      }
    }

    if (result.isValid) {
      valid += 1;
      if (result.warnings.length > 0) {
        validWithWarnings += 1;
      }
    } else {
      invalid += 1;
    }

    if (result.entityKind === 'Company') {
      companies += 1;
    } else if (result.entityKind === 'LLP') {
      llps += 1;
    } else {
      unknown += 1;
    }

    results.push(result);
  });

  const summary: BatchSummary = {
    totalInputLines: rawText.length === 0 ? 0 : allLines.length,
    nonEmptyLines: nonEmptyLines.length,
    processedLines: linesToProcess.length,
    truncatedLines: nonEmptyLines.length - linesToProcess.length,
    valid,
    validWithWarnings,
    invalid,
    companies,
    llps,
    unknown,
    duplicates,
    isLargeBatch: nonEmptyLines.length >= LARGE_BATCH_WARNING_THRESHOLD,
    wasTruncated,
  };

  return { results, summary };
}
