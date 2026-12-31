'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "nl-transitie-pay",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D"
  ],
  "LAW_META": {
    "region": "NL",
    "jurisdiction": "NL-BW",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Rijksoverheid (Burgerlijk Wetboek Boek 7, Art. 7:673 & 7:672 BW)",
    "officialUrl": "https://www.rijksoverheid.nl/onderwerpen/ontslag/vraag-en-antwoord/hoe-hoog-is-de-transitievergoeding-als-ik-word-ontslagen",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Amsterdam",
    "sources": [
      "https://www.rijksoverheid.nl/onderwerpen/ontslag/vraag-en-antwoord/hoe-hoog-is-de-transitievergoeding-als-ik-word-ontslagen",
      "https://wetten.overheid.nl/BWBR0005290/"
    ],
    "exclusions": [
      "CAO-specific notice periods, UWV procedure-time deductions, and AOW-age notice rules are not modeled separately",
      "Partial-month days use calendar-month denominator (days / monthDays); verify exact actual-salary-earned ratio via Rijksoverheid Rekenhulp"
    ],
    "assumptions": [
      "Gross monthly salary includes fixed 8% vakantiegeld (optional toggle) and fixed 13th month (optional toggle)",
      "Employment end date is inclusive (endExclusive = endDate + 1 calendar day) in UTC"
    ]
  },
  "ruleSets": [
    {
      "id": "nl-transitie-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "nl2025"
    },
    {
      "id": "nl-transitie-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "nl2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "baseMonthly",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "4000.00",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "includeHolidayPay",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "include13thMonth",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "startDate",
      "type": "date",
      "default": "2021-07-01",
      "privacy": "private",
      "required": true
    },
    {
      "id": "endExclusive",
      "type": "date",
      "default": "2026-07-01",
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthDays",
      "type": "integer",
      "min": "28",
      "max": "31",
      "default": "30",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    }
  ],
  "params": {
    "nl2025": {
      "statutoryCapCents": "9800000"
    },
    "nl2026": {
      "statutoryCapCents": "10200000"
    }
  },
  "nodes": [
    {
      "id": "span",
      "op": "date.days",
      "args": [
        "$in.startDate",
        "$in.endExclusive"
      ],
      "includeStart": true,
      "includeEnd": false,
      "errorField": "endExclusive"
    },
    {
      "id": "tenure",
      "op": "date.tenure",
      "args": [
        "$in.startDate",
        "$in.endExclusive"
      ],
      "feb29Policy": "feb28",
      "requires": [
        "$n.span"
      ],
      "errorField": "endExclusive"
    },
    {
      "id": "checkedMonthDays",
      "op": "round.clamp",
      "args": [
        "$in.monthDays"
      ],
      "hardMin": {
        "int": "28"
      },
      "hardMax": {
        "int": "31"
      },
      "errorField": "monthDays"
    },
    {
      "id": "holidayNum",
      "op": "logic.if",
      "args": [
        "$in.includeHolidayPay",
        {
          "int": "96"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "thirteenthNum",
      "op": "logic.if",
      "args": [
        "$in.include13thMonth",
        {
          "int": "100"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "multWithHoliday",
      "op": "math.add",
      "args": [
        {
          "int": "1200"
        },
        "$n.holidayNum"
      ]
    },
    {
      "id": "multNum",
      "op": "math.add",
      "args": [
        "$n.multWithHoliday",
        "$n.thirteenthNum"
      ]
    },
    {
      "id": "holidayAmountCents",
      "op": "math.mulDivRound",
      "args": [
        "$in.baseMonthly",
        "$n.holidayNum",
        {
          "int": "1200"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "thirteenthAmountCents",
      "op": "math.mulDivRound",
      "args": [
        "$in.baseMonthly",
        "$n.thirteenthNum",
        {
          "int": "1200"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveMonthlyCents",
      "op": "math.mulDivRound",
      "args": [
        "$in.baseMonthly",
        "$n.multNum",
        {
          "int": "1200"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualGrossExactNum",
      "op": "math.mul",
      "args": [
        "$in.baseMonthly",
        "$n.multNum"
      ]
    },
    {
      "id": "annualGrossCents",
      "op": "math.divRound",
      "args": [
        "$n.annualGrossExactNum",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "accrualPerYearCents",
      "op": "math.mulDivRound",
      "args": [
        "$in.baseMonthly",
        "$n.multNum",
        {
          "int": "3600"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "statutoryCapCents",
      "op": "const",
      "value": "$p.statutoryCapCents"
    },
    {
      "id": "statutoryCapExactNum",
      "op": "math.mul",
      "args": [
        "$p.statutoryCapCents",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "highEarnerCapActive",
      "op": "logic.gt",
      "args": [
        "$n.annualGrossExactNum",
        "$n.statutoryCapExactNum"
      ]
    },
    {
      "id": "appliedCapExactNum",
      "op": "math.max",
      "args": [
        "$n.statutoryCapExactNum",
        "$n.annualGrossExactNum"
      ]
    },
    {
      "id": "appliedCapCents",
      "op": "math.divRound",
      "args": [
        "$n.appliedCapExactNum",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "tenureMonthsTimesMd",
      "op": "math.mul",
      "args": [
        "$n.tenure.fullMonths",
        "$n.checkedMonthDays"
      ]
    },
    {
      "id": "tenureTotalUnits",
      "op": "math.add",
      "args": [
        "$n.tenureMonthsTimesMd",
        "$n.tenure.remDays"
      ]
    },
    {
      "id": "rawSevDen",
      "op": "math.mul",
      "args": [
        {
          "int": "43200"
        },
        "$n.checkedMonthDays"
      ]
    },
    {
      "id": "rawSevNum",
      "op": "math.mul",
      "args": [
        "$n.annualGrossExactNum",
        "$n.tenureTotalUnits"
      ]
    },
    {
      "id": "rawSeveranceCents",
      "op": "math.divRound",
      "args": [
        "$n.rawSevNum",
        "$n.rawSevDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "capScaleFactor",
      "op": "math.mul",
      "args": [
        {
          "int": "432"
        },
        "$n.checkedMonthDays"
      ]
    },
    {
      "id": "capInSevUnits",
      "op": "math.mul",
      "args": [
        "$n.appliedCapExactNum",
        "$n.capScaleFactor"
      ]
    },
    {
      "id": "isCapped",
      "op": "logic.gt",
      "args": [
        "$n.rawSevNum",
        "$n.capInSevUnits"
      ]
    },
    {
      "id": "cappedSevNum",
      "op": "math.min",
      "args": [
        "$n.rawSevNum",
        "$n.capInSevUnits"
      ]
    },
    {
      "id": "severanceCents",
      "op": "math.divRound",
      "args": [
        "$n.cappedSevNum",
        "$n.rawSevDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hasPositiveSalary",
      "op": "logic.gt",
      "args": [
        "$n.annualGrossExactNum",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeAnnualDen",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveSalary",
        "$n.annualGrossExactNum",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawMonthsOfSalaryHundredths",
      "op": "math.mulDivRound",
      "args": [
        "$n.severanceCents",
        {
          "int": "120000"
        },
        "$n.safeAnnualDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthsOfSalaryHundredths",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveSalary",
        "$n.rawMonthsOfSalaryHundredths",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawCapProgressBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.severanceCents",
        {
          "int": "10000"
        },
        "$n.appliedCapCents"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "capProgressBps",
      "op": "math.min",
      "args": [
        "$n.rawCapProgressBps",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "ge5Years",
      "op": "logic.gte",
      "args": [
        "$n.tenure.fullYears",
        {
          "int": "5"
        }
      ]
    },
    {
      "id": "ge10Years",
      "op": "logic.gte",
      "args": [
        "$n.tenure.fullYears",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "ge15Years",
      "op": "logic.gte",
      "args": [
        "$n.tenure.fullYears",
        {
          "int": "15"
        }
      ]
    },
    {
      "id": "noticeStep1",
      "op": "logic.if",
      "args": [
        "$n.ge5Years",
        {
          "int": "2"
        },
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "noticeStep2",
      "op": "logic.if",
      "args": [
        "$n.ge10Years",
        {
          "int": "3"
        },
        "$n.noticeStep1"
      ]
    },
    {
      "id": "employerNoticeMonths",
      "op": "logic.if",
      "args": [
        "$n.ge15Years",
        {
          "int": "4"
        },
        "$n.noticeStep2"
      ]
    },
    {
      "id": "employeeNoticeMonths",
      "op": "const",
      "value": {
        "int": "1"
      },
      "requires": [
        "$n.span"
      ]
    },
    {
      "id": "noticeTierIndex",
      "op": "math.sub",
      "args": [
        "$n.employerNoticeMonths",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "capKindLabel",
      "op": "logic.if",
      "args": [
        "$n.highEarnerCapActive",
        {
          "literal": "cap-annual"
        },
        {
          "literal": "cap-statutory"
        }
      ]
    },
    {
      "id": "capStatus",
      "op": "logic.if",
      "args": [
        "$n.isCapped",
        "$n.capKindLabel",
        {
          "literal": "ok"
        }
      ]
    },
    {
      "id": "statutoryCapNumeric",
      "op": "math.add",
      "args": [
        "$p.statutoryCapCents",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "calendarDays",
      "ref": "$n.span.calendarDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "serviceYears",
      "ref": "$n.tenure.fullYears",
      "type": "integer",
      "unit": "years"
    },
    {
      "id": "serviceFullMonths",
      "ref": "$n.tenure.fullMonths",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "serviceMonths",
      "ref": "$n.tenure.remMonths",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "serviceDays",
      "ref": "$n.tenure.remDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "monthDays",
      "ref": "$n.checkedMonthDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "holidayAmountCents",
      "ref": "$n.holidayAmountCents",
      "type": "money"
    },
    {
      "id": "thirteenthAmountCents",
      "ref": "$n.thirteenthAmountCents",
      "type": "money"
    },
    {
      "id": "effectiveMonthlyCents",
      "ref": "$n.effectiveMonthlyCents",
      "type": "money"
    },
    {
      "id": "annualGrossCents",
      "ref": "$n.annualGrossCents",
      "type": "money"
    },
    {
      "id": "accrualPerYearCents",
      "ref": "$n.accrualPerYearCents",
      "type": "money"
    },
    {
      "id": "statutoryCapCents",
      "ref": "$n.statutoryCapNumeric",
      "type": "money"
    },
    {
      "id": "highEarnerCapActive",
      "ref": "$n.highEarnerCapActive",
      "type": "boolean"
    },
    {
      "id": "appliedCapCents",
      "ref": "$n.appliedCapCents",
      "type": "money"
    },
    {
      "id": "isCapped",
      "ref": "$n.isCapped",
      "type": "boolean"
    },
    {
      "id": "rawSeveranceCents",
      "ref": "$n.rawSeveranceCents",
      "type": "money"
    },
    {
      "id": "severanceCents",
      "ref": "$n.severanceCents",
      "type": "money"
    },
    {
      "id": "monthsOfSalaryHundredths",
      "ref": "$n.monthsOfSalaryHundredths",
      "type": "integer"
    },
    {
      "id": "capProgressBps",
      "ref": "$n.capProgressBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "employerNoticeMonths",
      "ref": "$n.employerNoticeMonths",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "employeeNoticeMonths",
      "ref": "$n.employeeNoticeMonths",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "noticeTierIndex",
      "ref": "$n.noticeTierIndex",
      "type": "integer"
    },
    {
      "id": "capStatus",
      "ref": "$n.capStatus",
      "type": "text"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi",
        "refs": [
          "severanceCents",
          "employerNoticeMonths",
          "employeeNoticeMonths",
          "serviceYears"
        ]
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "chart"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "NL-LAW-SPEC-01",
      "NL-LAW-SPEC-02",
      "NL-LAW-SPEC-03",
      "NL-LAW-SPEC-04",
      "NL-LAW-SPEC-05",
      "NL-HIST-5Y-DEFAULT",
      "NL-HIST-PARTIAL-JAN-31D",
      "NL-HIST-CAP-2025",
      "NL-HIST-CAP-2026-CROSSYEAR",
      "NL-EDGE-13TH-MONTH-EXACT",
      "NL-EDGE-BOTH-EXTRAS-EXACT",
      "NL-EDGE-ZERO-SALARY"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
