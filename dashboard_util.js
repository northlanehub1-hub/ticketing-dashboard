// Shared, unit-tested helpers for the founder dashboard.
// esc() neutralises stored-XSS; pageAll() defeats PostgREST's 1000-row cap.

// HTML-escape any DB value before it is placed into innerHTML.
export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function money(n) {
  return (Number(n) || 0).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

// Paginated PostgREST GET: loops with limit/offset until a short page is returned,
// so totals beyond 1,000 (and 100,000) are complete, never silently truncated.
export async function pageAll(baseRestUrl, pathAndQuery, headers, fetchImpl) {
  const f = fetchImpl || fetch;
  const PAGE = 1000;
  let offset = 0;
  const out = [];
  for (;;) {
    const sep = pathAndQuery.includes("?") ? "&" : "?";
    const url = `${baseRestUrl.replace(/\/$/, "")}/${pathAndQuery}${sep}limit=${PAGE}&offset=${offset}`;
    const r = await f(url, { headers });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const rows = await r.json();
    out.push(...rows);
    if (rows.length < PAGE) break;
    offset += PAGE;
  }
  return out;
}
