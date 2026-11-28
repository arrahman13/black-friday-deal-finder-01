// Rendering: turns deals into HTML. No state lives here — main.js owns the
// state and calls renderList / renderDetail, then wires the events.

import { discountPercent, dollarsSaved, verdict } from "./signals.js";
import { checkDate, escapeHtml, money, percent } from "./format.js";
import { sameProductElsewhere, verdictCounts } from "./filters.js";

// One small line icon per category, drawn as inline SVG (no network, no
// copied artwork). Kept geometric so they stay crisp at any size.
const ICONS = {
  "TVs": '<rect x="3" y="5" width="18" height="12" rx="1"/><path d="M9 21h6M12 17v4"/>',
  "Audio": '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="7" rx="2"/><rect x="17" y="13" width="4" height="7" rx="2"/>',
  "Laptops": '<rect x="4" y="5" width="16" height="11" rx="1"/><path d="M2 19h20"/>',
  "Phones & Tablets": '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
  "Components": '<rect x="6" y="6" width="12" height="12" rx="1"/><rect x="10" y="10" width="4" height="4"/><path d="M9 6V3M15 6V3M9 21v-3M15 21v-3M6 9H3M6 15H3M21 9h-3M21 15h-3"/>',
  "E-readers": '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
  "Gaming": '<rect x="3" y="8" width="18" height="9" rx="4"/><path d="M8 11v3M6.5 12.5h3"/><circle cx="16" cy="11.5" r="0.6"/><circle cx="18" cy="13.5" r="0.6"/>',
  "Home & Kitchen": '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/>',
  "Toys": '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/><path d="M11 8h4v4M13 12V8"/>',
  "Beauty & Care": '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
};

export function categoryIcon(category) {
  const path = ICONS[category] || ICONS["Home & Kitchen"];
  return (
    '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    path + "</svg>"
  );
}

function verdictChip(deal) {
  const v = verdict(deal);
  return (
    '<span class="verdict verdict-' + v.key + '">' +
    escapeHtml(v.label) + " · " + escapeHtml(v.blurb) +
    "</span>"
  );
}

export function dealCard(deal) {
  const pct = discountPercent(deal);
  const note = deal.note
    ? '<p class="note">Condition: ' + escapeHtml(deal.note) + "</p>"
    : "";
  const compare = deal.group
    ? '<p class="compare-hint">Same product at other stores — open for the comparison.</p>'
    : "";
  return (
    '<article class="card" data-id="' + deal.id + '">' +
    '<div class="tile" aria-hidden="true">' + categoryIcon(deal.category) + "</div>" +
    '<div class="card-body">' +
    '<div class="card-top"><span class="cat">' + escapeHtml(deal.category) + "</span>" +
    '<span class="store">' + escapeHtml(deal.store) + "</span></div>" +
    '<h3><a href="#/deal/' + deal.id + '">' + escapeHtml(deal.title) + "</a></h3>" +
    '<p class="prices"><span class="price">' + money(deal.price) + "</span> " +
    '<span class="was">' + money(deal.was) + "</span> " +
    '<span class="off">' + percent(pct) + "</span></p>" +
    '<p class="save">Save ' + money(dollarsSaved(deal)) + "</p>" +
    verdictChip(deal) +
    note + compare +
    '<p class="meta">Checked ' + checkDate(deal.checked) + " · " + escapeHtml(deal.source) + "</p>" +
    '<a class="cta" href="' + escapeHtml(deal.url) + '" target="_blank" rel="noopener">View at ' +
    escapeHtml(deal.store) + " &rarr;</a>" +
    "</div></article>"
  );
}

export function summaryBar(total, shown, counts) {
  return (
    '<p class="summary"><strong>' + shown + " of " + total + " deals</strong> · " +
    counts.record + " lowest ever · " + counts.strong + " strong · " +
    counts.good + " good · " + counts.routine + " routine</p>"
  );
}

export function renderList(root, deals, shown, allCount) {
  const counts = verdictCounts(shown);
  if (shown.length === 0) {
    root.innerHTML =
      '<p class="empty">No deals match. Clear the search or loosen the filters.</p>';
    return;
  }
  root.innerHTML =
    summaryBar(allCount, shown.length, counts) +
    '<div class="grid">' + shown.map(dealCard).join("") + "</div>";
}

export function renderDetail(root, deal, allDeals) {
  const pct = discountPercent(deal);
  const v = verdict(deal);
  const others = sameProductElsewhere(allDeals, deal);
  const compareRows = others
    .map(
      (o) =>
        "<tr><td>" + escapeHtml(o.store) + "</td><td>" + money(o.price) + "</td><td>" +
        percent(discountPercent(o)) + "</td><td>" +
        '<a href="#/deal/' + o.id + '">Open</a></td></tr>',
    )
    .join("");
  const compare =
    others.length > 0
      ? "<section class=\"compare\"><h2>Same product elsewhere</h2>" +
        "<table><thead><tr><th>Store</th><th>Price</th><th>Discount</th><th></th></tr></thead>" +
        "<tbody><tr class=\"here\"><td>" + escapeHtml(deal.store) + " (this deal)</td><td>" +
        money(deal.price) + "</td><td>" + percent(pct) + "</td><td></td></tr>" +
        compareRows + "</tbody></table></section>"
      : "";
  const note = deal.note
    ? '<p class="note big">Condition: ' + escapeHtml(deal.note) + "</p>"
    : "";
  root.innerHTML =
    '<p class="back"><a href="#/">&larr; All deals</a></p>' +
    '<article class="detail">' +
    '<div class="detail-head"><div class="tile big" aria-hidden="true">' + categoryIcon(deal.category) + "</div>" +
    "<div><h2>" + escapeHtml(deal.title) + "</h2>" +
    '<p class="card-top"><span class="cat">' + escapeHtml(deal.category) + "</span>" +
    '<span class="store">' + escapeHtml(deal.store) + "</span></p></div></div>" +
    '<p class="prices big"><span class="price">' + money(deal.price) + "</span> " +
    '<span class="was">' + money(deal.was) + "</span> " +
    '<span class="off">' + percent(pct) + "</span></p>" +
    '<p class="save">Save ' + money(dollarsSaved(deal)) + " vs the store's usual price.</p>" +
    '<p class="verdict verdict-' + v.key + ' big">' + escapeHtml(v.label) + " — " +
    escapeHtml(v.blurb) + "</p>" +
    note +
    '<p class="meta big">Price checked ' + checkDate(deal.checked) +
    " by this finder. Source: " + escapeHtml(deal.source) + ".</p>" +
    '<a class="cta big" href="' + escapeHtml(deal.url) + '" target="_blank" rel="noopener">View at ' +
    escapeHtml(deal.store) + " &rarr;</a>" +
    "</article>" +
    compare;
}
