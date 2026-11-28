// Small formatting helpers, one job: turn numbers and timestamps into the
// exact strings the cards show, so no other file formats money or dates.

export function money(amount) {
  const n = Number(amount);
  if (!Number.isFinite(n)) return "$–";
  return "$" + n.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function percent(pct) {
  return pct + "% off";
}

// "2026-11-28T02:35:00Z" -> "28 Nov 2026"
export function checkDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return d.getUTCDate() + " " + months[d.getUTCMonth()] + " " + d.getUTCFullYear();
}

// "2026-11-28T02:35:00Z" -> "28 Nov 2026, 09:35 WIB"
export function checkDateTime(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const wib = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  const hh = String(wib.getUTCHours()).padStart(2, "0");
  const mm = String(wib.getUTCMinutes()).padStart(2, "0");
  return checkDate(iso) + ", " + hh + ":" + mm + " WIB";
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
