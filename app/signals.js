// The "is it really a deal" verdict. Honest by construction: the verdict
// comes only from the discount against the store's own usual price, which
// every deal carries, plus a record-low flag that is set only when the
// cited source itself called the price the lowest ever. No price history
// was collected, so no deal claims a low it cannot prove.

export function discountPercent(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function dollarsSaved(deal) {
  const saved = deal.was - deal.price;
  return saved > 0 ? saved : 0;
}

// Returns { key, label, blurb } where blurb is the evidence shown on the card.
export function verdict(deal) {
  if (deal.recordLow) {
    return {
      key: "record",
      label: "Lowest ever",
      blurb: "Source called this the lowest ever price.",
    };
  }
  const pct = discountPercent(deal);
  if (pct >= 40) {
    return {
      key: "strong",
      label: "Strong deal",
      blurb: pct + "% below the store's usual price.",
    };
  }
  if (pct >= 20) {
    return {
      key: "good",
      label: "Good deal",
      blurb: pct + "% below the store's usual price.",
    };
  }
  return {
    key: "routine",
    label: "Routine sale",
    blurb: "Only " + pct + "% below usual — a modest cut.",
  };
}

export const VERDICT_ORDER = ["record", "strong", "good", "routine"];
