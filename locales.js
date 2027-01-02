'use strict';

// (A)-class Netherlands-specific app: UI supports Dutch (nl) + English (en).
// Unsupported primary browser languages fall back to English per webapp-kit/languages.md.
const messages = {
  "en": {
    "name": "English",
    "appTitle": "NL Transitievergoeding",
    "regionBadge": "NL Only",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & Legal Basis",
    "close": "Close",
    "share": "Share",
    "shareCopied": "Link copied.",
    "shareFailed": "Unable to share or copy the link.",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "heroLabel": "Statutory transitievergoeding (gross)",
    "statusOk": "Within statutory cap",
    "statusCapStatutory": "Capped at statutory limit",
    "statusCapAnnual": "Capped at 1× annual gross",
    "statusInvalid": "Check employment dates",
    "monthsSalaryApprox": "{n}× monthly gross incl.",
    "invalidTenure": "End date must be on or after start date.",
    "employerNoticeLabel": "Employer notice",
    "employeeNoticeLabel": "Employee notice",
    "tenureLabel": "Tenure",
    "noticeMonthUnit": "mo",
    "tenureShort": "{y}y {m}m {d}d",
    "salaryLabel": "Gross monthly salary (EUR)",
    "holidayPayBtn": "+8% Holiday pay",
    "thirteenthBtn": "+13th month (8.33%)",
    "effMonthlyLine": "Effective gross incl. extras: {amt} / mo",
    "startDateLabel": "Start date",
    "endDateLabel": "End date (last day)",
    "quickTenureLabel": "Quick tenure",
    "tenure2y": "2y",
    "tenure5y": "5y",
    "tenure10y": "10y",
    "tenure15y": "15y",
    "ruleYearLabel": "Statutory cap year",
    "year2026": "2026 (€102,000 cap)",
    "year2025": "2025 (€98,000 cap)",
    "tierHeading": "Employer statutory notice tiers (Art. 7:672 BW)",
    "tierNote": "Month-end rule · latest notice: {date}",
    "tierNoteNone": "Select valid employment dates",
    "bdEffMonthly": "Eff. monthly gross",
    "bdAccrualYr": "Accrual / year (1/3)",
    "bdAppliedCap": "Applied cap",
    "bdRawAmount": "Uncapped accrual",
    "copySummary": "Copy summary",
    "reset": "Reset",
    "copied": "Summary copied to clipboard.",
    "copyFallback": "Copy failed. Please select and copy from screen.",
    "resetDone": "Inputs reset.",
    "undo": "Undo",
    "disclaimerShort": "Local estimate only (Netherlands statutory 2025–2026 rules). Not official legal, tax, or HR advice.",
    "reviewDueNotice": "2026 statutory figures are past their scheduled review date (2027-01-01). Calculations remain open; please confirm any new annual cap on Rijksoverheid.nl.",
    "storageConflictNotice": "Saved settings changed in another tab. Please reload or review before overwriting.",
    "regionHeading": "Applicable Region & Legal Basis (Netherlands / NL)",
    "regionNotice": "Built strictly for Dutch employment law (NL). Transitievergoeding (Art. 7:673 BW): 1/3 gross monthly salary (including 8% vakantiegeld and fixed 13th month/allowances) per full service year, pro-rated daily for remaining months and days (calendar-month denominator days / monthDays; verify exact actual-salary-earned ratio via Rijksoverheid Rekenhulp); capped at €98,000 (2025) or €102,000 (2026), or 1× annual gross salary if higher. Notice periods (Art. 7:672 BW): employer 1 mo (<5y), 2 mo (5–10y), 3 mo (10–15y), 4 mo (15y+); employee 1 mo; termination normally takes effect at calendar month-end (UWV procedure time may be deducted leaving ≥1 mo; CAOs or AOW age may differ). Local estimate only — confirm with UWV, Rijksoverheid, or legal counsel.",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "feedback": "Report issue / suggestion / wish",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "summaryTemplate": "NL Transitievergoeding ({year})\nPeriod: {start} → {end} ({tenure})\nEff. monthly gross: {monthly}\nStatutory transitievergoeding: {severance}\nEmployer notice: {empNotice} mo · Employee notice: {eeNotice} mo"
  },
  "nl": {
    "name": "Nederlands",
    "appTitle": "NL Transitievergoeding",
    "regionBadge": "Alleen NL",
    "language": "Taal",
    "auto": "Automatisch",
    "help": "Uitleg & wetsbasis",
    "close": "Sluiten",
    "share": "Delen",
    "shareCopied": "Link gekopieerd.",
    "shareFailed": "Delen of kopiëren mislukt.",
    "moreApps": "Meer apps van TaiOne ↗",
    "moreAppsAria": "Meer apps van TaiOne (opent in nieuw tabblad)",
    "heroLabel": "Wettelijke transitievergoeding (bruto)",
    "statusOk": "Binnen wettelijk maximum",
    "statusCapStatutory": "Afgetopt op wettelijk maximum",
    "statusCapAnnual": "Afgetopt op 1× jaarsalaris",
    "statusInvalid": "Controleer datums",
    "monthsSalaryApprox": "{n}× bruto maandsalaris incl.",
    "invalidTenure": "Einddatum moet op of na de startdatum liggen.",
    "employerNoticeLabel": "Opzegtermijn werkgever",
    "employeeNoticeLabel": "Opzegtermijn werknemer",
    "tenureLabel": "Dienstverband",
    "noticeMonthUnit": "mnd",
    "tenureShort": "{y}j {m}m {d}d",
    "salaryLabel": "Bruto maandsalaris (EUR)",
    "holidayPayBtn": "+8% Vakantiegeld",
    "thirteenthBtn": "+13e maand (8,33%)",
    "effMonthlyLine": "Bruto per maand incl. toeslagen: {amt}",
    "startDateLabel": "Datum indiensttreding",
    "endDateLabel": "Einddatum (laatste werkdag)",
    "quickTenureLabel": "Snelle duur",
    "tenure2y": "2j",
    "tenure5y": "5j",
    "tenure10y": "10j",
    "tenure15y": "15j",
    "ruleYearLabel": "Wettelijk plafondjaar",
    "year2026": "2026 (max. € 102.000)",
    "year2025": "2025 (max. € 98.000)",
    "tierHeading": "Wettelijke opzegtermijn werkgever (art. 7:672 BW)",
    "tierNote": "Einde maand · uiterste opzegdatum: {date}",
    "tierNoteNone": "Kies geldige dienstverbanddatums",
    "bdEffMonthly": "Bruto mnd incl.",
    "bdAccrualYr": "Opbouw / jaar (1/3)",
    "bdAppliedCap": "Geldend maximum",
    "bdRawAmount": "Onbegrensde opbouw",
    "copySummary": "Samenvatting kopiëren",
    "reset": "Herstellen",
    "copied": "Samenvatting gekopieerd.",
    "copyFallback": "Kopiëren mislukt. Selecteer en kopieer de tekst handmatig.",
    "resetDone": "Invoer hersteld.",
    "undo": "Ongedaan maken",
    "disclaimerShort": "Alleen lokale indicatie (Nederlandse wet 2025–2026). Geen officieel juridisch, fiscaal of HR-advies.",
    "reviewDueNotice": "De wettelijke bedragen voor 2026 zijn voorbij de geplande controledatum (2027-01-01). Rekenen blijft mogelijk; controleer het nieuwe maximumbedrag op Rijksoverheid.nl.",
    "storageConflictNotice": "Opgeslagen instellingen zijn in een ander tabblad gewijzigd. Vernieuw of controleer eerst.",
    "regionHeading": "Toepassingsgebied & Wettelijke Basis (Nederland / NL)",
    "regionNotice": "Uitsluitend bedoeld voor het Nederlandse arbeidsrecht (NL). Transitievergoeding (art. 7:673 BW): 1/3 bruto maandsalaris (inclusief 8% vakantiegeld en vaste 13e maand/toeslagen) per heel dienstjaar en naar rato per resterende maand en dag (op basis van kalendermaanddagen; controleer exacte loonverhouding via Rekenhulp Rijksoverheid); maximum € 98.000 (2025) of € 102.000 (2026), of 1× het bruto jaarsalaris als dat hoger is. Opzegtermijn (art. 7:672 BW): werkgever 1 mnd (<5j), 2 mnd (5–10j), 3 mnd (10–15j), 4 mnd (15j+); werknemer 1 mnd; opzegging geschiedt normaal tegen het einde van de kalendermaand (UWV-proceduretijd mag worden afgetrokken met behoud van ≥1 mnd; cao of AOW-leeftijd kan afwijken). Uitsluitend ter indicatie — controleer bij Rijksoverheid, UWV of een jurist.",
    "pastTitle": "Versiegeschiedenis",
    "pastCurrent": "Huidige versie",
    "pastHint": "Open een vaste versie in een nieuw tabblad met aparte instellingen, of download het HTML-bestand. Je huidige app blijft ongewijzigd.",
    "openPast": "Openen",
    "savePast": "Downloaden",
    "pastAll": "Alle versies tonen",
    "pastLoading": "Laden…",
    "pastEmpty": "Geen eerdere versies beschikbaar.",
    "pastUnavailable": "Maak verbinding met internet en open versiegeschiedenis opnieuw.",
    "installApple": "Tik in Safari op Deel → Zet op beginscherm → Voeg toe.",
    "installAndroid": "Open in Chrome het menu ⋮ en kies App installeren of Toevoegen aan startscherm. Volg de instructies.",
    "download": "Offline HTML downloaden",
    "browserUpdates": "Je browser controleert automatisch op updates bij het openen van deze pagina.",
    "updates": "Tik op ‘Controleren op updates en installeren’ om deze geïnstalleerde app bij te werken. De nieuwe versie wordt actief bij de volgende start.",
    "downloadHelp": "Sla de huidige versie op als los offline HTML-bestand. Dit werkt de geïnstalleerde app niet bij. Download opnieuw voor een nieuwere versie.",
    "fixedVersion": "Het HTML-bestand werkt zichzelf nooit automatisch bij, ook niet online. Download opnieuw voor een nieuwere versie.",
    "author": "TaiOne klinkt als Taiwan. Als deze kleine hulpmiddelen je dag iets makkelijker maken, hoop ik dat ze Taiwan ook iets dichterbij brengen.",
    "feedback": "Probleem melden / suggestie / wens",
    "checkUpdate": "Controleren op updates en installeren",
    "checking": "Controleren…",
    "latest": "Je gebruikt al de nieuwste versie.",
    "updated": "Update opgeslagen. Wordt toegepast bij de volgende keer openen.",
    "updateFailed": "Update mislukt. Probeer opnieuw met internetverbinding.",
    "summaryTemplate": "NL Transitievergoeding ({year})\nDienstverband: {start} t/m {end} ({tenure})\nBruto mnd incl.: {monthly}\nWettelijke transitievergoeding: {severance}\nOpzegtermijn werkgever: {empNotice} mnd · werknemer: {eeNotice} mnd"
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _t = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _t.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _t.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
