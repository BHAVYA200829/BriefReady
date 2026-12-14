/* Localized names for engine text. The engine stays the source of
   truth for analysis; the words it composes (field labels, what a
   gap blocks, the readings of a vague word, month names in resolved
   dates) are looked up in the active dictionary, with the engine's
   English as the fallback. Values and quotes from the client's own
   request are never translated. */

export function slug(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

export function fieldLabel(t, pack, f) {
  if (!f) return "";
  const key = "field." + pack + "." + f.id;
  const v = t(key);
  return v === key ? f.label : v;
}

export function blocksText(t, blocks) {
  if (!blocks) return "";
  const key = "blocks." + slug(blocks);
  const v = t(key);
  return v === key ? blocks : v;
}

export function readingText(t, text) {
  if (!text) return "";
  const key = "reading." + slug(text);
  const v = t(key);
  return v === key ? text : v;
}

const MONTHS = ["january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december"];

/* Resolved dates come back as "19 December 2026". Swap the month name
   for the active language; the numbers stay as they are. */
export function localizeDate(t, text) {
  if (!text) return text;
  let out = String(text);
  MONTHS.forEach((m) => {
    const name = m.charAt(0).toUpperCase() + m.slice(1);
    if (out.includes(name)) out = out.split(name).join(t("month." + m));
  });
  return out;
}

export function whyText(t, q) {
  if (!q) return "";
  if (q.whyKind === "resolved") return t("why.resolved");
  if (q.whyKind === "unclear") {
    return t("why.unclear", { value: q.whyValue, blocks: blocksText(t, q.whyBlocks) || t("why.this") });
  }
  if (q.whyKind === "missing") return t("why.missing");
  return q.why || "";
}
