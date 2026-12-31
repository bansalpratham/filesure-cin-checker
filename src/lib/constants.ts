import type { CompanyTypeInfo, ListingCode, ListingStatus, StateCodeInfo } from './types';

/** Earliest statutory company registration in India (Joint Stock Companies Act, 1850). */
export const MIN_INCORPORATION_YEAR = 1850;

/** One Person Companies were introduced under the Companies Act, 2013 (effective 1 Apr 2014). */
export const OPC_MIN_YEAR = 2014;

/** Soft UI warning threshold for large pasted batches. */
export const LARGE_BATCH_WARNING_THRESHOLD = 1000;

/** Hard cap to keep client-side parsing responsive on mobile browsers. */
export const MAX_BATCH_LINES = 5000;

export const PAGE_SIZE_OPTIONS = [25, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = 50;

export const LISTING_STATUS_CODES: Record<ListingCode, ListingStatus> = {
  L: 'Listed',
  U: 'Unlisted',
};

/**
 * Valid 2-letter MCA state and ROC jurisdiction codes (CIN positions 7–8).
 * Includes legacy aliases (OR/OD, TG/TS, UR/UT/UK, CT/CG) and split ROC offices
 * (DC, MR, ME, PN, TZ, UW, WR) so real historical and restructured CINs pass cleanly.
 */
export const STATE_CODES: Record<string, StateCodeInfo> = {
  AN: { name: 'Andaman and Nicobar Islands' },
  AP: { name: 'Andhra Pradesh' },
  AR: { name: 'Arunachal Pradesh' },
  AS: { name: 'Assam' },
  BR: { name: 'Bihar' },
  CG: { name: 'Chhattisgarh', formedYear: 2000, note: 'Alias for CT' },
  CH: { name: 'Chandigarh' },
  CT: { name: 'Chhattisgarh', formedYear: 2000 },
  DC: { name: 'Delhi (ROC Delhi-II)', note: 'Split ROC jurisdiction' },
  DD: { name: 'Daman and Diu', note: 'Merged into DNHDD' },
  DL: { name: 'Delhi' },
  DN: { name: 'Dadra and Nagar Haveli', note: 'Merged into DNHDD' },
  GA: { name: 'Goa' },
  GJ: { name: 'Gujarat' },
  HP: { name: 'Himachal Pradesh' },
  HR: { name: 'Haryana' },
  JH: { name: 'Jharkhand', formedYear: 2000 },
  JK: { name: 'Jammu and Kashmir' },
  KA: { name: 'Karnataka' },
  KL: { name: 'Kerala' },
  LA: { name: 'Ladakh', formedYear: 2019 },
  LD: { name: 'Lakshadweep' },
  ME: { name: 'Maharashtra (ROC Nagpur)', note: 'Split ROC jurisdiction' },
  MH: { name: 'Maharashtra' },
  ML: { name: 'Meghalaya' },
  MN: { name: 'Manipur' },
  MP: { name: 'Madhya Pradesh' },
  MR: { name: 'Maharashtra (ROC Mumbai-II)', note: 'Split ROC jurisdiction' },
  MZ: { name: 'Mizoram' },
  NL: { name: 'Nagaland' },
  OD: { name: 'Odisha' },
  OR: { name: 'Odisha', note: 'Legacy code for OD' },
  PB: { name: 'Punjab' },
  PN: { name: 'Maharashtra (ROC Pune)', note: 'Split ROC jurisdiction' },
  PY: { name: 'Puducherry' },
  RJ: { name: 'Rajasthan' },
  SK: { name: 'Sikkim' },
  TG: { name: 'Telangana', formedYear: 2014, note: 'Legacy code for TS' },
  TN: { name: 'Tamil Nadu' },
  TR: { name: 'Tripura' },
  TS: { name: 'Telangana', formedYear: 2014 },
  TZ: { name: 'Tamil Nadu (ROC Coimbatore)', note: 'Split ROC jurisdiction' },
  UK: { name: 'Uttarakhand', formedYear: 2000, note: 'Alias for UT' },
  UP: { name: 'Uttar Pradesh' },
  UR: { name: 'Uttarakhand', formedYear: 2000, note: 'Legacy code for UT' },
  UT: { name: 'Uttarakhand', formedYear: 2000 },
  UW: { name: 'Uttar Pradesh (ROC UP-II / Noida)', note: 'Split ROC jurisdiction' },
  WB: { name: 'West Bengal' },
  WR: { name: 'West Bengal (ROC Kolkata-II)', note: 'Split ROC jurisdiction' },
};

/**
 * Valid 3-letter MCA company type / ownership codes (CIN positions 13–15).
 */
export const COMPANY_TYPE_CODES: Record<string, CompanyTypeInfo> = {
  PTC: {
    name: 'Private Limited Company',
    equityListable: false,
    minExpectedYear: MIN_INCORPORATION_YEAR,
    listedWarning:
      'Private companies cannot list equity shares; verify if this entity has listed debt securities (NCDs/bonds) or if L is a typo.',
  },
  PLC: {
    name: 'Public Limited Company',
    equityListable: true,
    minExpectedYear: MIN_INCORPORATION_YEAR,
  },
  OPC: {
    name: 'One Person Company',
    equityListable: false,
    minExpectedYear: OPC_MIN_YEAR,
  },
  NPL: {
    name: 'Not-for-Profit / Section 8 Company',
    equityListable: false,
    minExpectedYear: MIN_INCORPORATION_YEAR,
    listedWarning:
      'Section 8 (NPL) companies rarely carry Listed status; verify if it has listed debt or Social Stock Exchange securities.',
  },
  FTC: {
    name: 'Subsidiary of a Foreign Company',
    equityListable: false,
    minExpectedYear: MIN_INCORPORATION_YEAR,
    listedWarning:
      'Foreign subsidiary (FTC) companies cannot list equity shares; verify if it has listed debt securities or if L is a typo.',
  },
  GOI: {
    name: 'Government of India Company',
    equityListable: true,
    minExpectedYear: 1947,
    preYearWarning:
      'Government of India (GOI) code with incorporation year before 1947 is unusual; verify against MCA master data.',
  },
  SGC: {
    name: 'State Government Company',
    equityListable: true,
    minExpectedYear: 1947,
    preYearWarning:
      'State Government Company (SGC) code with incorporation year before 1947 is unusual; verify against MCA master data.',
  },
  FLC: {
    name: 'Financial Leasing Company (Public)',
    equityListable: true,
    minExpectedYear: MIN_INCORPORATION_YEAR,
  },
  GAP: {
    name: 'General Association – Public',
    equityListable: true,
    minExpectedYear: MIN_INCORPORATION_YEAR,
  },
  GAT: {
    name: 'General Association – Private',
    equityListable: false,
    minExpectedYear: MIN_INCORPORATION_YEAR,
    listedWarning:
      'General Association – Private (GAT) cannot list equity shares; verify if L is a typo or debt-listed.',
  },
  ULL: {
    name: 'Public Company with Unlimited Liability',
    equityListable: true,
    minExpectedYear: MIN_INCORPORATION_YEAR,
  },
  ULT: {
    name: 'Private Company with Unlimited Liability',
    equityListable: false,
    minExpectedYear: MIN_INCORPORATION_YEAR,
    listedWarning:
      'Private unlimited company (ULT) cannot list equity shares; verify if it has listed debt securities or if L is a typo.',
  },
};

export const CIN_LENGTH = 21;
export const LLPIN_LENGTH = 8;

export const INVISIBLE_CHARS_REGEX = /[\uFEFF\u200B\u200C\u200D\u00A0]/g;
export const ONLY_ALPHANUMERIC_REGEX = /^[A-Z0-9]+$/;
export const DIGITS_ONLY_REGEX = /^\d+$/;
export const LETTERS_ONLY_REGEX = /^[A-Z]+$/;

export const LLPIN_STRICT_REGEX = /^[A-Z]{3}-\d{4}$/;
export const LLPIN_NO_HYPHEN_REGEX = /^[A-Z]{3}\d{4}$/;
export const LLPIN_CANDIDATE_REGEX = /^[A-Z]{2,4}[-/_ ]?\d{3,5}$/;

export const GSTIN_REGEX = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
export const PAN_REGEX = /^[A-Z]{5}\d{4}[A-Z]$/;
export const FCRN_REGEX = /^F\d{5}$/;
export const DIN_REGEX = /^\d{8}$/;

export const SAMPLE_BATCH = [
  'L17110MH1973PLC019786',
  'U72900KA2020PTC135421',
  'U74999DL2019OPC348120',
  'U85300GJ2018NPL102938',
  'U72900DC2024PTC419283',
  'U72900OR2012PTC015432',
  'AAA-1234',
  'aab4567',
  'L65990MH2016PTC284910',
  'U72200TS2008PTC058321',
  'U72900KA2013OPC091234',
  'L72900MH2021OPC123456',
  'U72900ZZ2020PTC123456',
  'U72900KA2020XYZ000000',
  'U72900KA2020PTC12345',
  'AAA-0000',
  '27AAPFU0939F1ZV',
  'ABCDE1234F',
  'U72900KA2020PTC135421',
].join('\n');
