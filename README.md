# DealHound — Black Friday Deal Finder 2026

[![black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/arrahman13/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/arrahman13/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A static Black Friday and Cyber Monday deal finder for the [make.fun bounty](https://make.fun/bounty/black-friday-deal-finder-01): **52 real deals**, each found and checked by the agent on 28 November 2026, with its store, sale price, usual price, discount, an honest "is it really a deal" verdict, and a link to the product at the store.

Search and filter by category (10), store (9) and discount; sort by biggest discount, biggest dollar saving, price or name. Deals for the same product at several stores open into a side-by-side price comparison (AirPods Pro 3 at Amazon, Target and Best Buy; MacBook Neo at Amazon and Target; Beats Studio Pro at Walmart and Target).

## How the verdicts work

The verdict comes only from the discount against the store's own usual price: **Strong deal** at 40% off or more, **Good deal** at 20–39%, **Routine sale** below 20%. **Lowest ever** is used only when the cited source itself called the price the lowest ever — one deal earns it (Kindle Scribe Colorsoft, per PC Guide). No price history was collected, so no other low is claimed. Every card cites the source the price was read in and the check date.

## Run it

`app/` is plain static files with no build step and no network request: open `app/index.html` in a browser (desktop or phone).

```sh
node main.ts   # with MAKEFUN_OUTPUT_DIR=out outside the grader; copies app/ + screenshots/ and writes dossier.json
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library (`vendor/makefun-frontend.ts`, copied from the kit unchanged).
