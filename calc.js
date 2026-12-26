'use strict';

const CAPS_BY_YEAR = Object.freeze({
  2025: 98000,
  2026: 102000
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

function parseIsoDate(str) {
  if (typeof str !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (y < 1950 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return { y, m: mo, d };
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

function computeServiceDuration(startIso, endIso) {
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  if (!start || !end) {
    return { valid: false, reason: 'invalid-date', years: 0, months: 0, days: 0, monthDays: 30, totalDays: 0, exactYears: 0 };
  }
  const endExclusive = addDays(end, 1);
  const totalDays = diffDays(start, endExclusive);
  if (totalDays <= 0) {
    return { valid: false, reason: 'end-before-start', years: 0, months: 0, days: 0, monthDays: 30, totalDays: 0, exactYears: 0 };
  }

  let years = Math.max(0, endExclusive.y - start.y - 1);
  while (diffDays(addMonthsClamped(start, (years + 1) * 12), endExclusive) >= 0) {
    years++;
  }
  const afterYears = addMonthsClamped(start, years * 12);

  let months = 0;
  while (months < 11 && diffDays(addMonthsClamped(afterYears, months + 1), endExclusive) >= 0) {
    months++;
  }
  const afterMonths = addMonthsClamped(afterYears, months);
  const days = Math.max(0, diffDays(afterMonths, endExclusive));
  const monthDays = Math.max(28, diffDays(afterMonths, addMonthsClamped(afterMonths, 1)));
  const exactYears = years + (months + days / monthDays) / 12;

  return { valid: true, reason: null, years, months, days, monthDays, totalDays, exactYears };
}

function computeNoticePeriod(years, valid) {
  if (!valid) {
    return { employerMonths: 0, employeeMonths: 0, tierIndex: -1 };
  }
  let employerMonths = 1;
  let tierIndex = 0;
  if (years >= 15) {
    employerMonths = 4;
    tierIndex = 3;
  } else if (years >= 10) {
    employerMonths = 3;
    tierIndex = 2;
  } else if (years >= 5) {
    employerMonths = 2;
    tierIndex = 1;
  }
  return { employerMonths, employeeMonths: 1, tierIndex };
}

function computeLatestNoticeDate(endIso, noticeMonths) {
  const end = parseIsoDate(endIso);
  if (!end || noticeMonths <= 0) return null;
  const target = addMonthsClamped({ y: end.y, m: end.m, d: 1 }, -noticeMonths);
  return formatIsoDate({ y: target.y, m: target.m, d: daysInMonth(target.y, target.m) });
}

function normalizeConfig(raw = {}) {
  const baseRaw = Number(raw.baseMonthly);
  const baseMonthly = Number.isFinite(baseRaw) ? Math.min(500000, Math.max(0, Math.round(baseRaw * 100) / 100)) : DEFAULT_CONFIG.baseMonthly;
  const includeHolidayPay = typeof raw.includeHolidayPay === 'boolean' ? raw.includeHolidayPay : DEFAULT_CONFIG.includeHolidayPay;
  const include13thMonth = typeof raw.include13thMonth === 'boolean' ? raw.include13thMonth : DEFAULT_CONFIG.include13thMonth;
  const ruleYear = Number(raw.ruleYear) === 2025 ? 2025 : 2026;
  const startDate = parseIsoDate(raw.startDate) ? raw.startDate : DEFAULT_CONFIG.startDate;
  const endDate = parseIsoDate(raw.endDate) ? raw.endDate : DEFAULT_CONFIG.endDate;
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

function calculateSeverance(rawConfig = {}) {
  const config = normalizeConfig(rawConfig);
  const duration = computeServiceDuration(config.startDate, config.endDate);
  const holidayFactor = config.includeHolidayPay ? 0.08 : 0;
  const thirteenthFactor = config.include13thMonth ? (1 / 12) : 0;
  const holidayAmount = config.baseMonthly * holidayFactor;
  const thirteenthAmount = config.baseMonthly * thirteenthFactor;
  const effectiveMonthly = config.baseMonthly + holidayAmount + thirteenthAmount;
  const annualGross = effectiveMonthly * 12;

  const accrualPerYear = effectiveMonthly / 3;
  const accrualPerMonth = accrualPerYear / 12;
  const rawSeverance = duration.valid
    ? (duration.years * accrualPerYear) + ((duration.months + duration.days / duration.monthDays) * accrualPerMonth)
    : 0;

  const statutoryCap = CAPS_BY_YEAR[config.ruleYear];
  const highEarnerCapActive = annualGross > statutoryCap;
  const appliedCap = highEarnerCapActive ? annualGross : statutoryCap;
  const isCapped = duration.valid && rawSeverance > appliedCap;
  const cappedRaw = duration.valid ? Math.min(rawSeverance, appliedCap) : 0;
  const severance = Math.round(cappedRaw * 100) / 100;
  const uncappedSeverance = Math.round(rawSeverance * 100) / 100;
  const monthsOfSalary = effectiveMonthly > 0 ? severance / effectiveMonthly : 0;

  const notice = computeNoticePeriod(duration.years, duration.valid);
  const latestNoticeDate = computeLatestNoticeDate(config.endDate, notice.employerMonths);
  const capProgress = appliedCap > 0 ? Math.min(1, severance / appliedCap) : 0;

  let status = 'ok';
  if (!duration.valid) status = 'invalid';
  else if (isCapped) status = highEarnerCapActive ? 'cap-annual' : 'cap-statutory';

  return {
    config,
    duration,
    holidayAmount,
    thirteenthAmount,
    effectiveMonthly,
    annualGross,
    accrualPerYear,
    accrualPerMonth,
    statutoryCap,
    highEarnerCapActive,
    appliedCap,
    isCapped,
    rawSeverance: uncappedSeverance,
    severance,
    monthsOfSalary,
    capProgress,
    notice,
    latestNoticeDate,
    status
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    CAPS_BY_YEAR,
    DEFAULT_CONFIG,
    parseIsoDate,
    formatIsoDate,
    daysInMonth,
    shiftStartByYears,
    computeServiceDuration,
    computeNoticePeriod,
    computeLatestNoticeDate,
    normalizeConfig,
    calculateSeverance
  };
}
