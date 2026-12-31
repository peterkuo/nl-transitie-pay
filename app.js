'use strict';

const el = id => document.getElementById(id);
const storageKey = 'nl-transitie-pay.language';
const stateKey = 'nl-transitie-pay.state.v1';
const stateStore = createStorageController();
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const loaded = stateStore.load();
    return normalizeConfig(loaded?.state || DEFAULT_CONFIG);
  } catch {
    return normalizeConfig(DEFAULT_CONFIG);
  }
}

function saveState() {
  try {
    const payload = { ...normalizeConfig(state), schemaVersion: 2 };
    const res = stateStore.save(payload);
    if (res && res.conflict && res.reason !== 'corrupt-v2-preserved' && res.reason !== 'invalid-v2-preserved') {
      const t = messages[currentLang()];
      if (res.externalState) {
        state = normalizeConfig(res.externalState);
        render();
      }
      showToast(t.storageConflictNotice, { durationMs: 3600 });
    }
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

window.addEventListener('storage', event => {
  if (event.key === stateKey || event.key === STORAGE_KEYS.stateV2) {
    state = loadState();
    render();
  }
});

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEur(amount, decimals = 2) {
  const locale = currentLang() === 'nl' ? 'nl-NL' : 'en-GB';
  const num = Number(amount || 0);
  return '€ ' + num.toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function formatNumber(amount, decimals = 2) {
  const locale = currentLang() === 'nl' ? 'nl-NL' : 'en-GB';
  return Number(amount || 0).toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'nl-transitie-pay', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const code = currentLang();
    const t = messages[code];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderTimeline(res) {
  const svg = el('timelineSvg');
  if (!svg) return;
  const code = currentLang();
  const unit = messages[code].noticeMonthUnit;
  const yr = code === 'nl' ? 'j' : 'y';
  const W = 640;
  const padX = 16;
  const gap = 8;
  const tiers = [
    { range: `0–5${yr}`, notice: `1 ${unit}` },
    { range: `5–10${yr}`, notice: `2 ${unit}` },
    { range: `10–15${yr}`, notice: `3 ${unit}` },
    { range: `15+${yr}`, notice: `4 ${unit}` }
  ];
  const cardW = (W - padX * 2 - gap * 3) / 4;
  const nodes = [];

  // Tier boxes
  for (let i = 0; i < tiers.length; i++) {
    const x = padX + i * (cardW + gap);
    const active = res.duration.valid && res.notice.tierIndex === i;
    nodes.push(svgEl('rect', {
      x, y: 12, width: cardW, height: 50, rx: 9,
      fill: active ? '#1e4b5c' : '#fffef9',
      stroke: active ? '#1e4b5c' : '#e2e0d5',
      'stroke-width': active ? 2 : 1
    }));
    nodes.push(svgEl('text', {
      x: x + cardW / 2, y: 31,
      'text-anchor': 'middle',
      fill: active ? '#d6e7ee' : '#55626a',
      'font-size': 11,
      'font-weight': 600
    }, tiers[i].range));
    nodes.push(svgEl('text', {
      x: x + cardW / 2, y: 50,
      'text-anchor': 'middle',
      fill: active ? '#ffffff' : '#222a2e',
      'font-size': 14,
      'font-weight': 700
    }, tiers[i].notice));
  }

  // Cap progress bar at bottom (0% .. 100% of applied cap)
  const barY = 78;
  const barW = W - padX * 2;
  nodes.push(svgEl('rect', {
    x: padX, y: barY, width: barW, height: 10, rx: 5,
    fill: '#e2e0d5'
  }));
  const fillW = Math.max(res.duration.valid ? 6 : 0, Math.round(barW * res.capProgress));
  if (fillW > 0) {
    nodes.push(svgEl('rect', {
      x: padX, y: barY, width: fillW, height: 10, rx: 5,
      fill: res.isCapped ? '#a35714' : '#1e4b5c'
    }));
  }
  const pct = Math.round(res.capProgress * 100);
  nodes.push(svgEl('text', {
    x: padX, y: 102,
    'text-anchor': 'start',
    fill: '#55626a',
    'font-size': 10.5
  }, `0%`));
  nodes.push(svgEl('text', {
    x: W - padX, y: 102,
    'text-anchor': 'end',
    fill: res.isCapped ? '#a35714' : '#55626a',
    'font-size': 10.5,
    'font-weight': res.isCapped ? 700 : 500
  }, `${pct}% · ${formatEur(res.appliedCap, 0)}`));

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = calculateSeverance(state);
  state = res.config;

  // Status pill
  const pill = el('statusPill');
  const statusMap = {
    ok: t.statusOk,
    'cap-statutory': t.statusCapStatutory,
    'cap-annual': t.statusCapAnnual,
    invalid: t.statusInvalid
  };
  pill.dataset.status = res.status;
  pill.textContent = statusMap[res.status];

  // Hero output
  el('severanceValue').textContent = res.duration.valid ? formatEur(res.severance, 2) : '—';
  if (res.duration.valid) {
    el('monthsApprox').textContent = t.monthsSalaryApprox.replace('{n}', formatNumber(res.monthsOfSalary, 2));
    el('employerNoticeValue').textContent = `${res.notice.employerMonths} ${t.noticeMonthUnit}`;
    el('employeeNoticeValue').textContent = `${res.notice.employeeMonths} ${t.noticeMonthUnit}`;
    el('tenureValue').textContent = t.tenureShort
      .replace('{y}', String(res.duration.years))
      .replace('{m}', String(res.duration.months))
      .replace('{d}', String(res.duration.days));
    el('tierNote').textContent = res.latestNoticeDate
      ? t.tierNote.replace('{date}', res.latestNoticeDate)
      : t.tierNoteNone;
  } else {
    el('monthsApprox').textContent = t.invalidTenure;
    el('employerNoticeValue').textContent = '—';
    el('employeeNoticeValue').textContent = '—';
    el('tenureValue').textContent = '—';
    el('tierNote').textContent = t.tierNoteNone;
  }

  // Inputs sync
  const salaryEl = el('salary');
  if (document.activeElement !== salaryEl) salaryEl.value = String(state.baseMonthly);
  el('holidayPayBtn').setAttribute('aria-pressed', String(state.includeHolidayPay));
  el('thirteenthBtn').setAttribute('aria-pressed', String(state.include13thMonth));
  el('effMonthlyNote').textContent = t.effMonthlyLine.replace('{amt}', formatEur(res.effectiveMonthly, 2));

  const startEl = el('startDate');
  if (document.activeElement !== startEl) startEl.value = state.startDate;
  const endEl = el('endDate');
  if (document.activeElement !== endEl) endEl.value = state.endDate;

  // Quick tenure active state (highlight when exact year match with 0m 0d)
  for (const btn of document.querySelectorAll('[data-years]')) {
    const yrs = Number(btn.dataset.years);
    const exact = res.duration.valid && res.duration.years === yrs && res.duration.months === 0 && res.duration.days === 0;
    btn.setAttribute('aria-pressed', String(exact));
  }
  for (const btn of document.querySelectorAll('[data-year]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.year) === state.ruleYear));
  }

  // Breakdown cells
  el('bdEffMonthly').textContent = formatEur(res.effectiveMonthly, 2);
  el('bdAccrualYr').textContent = formatEur(res.accrualPerYear, 2);
  el('bdAppliedCap').textContent = formatEur(res.appliedCap, 0);
  el('bdRawAmount').textContent = res.duration.valid ? formatEur(res.rawSeverance, 2) : '—';

  const reviewBanner = el('reviewDueBanner');
  if (reviewBanner) {
    reviewBanner.hidden = !isLawReviewDue().due;
  }

  renderTimeline(res);
}

// Event wiring
function updateSalary(next) {
  state = normalizeConfig({ ...state, baseMonthly: next });
  saveState();
  render();
}

el('salaryDown').onclick = () => updateSalary(Math.max(0, state.baseMonthly - 100));
el('salaryUp').onclick = () => updateSalary(Math.min(500000, state.baseMonthly + 100));
el('salary').oninput = () => {
  const v = Number(el('salary').value);
  if (Number.isFinite(v) && v >= 0) updateSalary(v);
};
el('salary').onblur = () => { el('salary').value = String(state.baseMonthly); };

el('holidayPayBtn').onclick = () => {
  state = normalizeConfig({ ...state, includeHolidayPay: !state.includeHolidayPay });
  saveState();
  render();
};

el('thirteenthBtn').onclick = () => {
  state = normalizeConfig({ ...state, include13thMonth: !state.include13thMonth });
  saveState();
  render();
};

el('startDate').onchange = () => {
  if (!parseIsoDate(el('startDate').value)) {
    el('startDate').value = state.startDate;
    return;
  }
  state = normalizeConfig({ ...state, startDate: el('startDate').value });
  saveState();
  render();
};

el('endDate').onchange = () => {
  if (!parseIsoDate(el('endDate').value)) {
    el('endDate').value = state.endDate;
    return;
  }
  state = normalizeConfig({ ...state, endDate: el('endDate').value });
  saveState();
  render();
};

for (const btn of document.querySelectorAll('[data-years]')) {
  btn.onclick = () => {
    const yrs = Number(btn.dataset.years);
    const nextStart = shiftStartByYears(state.endDate, yrs);
    state = normalizeConfig({ ...state, startDate: nextStart });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-year]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, ruleYear: Number(btn.dataset.year) });
    saveState();
    render();
  };
}

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = calculateSeverance(state);
  const tenure = res.duration.valid
    ? t.tenureShort.replace('{y}', String(res.duration.years)).replace('{m}', String(res.duration.months)).replace('{d}', String(res.duration.days))
    : '—';
  const text = t.summaryTemplate
    .replace('{year}', String(state.ruleYear))
    .replace('{start}', state.startDate)
    .replace('{end}', state.endDate)
    .replace('{tenure}', tenure)
    .replace('{monthly}', formatEur(res.effectiveMonthly, 2))
    .replace('{severance}', formatEur(res.severance, 2))
    .replace('{empNotice}', String(res.notice.employerMonths))
    .replace('{eeNotice}', String(res.notice.employeeMonths));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_CONFIG);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
