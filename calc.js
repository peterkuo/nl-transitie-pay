'use strict';

(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.nlTransitiePayCalc = api;
  if (typeof module === 'undefined') {
    Object.assign(root, api);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('nl-transitie-pay: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  // Single-sourced from tools/calculator-kit/descriptor.json -> calc-descriptor.js
  const LAW_META = Object.freeze({
    region: DESC.LAW_META.region,
    taxYear: DESC.LAW_META.taxYear,
    effectiveFrom: DESC.LAW_META.effectiveFrom,
    effectiveTo: DESC.LAW_META.effectiveTo,
    reviewDue: DESC.LAW_META.reviewDue,
    authority: DESC.LAW_META.authority,
    officialUrl: DESC.LAW_META.officialUrl,
    timeZone: DESC.LAW_META.timeZone
  });

  const STORAGE_KEYS = Object.freeze({
    stateV1: 'nl-transitie-pay.state.v1',
    stateV2: 'nl-transitie-pay.state.v2',
    language: 'nl-transitie-pay.language'
  });

  const CAPS_BY_YEAR = Object.freeze({
    2025: Number(DESC.params.nl2025.statutoryCapCents) / 100,
    2026: Number(DESC.params.nl2026.statutoryCapCents) / 100
  });

  const DEFAULT_CONFIG = Object.freeze({
    schemaVersion: 1,
    baseMonthly: 4000,
    includeHolidayPay: true,
    include13thMonth: false,
    ruleYear: 2026,
    startDate: '2021-07-01',
    endDate: '2026-06-30'
  });

  function isLawReviewDue(now = new Date()) {
    return CK.checkLawReviewDue(LAW_META, now);
  }

  function parseIsoDate(str) {
    if (typeof str !== 'string') return null;
    const trimmed = str.trim();
    const parsed = CK.parseStrictIsoDate(trimmed);
    if (parsed.status !== 'ok') return null;
    const { year: y, month: m, day: d } = parsed.value;
    if (y < 1950 || y > 2100) return null;
    return { y, m, d };
  }

  function formatIsoDate({ y, m, d }) {
    return String(y).padStart(4, '0') + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
  }

  function daysInMonth(y, m) {
    return new Date(Date.UTC(y, m, 0)).getUTCDate();
  }

  function addDays(dateObj, delta) {
    const dt = new Date(Date.UTC(dateObj.y, dateObj.m - 1, dateObj.d + delta));
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
  }

  function addMonthsClamped(dateObj, deltaMonths) {
    const total = dateObj.y * 12 + (dateObj.m - 1) + deltaMonths;
    const ny = Math.floor(total / 12);
    const nm = ((total % 12) + 12) % 12 + 1;
    const nd = Math.min(dateObj.d, daysInMonth(ny, nm));
    return { y: ny, m: nm, d: nd };
  }

  function diffDays(a, b) {
    return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000);
  }

  function shiftStartByYears(endIso, years) {
    const end = parseIsoDate(endIso);
    if (!end) return DEFAULT_CONFIG.startDate;
    const endExclusive = addDays(end, 1);
    const start = addMonthsClamped(endExclusive, -Math.max(0, Math.round(years)) * 12);
    return formatIsoDate(start);
  }

  // Thin UTC calendar adapter pending R287/R289/R303/R306/R308/R311/R319 date primitives in calculator-kit.
  // Core span & completed anniversary tenure delegate directly to CalculatorKit.computeDateSpan & computeCompletedTenure.
  function computeServiceDuration(startIso, endIso) {
    const start = parseIsoDate(startIso);
    const end = parseIsoDate(endIso);
    if (!start || !end) {
      return { valid: false, reason: 'invalid-date', years: 0, months: 0, days: 0, monthDays: 30, totalDays: 0, exactYears: 0, endExclusiveIso: null };
    }
    const endExclusiveIso = formatIsoDate(addDays(end, 1));
    const span = CK.computeDateSpan(formatIsoDate(start), endExclusiveIso, {
      includeStart: true,
      includeEnd: false
    });
    if (span.status !== 'ok') {
      return { valid: false, reason: 'end-before-start', years: 0, months: 0, days: 0, monthDays: 30, totalDays: 0, exactYears: 0, endExclusiveIso };
    }
    const tenure = CK.computeCompletedTenure(formatIsoDate(start), endExclusiveIso, { feb29Policy: 'feb28' });
    if (tenure.status !== 'ok') {
      return { valid: false, reason: tenure.reason || 'invalid-date', years: 0, months: 0, days: 0, monthDays: 30, totalDays: 0, exactYears: 0, endExclusiveIso };
    }
    const years = Number(tenure.value.fullYears);
    const months = Number(tenure.value.remMonths);
    const days = Number(tenure.value.remDays);
    const fullMonths = Number(tenure.value.fullMonths);
    const afterMonths = addMonthsClamped(start, fullMonths);
    const monthDays = Math.max(28, diffDays(afterMonths, addMonthsClamped(afterMonths, 1)));
    const totalDays = Number(span.value.calendarDays);
    const exactYears = years + (months + days / monthDays) / 12;

    return { valid: true, reason: null, years, months, days, monthDays, totalDays, exactYears, endExclusiveIso };
  }

  function computeNoticePeriod(years, valid) {
    if (!valid) {
      return { employerMonths: 0, employeeMonths: 0, tierIndex: -1 };
    }
    const evalEnd = `${String(1990 + Math.max(0, Math.min(80, Math.trunc(Number(years) || 0)))).padStart(4, '0')}-01-01`;
    const res = engine.evaluate({
      baseMonthly: '0.00',
      includeHolidayPay: false,
      include13thMonth: false,
      startDate: '1990-01-01',
      endExclusive: evalEnd === '1990-01-01' ? '1990-01-02' : evalEnd,
      monthDays: '31'
    }, { evaluationDate: '2026-06-01' });
    if (!res.actionsAllowed) {
      return { employerMonths: 0, employeeMonths: 0, tierIndex: -1 };
    }
    return {
      employerMonths: Number(res.snapshot.outputs.employerNoticeMonths),
      employeeMonths: Number(res.snapshot.outputs.employeeNoticeMonths),
      tierIndex: Number(res.snapshot.outputs.noticeTierIndex)
    };
  }

  function computeLatestNoticeDate(endIso, noticeMonths) {
    const end = parseIsoDate(endIso);
    if (!end || noticeMonths <= 0) return null;
    const target = addMonthsClamped({ y: end.y, m: end.m, d: 1 }, -noticeMonths);
    return formatIsoDate({ y: target.y, m: target.m, d: daysInMonth(target.y, target.m) });
  }

  function roundMoney2(val) {
    return Number(CK.roundMajorNumberToMinorBigInt(val, 2, 'HALF_UP')) / 100;
  }

  function formatMoneyInput(val) {
    const minor = CK.roundMajorNumberToMinorBigInt(val, 2, 'HALF_UP');
    return CK.formatMinorToDecimalString(minor, 2, '.');
  }

  function normalizeConfig(raw = {}) {
    const baseRaw = Number(raw.baseMonthly);
    const baseMonthly = Number.isFinite(baseRaw)
      ? Math.min(500000, Math.max(0, roundMoney2(baseRaw)))
      : DEFAULT_CONFIG.baseMonthly;
    const includeHolidayPay = typeof raw.includeHolidayPay === 'boolean'
      ? raw.includeHolidayPay
      : DEFAULT_CONFIG.includeHolidayPay;
    const include13thMonth = typeof raw.include13thMonth === 'boolean'
      ? raw.include13thMonth
      : DEFAULT_CONFIG.include13thMonth;
    const ruleYear = Number(raw.ruleYear) === 2025 ? 2025 : 2026;
    const startDate = parseIsoDate(raw.startDate) ? raw.startDate.trim() : DEFAULT_CONFIG.startDate;
    const endDate = parseIsoDate(raw.endDate) ? raw.endDate.trim() : DEFAULT_CONFIG.endDate;
    return {
      schemaVersion: 1,
      baseMonthly,
      includeHolidayPay,
      include13thMonth,
      ruleYear,
      startDate,
      endDate
    };
  }

  function isValidConfigShape(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    if (typeof raw.baseMonthly !== 'number' || !Number.isFinite(raw.baseMonthly) || raw.baseMonthly < 0 || raw.baseMonthly > 500000) return false;
    if (typeof raw.includeHolidayPay !== 'boolean' || typeof raw.include13thMonth !== 'boolean') return false;
    if (raw.ruleYear !== 2025 && raw.ruleYear !== 2026) return false;
    if (!parseIsoDate(raw.startDate) || !parseIsoDate(raw.endDate)) return false;
    return true;
  }

  function createStorageController(adapter) {
    const opts = {
      appId: 'nl-transitie-pay',
      legacyKey: STORAGE_KEYS.stateV1,
      v2Key: STORAGE_KEYS.stateV2,
      targetSchemaVersion: 2,
      defaultState: { ...DEFAULT_CONFIG, schemaVersion: 2 },
      validateV2: raw => isValidConfigShape(raw),
      transformV1ToV2: raw => ({ ...normalizeConfig(raw), schemaVersion: 2 }),
      projectV2ToV1: v2 => ({
        lossless: true,
        v1State: { ...normalizeConfig(v2), schemaVersion: 1 }
      })
    };
    if (adapter) opts.adapter = adapter;
    return CK.createRevisionSafeStorage(opts);
  }

  function evaluateKitRaw(input, options = {}) {
    return engine.evaluate(input, options);
  }

  function calculateSeverance(rawConfig = {}, options = {}) {
    const config = normalizeConfig(rawConfig);
    const evalDate = `${config.ruleYear}-06-01`;
    const duration = computeServiceDuration(config.startDate, config.endDate);
    const statutoryCap = CAPS_BY_YEAR[config.ruleYear];

    // Always evaluate salary breakdowns cleanly via the deterministic BigInt engine.
    const kitRes = engine.evaluate({
      baseMonthly: formatMoneyInput(config.baseMonthly),
      includeHolidayPay: config.includeHolidayPay,
      include13thMonth: config.include13thMonth,
      startDate: duration.valid ? config.startDate : DEFAULT_CONFIG.startDate,
      endExclusive: duration.valid ? duration.endExclusiveIso : '2026-07-01',
      monthDays: String(duration.valid ? duration.monthDays : 30)
    }, { evaluationDate: evalDate, now: options.now || new Date() });

    if (!kitRes.actionsAllowed) {
      return {
        config,
        duration: { valid: false, reason: kitRes.reason || 'invalid-calculation', years: 0, months: 0, days: 0, monthDays: 30, totalDays: 0, exactYears: 0 },
        holidayAmount: 0,
        thirteenthAmount: 0,
        effectiveMonthly: config.baseMonthly,
        annualGross: config.baseMonthly * 12,
        accrualPerYear: config.baseMonthly / 3,
        accrualPerMonth: config.baseMonthly / 36,
        statutoryCap,
        highEarnerCapActive: false,
        appliedCap: statutoryCap,
        isCapped: false,
        rawSeverance: 0,
        severance: 0,
        monthsOfSalary: 0,
        capProgress: 0,
        notice: { employerMonths: 0, employeeMonths: 0, tierIndex: -1 },
        latestNoticeDate: null,
        status: 'invalid',
        reviewNotice: kitRes.reviewNotice,
        ruleSetId: kitRes.ruleSetId
      };
    }

    const out = kitRes.snapshot.outputs;
    const holidayAmount = Number(out.holidayAmountCents) / 100;
    const thirteenthAmount = Number(out.thirteenthAmountCents) / 100;
    const effectiveMonthly = Number(out.effectiveMonthlyCents) / 100;
    const annualGross = Number(out.annualGrossCents) / 100;
    const accrualPerYear = Number(out.accrualPerYearCents) / 100;
    const accrualPerMonth = accrualPerYear / 12;
    const appliedCap = Number(out.appliedCapCents) / 100;
    const highEarnerCapActive = Boolean(out.highEarnerCapActive);

    if (!duration.valid) {
      return {
        config,
        duration,
        holidayAmount,
        thirteenthAmount,
        effectiveMonthly,
        annualGross,
        accrualPerYear,
        accrualPerMonth,
        statutoryCap: Number(out.statutoryCapCents) / 100,
        highEarnerCapActive,
        appliedCap,
        isCapped: false,
        rawSeverance: 0,
        severance: 0,
        monthsOfSalary: 0,
        capProgress: 0,
        notice: { employerMonths: 0, employeeMonths: 0, tierIndex: -1 },
        latestNoticeDate: null,
        status: 'invalid',
        reviewNotice: kitRes.reviewNotice,
        ruleSetId: kitRes.ruleSetId
      };
    }

    const severance = Number(out.severanceCents) / 100;
    const rawSeverance = Number(out.rawSeveranceCents) / 100;
    const notice = {
      employerMonths: Number(out.employerNoticeMonths),
      employeeMonths: Number(out.employeeNoticeMonths),
      tierIndex: Number(out.noticeTierIndex)
    };
    const latestNoticeDate = computeLatestNoticeDate(config.endDate, notice.employerMonths);

    return {
      config,
      duration,
      holidayAmount,
      thirteenthAmount,
      effectiveMonthly,
      annualGross,
      accrualPerYear,
      accrualPerMonth,
      statutoryCap: Number(out.statutoryCapCents) / 100,
      highEarnerCapActive,
      appliedCap,
      isCapped: Boolean(out.isCapped),
      rawSeverance,
      severance,
      monthsOfSalary: Number(out.monthsOfSalaryHundredths) / 100,
      capProgress: Number(out.capProgressBps) / 10000,
      notice,
      latestNoticeDate,
      status: String(out.capStatus),
      reviewNotice: kitRes.reviewNotice,
      ruleSetId: kitRes.ruleSetId
    };
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    CAPS_BY_YEAR,
    DEFAULT_CONFIG,
    isLawReviewDue,
    parseIsoDate,
    formatIsoDate,
    daysInMonth,
    shiftStartByYears,
    computeServiceDuration,
    computeNoticePeriod,
    computeLatestNoticeDate,
    normalizeConfig,
    isValidConfigShape,
    createStorageController,
    evaluateKitRaw,
    calculateSeverance
  });
});
