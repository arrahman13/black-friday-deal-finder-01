// Search, filter and sort. Pure functions over the deal list: given the
// deals and a state { query, category, store, minDiscount, sort }, they
// return the deals to show, in order. Nothing here touches the DOM.

import { discountPercent, dollarsSaved, verdict } from "./signals.js";

export const SORTS = [
  { key: "discount", label: "Biggest discount" },
  { key: "saved", label: "Biggest $ saving" },
  { key: "price-asc", label: "Lowest price" },
  { key: "price-desc", label: "Highest price" },
  { key: "name", label: "Name A–Z" },
];

export function defaultState() {
  return { query: "", category: "All", store: "All", minDiscount: 0, sort: "discount" };
}

function matchesQuery(deal, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = (deal.title + " " + deal.store + " " + deal.category).toLowerCase();
  return q.split(/\s+/).every((word) => hay.includes(word));
}

export function applyFilters(deals, state) {
  const out = deals.filter((deal) => {
    if (!matchesQuery(deal, state.query)) return false;
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (discountPercent(deal) < state.minDiscount) return false;
    return true;
  });
  const sorted = out.slice();
  if (state.sort === "discount") {
    sorted.sort((a, b) => discountPercent(b) - discountPercent(a) || dollarsSaved(b) - dollarsSaved(a));
  } else if (state.sort === "saved") {
    sorted.sort((a, b) => dollarsSaved(b) - dollarsSaved(a) || discountPercent(b) - discountPercent(a));
  } else if (state.sort === "price-asc") {
    sorted.sort((a, b) => a.price - b.price);
  } else if (state.sort === "price-desc") {
    sorted.sort((a, b) => b.price - a.price);
  } else {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  }
  return sorted;
}

// Deals for the same product at other stores, cheapest first, excluding
// the deal itself. Powers the "same product elsewhere" comparison.
export function sameProductElsewhere(deals, deal) {
  if (!deal.group) return [];
  return deals
    .filter((d) => d.group === deal.group && d.id !== deal.id)
    .sort((a, b) => a.price - b.price);
}

// Verdict counts across a list, for the summary bar.
export function verdictCounts(deals) {
  const counts = { record: 0, strong: 0, good: 0, routine: 0 };
  for (const deal of deals) counts[verdict(deal).key] += 1;
  return counts;
}
