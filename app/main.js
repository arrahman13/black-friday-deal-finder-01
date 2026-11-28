// Wiring: owns the filter state, builds the filter controls, renders the
// list or a deal detail from the hash route, and re-renders on every
// change. All searching, filtering and sorting lives in filters.js; all
// HTML lives in views.js.

import { CATEGORIES, STORES, deals } from "./data.js";
import { SORTS, applyFilters, defaultState } from "./filters.js";
import { renderDetail, renderList } from "./views.js";

const root = document.getElementById("app");
const searchInput = document.getElementById("search");
const chipsRow = document.getElementById("chips");
const storeSelect = document.getElementById("store");
const minDiscountSelect = document.getElementById("min-discount");
const sortSelect = document.getElementById("sort");

const state = defaultState();

function buildChips() {
  const names = ["All", ...CATEGORIES];
  chipsRow.innerHTML = names
    .map(
      (name) =>
        '<button type="button" class="chip" data-category="' + name + '" aria-pressed="' +
        (state.category === name ? "true" : "false") + '">' + name + "</button>",
    )
    .join("");
}

function buildStoreOptions() {
  storeSelect.innerHTML = ["All", ...STORES]
    .map((name) => '<option value="' + name + '">' + name + "</option>")
    .join("");
}

function buildSortOptions() {
  sortSelect.innerHTML = SORTS.map(
    (s) => '<option value="' + s.key + '">' + s.label + "</option>",
  ).join("");
  sortSelect.value = state.sort;
}

function render() {
  const shown = applyFilters(deals, state);
  renderList(root, deals, shown, deals.length);
}

function renderRoute() {
  const hash = window.location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([\w-]+)$/);
  if (dealMatch) {
    const deal = deals.find((d) => d.id === dealMatch[1]);
    if (deal) {
      renderDetail(root, deal, deals);
      return;
    }
  }
  const catMatch = hash.match(/^#\/cat\/(.+)$/);
  if (catMatch) {
    const category = decodeURIComponent(catMatch[1]);
    if (CATEGORIES.includes(category)) {
      state.category = category;
      buildChips();
    }
  }
  render();
}

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  render();
});

chipsRow.addEventListener("click", (event) => {
  const button = event.target.closest(".chip");
  if (!button) return;
  state.category = button.dataset.category;
  buildChips();
  render();
});

storeSelect.addEventListener("change", () => {
  state.store = storeSelect.value;
  render();
});

minDiscountSelect.addEventListener("change", () => {
  state.minDiscount = Number(minDiscountSelect.value);
  render();
});

sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  render();
});

window.addEventListener("hashchange", renderRoute);

buildChips();
buildStoreOptions();
buildSortOptions();
renderRoute();
