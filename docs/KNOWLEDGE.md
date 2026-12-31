# nl-transitie-pay 專案知識庫

## 🎯 願景、憲法與真人原話
- **產品定位**：荷蘭法定解僱補償金試算（NL Transitievergoeding），屬 **(A) 類硬法規地區限定 App**（`data-region="NL"`），協助荷蘭在職／外籍工作者離線秒算資遣費與預告期。
- **品味與克制**：遵循 `TASTE.md`，首屏 1 秒可用、零外部 CDN、零上傳隱私底線、等寬數字（`tabular-nums`）不抖動、純線條 SVG 圖示與階梯視覺。

## 💡 給人看的技術真相與決策依據
- **日期與按日比例（Pro-rata）用純 UTC 日曆運算**：JavaScript 原生 `Date` 若混用本地時區，跨夏令時間（CET/CEST）會造成多一天或少一天。`calc.js` 全面使用 `Date.UTC` 整數日計算起訖日（含終止日當天，即 `endExclusive = end + 1 day`），對齊荷蘭政府 Rekenhulp 的實曆年／月／實曆月天數比例。
- **高薪例外上限（Art. 7:673 lid 2 BW）**：許多簡易試算器只寫死 €98,000（2025）或 €102,000（2026）上限，卻忽略荷蘭法條明定「若年總薪高於該年度法定上限，上限改為 1× 年總薪」。本引擎已內建此判斷並在狀態膠囊區分 `cap-statutory` 與 `cap-annual`。
- **Beta 期語系與轉正條件**：Beta 期依產線規則僅保留荷蘭文（`nl`）與英文（`en`），其餘語系回退 `en`；`tools/directory-names.json` 已填齊 18 語系。日後轉正（移除 `Beta`）前再補全 18 語系 UI 與 5 角色假人驗貨。

## ⭐ 核心決策與踩坑解法
- **雙導流按鈕分流（R053）**：純個人試算工具將 `#share` 置於「？」彈窗頂端、`#moreApps`（固定無參數指向 `https://peterkuo.github.io/webApps/`）與 `#feedback` 置於「？」彈窗底部；`offline.html`、`tools/history.mjs` 與 `tools/verify.mjs` 必須同步將兩個網址列入精確白名單。

## 📥 近期收件區
- `2026-12-27`：Phase 2 `v001 · Beta` 首版實作完成，含 `calc.js` 邊界單元測試、`verify.mjs`、`stability-lint.mjs --strict` 與 `stability-smoke.mjs`。
- `2027-01-01`：`v003` 完成 A 軌 `calculator-kit v1.1.0` 同位取代（單一來源 `LAW_META`、`reviewDue: 2027-01-01` 黃條不順延、`state.v1` ↔ `state.v2` 無損遷移與回退鏡像、12 筆獨立 Oracle、2,500 組三方對拍零差異、雙端評審自評 94/100、`1280×800` 雙欄一屏）；母版缺口 `includeEnd`/`monthDays`/`latestNoticeDate` 及官方零星天數 `1/1095` 與 `days/monthDays` 微差備註已投遞 **`R319`**。
