# nl-transitie-pay 交接紀錄

## 專案定位與地區標記
- **產品名稱**：NL Transitievergoeding（荷蘭法定解僱補償金試算）
- **Slug / Repo**：`nl-transitie-pay` / `peterkuo/nl-transitie-pay`（待建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`NL`**（Netherlands；公開清單 `webApps` 投遞時須標記 `data-region="NL"`）。
- **語系政策**：依規格與 `webapp-kit/languages.md`，Beta 期產品內文 UI 提供荷蘭文（`nl`）＋英文（`en`），其餘首選語系自動回退 `en`；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附荷蘭地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）。

## 檔案分工、資料保存與離線單檔
- `calc.js`：荷蘭法定解僱補償金（Art. 7:673 BW）與預告期（Art. 7:672 BW）純計算引擎，UTC 日曆日期運算避免時區偏差。
- `app.js` / `locales.js` / `style.css` / `index.html`：UI 雙語（`nl` / `en`）、純 SVG 預告期階梯＋上限進度條、`localStorage`（`nl-transitie-pay.state.v1` 與 `nl-transitie-pay.language`）異常容錯自癒、Reset + Undo Toast、R053 雙導流按鈕（`#share` 於「？」頂端、`#moreApps` 與 `#feedback` 於「？」底部）。
- `tools/icons.mjs` 產生 `icons/app-{180,192,512}.png`；`tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`（含完整 MIT License，僅放行 `#moreApps` 與 `#feedback` 兩條白名單連結）。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs nl-transitie-pay --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs nl-transitie-pay
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：**已完成本機乾淨提交（`main` 分支）與全數驗收，待「GH 發布員」單線統一建倉（`peterkuo/nl-transitie-pay` Public）、推送 `main`、啟用 GitHub Pages（`main` `/` 根目錄）並投遞 `directory-queue`（標註 `data-region="NL"`、`Beta`）。**
- **預期正式網址**：`https://peterkuo.github.io/nl-transitie-pay/`
- **Local 測試清單**：已透過 `catalog.mjs --add nl-transitie-pay "NL Transitievergoeding"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 180/192/512 PNG 圖示）
- `node tools/prepare-preview.mjs`：PASS（確認 `v001`，建置 `offline.html`）
- `node --test tools/verify.mjs`：PASS（含 2025/2026 上限、高薪 1× 年薪上限、按日比例計算、預告期 1/2/3/4 個月邊界、`nl`/`en` 回退、18 語 `directory-names.json`、雙導流白名單與孤兒控件檢查）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs nl-transitie-pay --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs nl-transitie-pay`：PASS（5/5 gates）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／HR 意見」。
- 模型依據：荷蘭民法典 Art. 7:673 BW（每滿一年 1/3 月總薪含 8% vakantiegeld 與固定 13 月獎金、餘月餘日依實曆日數按比例計算；法定上限 2025 年 €98,000 / 2026 年 €102,000，年總薪高於上限時改以 1× 年總薪為上限）與 Art. 7:672 BW（雇主預告期 <5年 1m / 5–10年 2m / 10–15年 3m / 15年以上 4m；勞工 1m；月底生效規則）。

## 已知限制與下一步
- 特定集體勞動協議（CAO）、AOW 退休年齡後雇主預告期（1 個月）或 UWV 審查期扣除規則未單獨做進階開關，已於「？」法律說明清楚註記。
- **下一步**：由常駐窗口「**GH 發布員**」依單線排隊節奏建立 `peterkuo/nl-transitie-pay`、推送、啟用 Pages 與投遞 `directory-queue`。日後轉正（移除 `Beta`）前須補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T21:45:17.511Z
- **GitHub 儲存庫**：https://github.com/peterkuo/nl-transitie-pay（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/nl-transitie-pay/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs nl-transitie-pay --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## v003 本機候選增量

phase6 wave5 NL-TRANSITIE-PAY-P3-001 無效日期仍醒目列出零額 local_candidate。Chrome 網頁、離線與邊界恢復證據見 _codex-review/lifecycle-20261229/phase6/wave5/T4/nl-transitie-pay.json。保留既有工作，未提交、發布或獨立驗收。

## 本機交接

phase9 T4 v003 本機靜態增量。0 錯誤、9 警告 → 0 錯誤、2 警告。LAW_META、複核期限缺完整適用起訖、原始複核日及官方依據，兩項保留待查。 Chrome 桌機與手機尺寸、網頁與離線證據見 _codex-review/lifecycle-20261229/phase9/T4/nl-transitie-pay.json。未提交、發布或獨立驗收。

