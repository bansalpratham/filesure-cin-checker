import { describe, expect, it } from 'vitest';
import { validateCin } from '../validateCin';

const TEST_YEAR = 2026;

describe('validateCin', () => {
  it('accepts a valid Listed PLC CIN and preserves fields', () => {
    const res = validateCin('L17110MH1973PLC019786', TEST_YEAR);
    expect(res.isValid).toBe(true);
    expect(res.errors).toEqual([]);
    expect(res.warnings).toEqual([]);
    expect(res.entityKind).toBe('Company');
    expect(res.listingCode).toBe('L');
    expect(res.listingStatus).toBe('Listed');
    expect(res.nicCode).toBe('17110');
    expect(res.stateCode).toBe('MH');
    expect(res.stateName).toBe('Maharashtra');
    expect(res.incorporationYear).toBe(1973);
    expect(res.companyTypeCode).toBe('PLC');
    expect(res.companyTypeName).toBe('Public Limited Company');
    expect(res.registrationNumber).toBe('019786');
  });

  it('normalizes lowercase, invisible chars, outer quotes, and trailing comma', () => {
    const res = validateCin('\uFEFF"u01631ka2020ptc000042",\u200B', TEST_YEAR);
    expect(res.isValid).toBe(true);
    expect(res.normalizedId).toBe('U01631KA2020PTC000042');
    expect(res.nicCode).toBe('01631');
    expect(res.registrationNumber).toBe('000042');
  });

  it('accepts legacy aliases and restructured split ROC state codes', () => {
    expect(validateCin('U72900OR2012PTC015432', TEST_YEAR).isValid).toBe(true);
    expect(validateCin('U72900OD2020PTC015432', TEST_YEAR).isValid).toBe(true);
    expect(validateCin('U72900TG2018PTC015432', TEST_YEAR).isValid).toBe(true);
    expect(validateCin('U72900TS2018PTC015432', TEST_YEAR).isValid).toBe(true);
    expect(validateCin('U72900UR2010PTC015432', TEST_YEAR).isValid).toBe(true);
    expect(validateCin('U72900DC2024PTC419283', TEST_YEAR).isValid).toBe(true);
    expect(validateCin('U72900MR2024PTC419283', TEST_YEAR).isValid).toBe(true);
    expect(validateCin('U72900UW2024PTC419283', TEST_YEAR).isValid).toBe(true);
    expect(validateCin('U72900TZ2024PTC419283', TEST_YEAR).isValid).toBe(true);
    expect(validateCin('U72900WR2024PTC419283', TEST_YEAR).isValid).toBe(true);
    expect(validateCin('U72900PN2024PTC419283', TEST_YEAR).isValid).toBe(true);
    expect(validateCin('U72900ME2024PTC419283', TEST_YEAR).isValid).toBe(true);
  });

  it('rejects wrong length and invalid characters clearly', () => {
    const tooShort = validateCin('U72900KA2020PTC12345', TEST_YEAR);
    expect(tooShort.isValid).toBe(false);
    expect(tooShort.errors[0]).toContain('Expected 21 characters');
    expect(tooShort.errors[0]).toContain('got 20');

    const withSpace = validateCin('U 72900KA2020PTC12345', TEST_YEAR);
    expect(withSpace.isValid).toBe(false);
    expect(withSpace.errors[0]).toContain('space');
  });

  it('collects multiple segment errors on a 21-char malformed CIN', () => {
    const res = validateCin('X12A45ZZ2099XYZ000000', TEST_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.errors.length).toBe(6);
    expect(res.errors.some((e) => e.includes('listing status'))).toBe(true);
    expect(res.errors.some((e) => e.includes('NIC industry code'))).toBe(true);
    expect(res.errors.some((e) => e.includes('Unknown state/ROC code "ZZ"'))).toBe(true);
    expect(res.errors.some((e) => e.includes('out of range'))).toBe(true);
    expect(res.errors.some((e) => e.includes('Unknown company type code "XYZ"'))).toBe(true);
    expect(res.errors.some((e) => e.includes('cannot be 000000'))).toBe(true);
  });

  it('enforces year bounds accurately', () => {
    expect(validateCin('U72900MH1850PTC000001', TEST_YEAR).isValid).toBe(true);
    expect(validateCin('U72900MH1849PTC000001', TEST_YEAR).isValid).toBe(false);
    expect(validateCin('U72900MH2026PTC000001', TEST_YEAR).isValid).toBe(true);
    expect(validateCin('U72900MH2027PTC000001', TEST_YEAR).isValid).toBe(false);
  });

  it('rejects Listed OPC and OPC incorporated before 2014 as hard errors', () => {
    const listedOpc = validateCin('L72900MH2021OPC123456', TEST_YEAR);
    expect(listedOpc.isValid).toBe(false);
    expect(listedOpc.errors).toContain('One Person Companies (OPC) cannot be Listed (L).');

    const earlyOpc = validateCin('U72900KA2013OPC091234', TEST_YEAR);
    expect(earlyOpc.isValid).toBe(false);
    expect(earlyOpc.errors[0]).toContain('2014');

    const validOpc = validateCin('U72900KA2014OPC091234', TEST_YEAR);
    expect(validOpc.isValid).toBe(true);
  });

  it('emits amber warnings without rejecting valid debt-listed PTC, state-shifted, pre-1947 GOI, or 00000 NIC', () => {
    const debtListedPtc = validateCin('L65990MH2016PTC284910', TEST_YEAR);
    expect(debtListedPtc.isValid).toBe(true);
    expect(debtListedPtc.warnings.length).toBe(1);
    expect(debtListedPtc.warnings[0]).toContain('debt securities');

    const shiftedTs = validateCin('U72200TS2008PTC058321', TEST_YEAR);
    expect(shiftedTs.isValid).toBe(true);
    expect(shiftedTs.warnings[0]).toContain('formed in 2014');

    const shiftedLa = validateCin('U72200LA2015PTC058321', TEST_YEAR);
    expect(shiftedLa.isValid).toBe(true);
    expect(shiftedLa.warnings[0]).toContain('formed in 2019');

    const pre1947Goi = validateCin('U72900DL1940GOI000010', TEST_YEAR);
    expect(pre1947Goi.isValid).toBe(true);
    expect(pre1947Goi.warnings[0]).toContain('1947');

    const zeroNic = validateCin('U00000MH2020PTC123456', TEST_YEAR);
    expect(zeroNic.isValid).toBe(true);
    expect(zeroNic.warnings[0]).toContain('00000');

    const debtListedFtc = validateCin('L65990MH2018FTC123456', TEST_YEAR);
    expect(debtListedFtc.isValid).toBe(true);
    expect(debtListedFtc.warnings.length).toBe(1);

    const listedNpl = validateCin('L85300GJ2018NPL102938', TEST_YEAR);
    expect(listedNpl.isValid).toBe(true);
    expect(listedNpl.warnings.length).toBe(1);

    const listedUlt = validateCin('L72900MH2018ULT123456', TEST_YEAR);
    expect(listedUlt.isValid).toBe(true);
    expect(listedUlt.warnings.length).toBe(1);

    const listedGat = validateCin('L72900MH2018GAT123456', TEST_YEAR);
    expect(listedGat.isValid).toBe(true);
    expect(listedGat.warnings.length).toBe(1);

    const pre1947Sgc = validateCin('U72900MH1945SGC000002', TEST_YEAR);
    expect(pre1947Sgc.isValid).toBe(true);
    expect(pre1947Sgc.warnings[0]).toContain('1947');
  });

  it('reports both OPC cross-field hard errors when listed and pre-2014', () => {
    const res = validateCin('L72900MH2012OPC123456', TEST_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.errors.length).toBe(2);
    expect(res.errors.some((e) => e.includes('cannot be Listed'))).toBe(true);
    expect(res.errors.some((e) => e.includes('2014'))).toBe(true);
  });

  it('accepts all 12 official MCA company type codes', () => {
    const codes = [
      'PTC', 'PLC', 'OPC', 'NPL', 'FTC', 'GOI',
      'SGC', 'FLC', 'GAP', 'GAT', 'ULL', 'ULT',
    ];
    for (const code of codes) {
      const res = validateCin(`U72900MH2020${code}123456`, TEST_YEAR);
      expect(res.isValid).toBe(true);
      expect(res.companyTypeCode).toBe(code);
    }
  });
});
