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
