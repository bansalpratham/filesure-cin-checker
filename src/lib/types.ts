export type EntityKind = 'Company' | 'LLP' | 'Unknown';

export type ListingCode = 'L' | 'U';

export type ListingStatus = 'Listed' | 'Unlisted';

export type FilterKey =
  | 'all'
  | 'valid'
  | 'warnings'
  | 'invalid'
  | 'company'
  | 'llp'
  | 'duplicate';

export interface StateCodeInfo {
  name: string;
  formedYear?: number;
  note?: string;
}

export interface CompanyTypeInfo {
  name: string;
  equityListable: boolean;
  minExpectedYear: number;
  listedWarning?: string;
  preYearWarning?: string;
}

export interface ValidationResult {
  rowIndex: number;
  rawInput: string;
  normalizedId: string;
  isValid: boolean;
  entityKind: EntityKind;
  listingCode: ListingCode | null;
  listingStatus: ListingStatus | null;
  nicCode: string | null;
  stateCode: string | null;
  stateName: string | null;
  incorporationYear: number | null;
  companyTypeCode: string | null;
  companyTypeName: string | null;
  registrationNumber: string | null;
  errors: string[];
  warnings: string[];
  isDuplicate: boolean;
  duplicateOfRow: number | null;
}

export interface BatchSummary {
  totalInputLines: number;
  nonEmptyLines: number;
  processedLines: number;
  truncatedLines: number;
  valid: number;
  validWithWarnings: number;
  invalid: number;
  companies: number;
  llps: number;
  unknown: number;
  duplicates: number;
  isLargeBatch: boolean;
  wasTruncated: boolean;
}

export interface BatchParseResult {
  results: ValidationResult[];
  summary: BatchSummary;
}
