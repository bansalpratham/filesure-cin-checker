import { describe, expect, it } from 'vitest';
import { validateLlpin } from '../validateLlpin';

describe('validateLlpin', () => {
  it('accepts a valid LLPIN and leaves company-only fields null', () => {
    const res = validateLlpin('AAA-1234');
    expect(res.isValid).toBe(true);
    expect(res.errors).toEqual([]);
    expect(res.warnings).toEqual([]);
    expect(res.normalizedId).toBe('AAA-1234');
    expect(res.entityKind).toBe('LLP');
    expect(res.listingStatus).toBeNull();
    expect(res.stateCode).toBeNull();
    expect(res.stateName).toBeNull();
    expect(res.incorporationYear).toBeNull();
    expect(res.companyTypeCode).toBeNull();
    expect(res.companyTypeName).toBeNull();
    expect(res.registrationNumber).toBeNull();
  });

  it('keeps missing-hyphen LLPIN valid with an amber warning and normalizes it', () => {
    const res = validateLlpin('  aab4567  ');
    expect(res.isValid).toBe(true);
    expect(res.normalizedId).toBe('AAB-4567');
    expect(res.warnings).toEqual(['Missing hyphen; normalized to AAB-4567.']);
    expect(res.errors).toEqual([]);
  });

  it('rejects sequence 0000 both with and without hyphen', () => {
    const withHyphen = validateLlpin('AAA-0000');
    expect(withHyphen.isValid).toBe(false);
    expect(withHyphen.errors[0]).toContain('0000');

    const withoutHyphen = validateLlpin('AAA0000');
    expect(withoutHyphen.isValid).toBe(false);
    expect(withoutHyphen.errors[0]).toContain('0000');
  });

  it('rejects wrong separators and malformed segments with clear reasons', () => {
    const slash = validateLlpin('AAA/1234');
    expect(slash.isValid).toBe(false);
    expect(slash.errors[0]).toContain('separator "/"');

    const space = validateLlpin('AAA 1234');
    expect(space.isValid).toBe(false);
    expect(space.errors[0]).toContain('space');

    const badParts = validateLlpin('A1A-12B4');
    expect(badParts.isValid).toBe(false);
    expect(badParts.errors.length).toBe(2);

    const short = validateLlpin('AA-123');
    expect(short.isValid).toBe(false);
    expect(short.errors[0]).toContain('8 characters');
  });
});