## v003 A 軌 `calculator-kit` 同位取代紀錄（2027-01-01）
- **架構換代**：保留既有 `v003` 未提交成果（`NL-TRANSITIE-PAY-P3-001` 無效日期撤回 `'—'`、`data-region="NL"`、`#language` 收進「？」彈窗、R170 `minmax(0, 1fr)`），完成 `calculator-kit v1.1.0` 單庫自足同位取代。
- **新增／編譯產物**：`calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/{descriptor.json,calculator-kit.lock.json,calc-kit.css,runtime/*.mjs}`、`tools/oracles/index.json`（12 筆獨立 Oracle，涵蓋 `LAW-SPEC.md` 全部 5 筆算例）、`tools/batch-profile.json`、`tools/batch-probes.mjs`；`calc.js` 改為呼叫 `CalculatorKit.createCalculatorEngine(CalculatorDescriptor)` 之單一引擎薄轉接層並匯出單一來源 `LAW_META`。
- **Parity Matrix（零功能閹割）**：
  - `NL-01..NL-03`（月薪 EUR 0–500k、+8% vakantiegeld、+1/12 第 13 月）：`preserved`（精確 `BigInt` 有理數 `1200/1296/1300/1396`）
  - `NL-04`（含終止日 UTC 年資與 `monthDays`）：`preserved`（核心 span/tenure 委派 `CalculatorKit.computeDateSpan` & `computeCompletedTenure`；`endExclusive`/`monthDays` 暫留薄轉接層，已提案 **`R319`**）
  - `NL-05`（Art. 7:673 BW 比例公式）：`improved`（消除 IEEE-754 浮點中間捨入誤差，單次 `HALF_UP` 至歐分）
  - `NL-06..NL-07`（2025 €98,000 / 2026 €102,000 `ruleSets`＋高薪 1× 年薪例外）：`preserved`
  - `NL-08..NL-09`（Art. 7:672 BW 1/2/3/4 月通知階梯、月末最晚通知日、快捷年資 2/5/10/15y）：`preserved`
  - `NL-10`（無效日期撤回 `'—'`，含 `bdRawAmount`）：`improved`
  - `NL-11`（`LAW_META`＋`reviewDue: 2027-01-01` 黃條提醒，不順延覆核日）：`improved`（清零最後 2 則 lint 警告）
  - `NL-12`（`nl-transitie-pay.state.v1` 無損遷移至 `state.v2`＋雙向回退鏡像、跨分頁 CAS `storage` 監聽）：`improved`
  - `NL-13..NL-14`（`nl`/`en` 雙語、`#share`/`#moreApps`/`#feedback` 位置、SVG 階梯圖、Copy/Reset+Undo、`sw.js` 雙快取、重建 `offline.html`）：`preserved`
- **版面與評審團 2.1 自評**：`1280×800` 升級為雙欄一屏零捲動（`scrollW=1280, scrollH=800, headerH=44`）；`390×844` 單行頂列（`headerH=44, scrollW=390, tinyBtns=[]`）、`.hero-stats` 三欄對稱；`dialog #language` 滿寬；自評 **94 / 100**（0 P0 / 0 P1）。
- **驗收證據（全綠）**：
  - `node tools/check-law-spec.mjs nl-transitie-pay --require-r0-verified`：`ok: true`（`R0-VERIFIED`, 5 spot checks）
  - 三方對拍（舊引擎 × 新引擎 × 獨立 BigInt Oracle）：**2,500 / 2,500**（0 regressions / 0 bothWrong / 0 unresolved / 1,500 metamorphic checks PASS / bidirectional rollback drill PASS / corrupt v1 & future v99 preservation PASS / dynamic M14 boundary mutation PASS）
  - `node --test tools/verify.mjs`：**22 / 22 PASS**
  - `node tools/verify-calc-app.mjs nl-transitie-pay --require-law-spec --smoke`：**PASS**（12 Oracles、8 R230 checks、`0 error / 0 warn` strict lint、`8/8` smoke gates）
- **母版缺口提案**：已免詢問投遞 **`R319`**（id `3480`）——建議 `calculator-kit` 補齊 `date.tenure` 之 `includeEnd`／`monthDays`、`date.addMonthsClamped`、`date.endOfMonth` 與 `$in.<date>.<prop>`（關聯 `R287/R289/R295/R303/R306/R308/R311`），並註記 Rijksoverheid 官方零星天數採「實領薪資/月薪」與實曆月天數 `days/monthDays` 之微差待下次 R0 覆核統一。
- **備註**：未修改 `webapp-kit` 共用庫；`regional-inventory.json` 待主線統一更新。
