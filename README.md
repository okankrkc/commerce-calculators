# Commerce Calculators

A small browser demo of launch waiting time, order profit, customer segments and discount checks.

**Okan Karakoç** · [LinkedIn](https://www.linkedin.com/in/okankarakoc/) · [All projects](https://github.com/okankrkc/commerce-toolkit)

![Products listed by stage with colored waiting times](screenshots/overview.png)

## Why it exists

The larger projects need a spreadsheet, a store or an Apps Script account to run. This one explains the same four ideas in a single page that opens without any setup. Unlike the others, it was written for this portfolio and was never used in a store.

## Limits and next steps

- **Simplified rules.** For the calculations used in practice, see [commerce-analytics-engine](https://github.com/okankrkc/commerce-analytics-engine).
- **Overlap.** The launch view repeats [product-launch-tracker](https://github.com/okankrkc/product-launch-tracker) in a simpler form.
- **Fixed sample data.** Letting visitors enter their own price, commission and shipping cost is the next step.

## Türkçe hikâye

Diğer projeler çalışmak için tablo, mağaza ya da Apps Script hesabı istiyor. Bu sayfa aynı dört fikri kurulum istemeden gösteriyor. Diğerlerinden farklı olarak bu portföy için yazıldı, bir mağazada kullanılmadı.

## Technical notes

Open `index.html`. The calculations are in `src/hesap.js`. Run the tests with `node --test`.

Built in December 2026.

## About this repository

- All sample data is fictional. Interface text and code comments are in Turkish.
- I defined the rules and reviewed the result. Code was developed with Claude (AI).
- No license is granted yet. Please contact me before reusing the code.
