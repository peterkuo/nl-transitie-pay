# LAW-SPEC: Netherlands 2026 Statutory Severance (Transitievergoeding — 1/3 Month & €102,000 Cap) (`nl-transitie-pay`)

## 1. Metadata & Effective Window
- **App Slug**: `nl-transitie-pay`
- **Jurisdiction**: Netherlands (NL — Rijksoverheid / BW Boek 7)
- **Statute / Scheme**: Burgerlijk Wetboek Art. 7:673 (Transitievergoeding — 1/3 Gross Monthly Salary Per Year of Service Pro-Rated From Day 1; 2026 Statutory Cap €102,000 or 1 Annual Gross Salary if Higher)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Rijksoverheid (Government of the Netherlands) | Transitievergoeding 2026 (1/3 maandsalaris per dienstjaar; Maximum €102.000 of 1 jaarsalaris als hoger) | https://www.rijksoverheid.nl/onderwerpen/ontslag/vraag-en-antwoord/hoe-hoog-is-de-transitievergoeding-als-ik-word-ontslagen |
| S2 | Wetten.overheid.nl | Burgerlijk Wetboek Boek 7, Artikel 673 (Transitievergoeding berekening & indexering) | https://wetten.overheid.nl/BWBR0005290/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossMonthlySalaryEur` | number | `> 0` | `4000` | Gross monthly salary inclusive of 8% holiday allowance (*vakantiegeld*) and fixed 13th month/bonuses (`annualGross = 12 × grossMonthlySalaryEur`). |
| `serviceYears` | number | `>= 0` | `6` | Total length of employment in years (exact pro-rata from day 1; e.g., `6.5` = 6 years 6 months). |

### 3.2 Core Statutory Constants (2026 Art. 7:673 BW, S1, S2)
1. **Accrual Rate**: **`1/3`** of `grossMonthlySalaryEur` per full year of service (strictly pro-rated for partial years/months/days from day 1).
2. **2026 Maximum Cap**: **`max(€102,000, annualGrossSalaryEur)`** (indexed from `€98,000` in 2025 to **`€102,000`** effective 1 January 2026).

### 3.3 Exact Calculation Algorithm
```text
rawSeveranceEur = (grossMonthlySalaryEur / 3) * serviceYears
annualGrossEur = grossMonthlySalaryEur * 12
capEur = max(102000, annualGrossEur)
transitievergoedingEur = round2(min(rawSeveranceEur, capEur))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (€4,500/mo incl. 8% holiday, 6 full years -> 6 × €1,500 = €9,000.00)**: `grossMonthlySalaryEur=4500, serviceYears=6, transitievergoedingEur=9000` (S1).
2. **Case 2 (€3,600/mo, 0.5 years / 6 months -> 0.5 × €1,200 = €600.00)**: `grossMonthlySalaryEur=3600, serviceYears=0.5, transitievergoedingEur=600` (S1, S2).
3. **Case 3 (Standard cap hit: €8,000/mo -> annual €96,000 < €102,000; 40 years -> raw €106,666.67 -> capped at 2026 €102,000.00)**: `grossMonthlySalaryEur=8000, serviceYears=40, capEur=102000, transitievergoedingEur=102000` (S1).
4. **Case 4 (High-earner annual-salary cap: €10,000/mo -> annual €120,000 > €102,000; 40 years -> raw €133,333.33 -> capped at 1 annual salary €120,000.00)**: `grossMonthlySalaryEur=10000, serviceYears=40, capEur=120000, transitievergoedingEur=120000` (S1, S2).
5. **Case 5 (Base €4,000/mo + 8% vakantiegeld = €4,320/mo gross, 3 years -> 3 × €1,440 = €4,320.00)**: `grossMonthlySalaryEur=4320, serviceYears=3, transitievergoedingEur=4320` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Netherlands 2026 Transitievergoeding (1/3 monthly gross per year pro-rata from day 1, €102,000 cap or 1 annual salary) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B11 NL-NO | `verified-enacted-in-force` | MATCH (LOW): calc.js CAPS_BY_YEAR[2026]=102000 and calculateSeverance match all 2026 Transitievergoeding rules and all 5 spot checks exactly. | S1, S2 |
