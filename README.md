# NL Transitievergoeding (`nl-transitie-pay`)

**Live App**: https://peterkuo.github.io/nl-transitie-pay/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable statutory severance (**transitievergoeding**) and notice period (**opzegtermijn**) calculator for employment in the Netherlands (`NL` region only).

> **Disclaimer**: For local estimation reference only — not official legal, tax, or HR advice. Models Dutch Civil Code Art. 7:673 BW (2025–2026 statutory caps) and Art. 7:672 BW statutory notice periods.

## Features

- **Statutory Transitievergoeding (Art. 7:673 BW)**: Computes 1/3 of gross monthly salary (with toggles for **+8% vakantiegeld / holiday pay** and **+8.33% fixed 13th month**) per full year of service, pro-rated daily for remaining months and days.
- **2025 & 2026 Statutory Caps**: Supports both **2026 (€102,000)** and **2025 (€98,000)** annual statutory caps, automatically applying the statutory high-earner rule (`1× annual gross salary` when annual gross exceeds the statutory cap).
- **Notice Periods & Calendar Month-End Deadline (Art. 7:672 BW)**: Shows employer statutory notice (`1 / 2 / 3 / 4 months` across `<5y / 5–10y / 10–15y / 15y+`), employee notice (`1 month`), and the latest calendar month-end notice date.
- **100% Local & Offline**: All inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports Dutch (`nl`) and English (`en`) UI per `(A)`-class region-specific rules (`NL`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/nl-transitie-pay/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
