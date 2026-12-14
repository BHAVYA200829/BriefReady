import { moneyIn } from "./format.js";
import { fieldLabel, localizeDate } from "./fieldText.js";

/* A short plain version of the brief, written for the client to read
   and approve. Only confirmed lines are used, nothing is invented, and
   anything still open is named at the end so the client knows what is
   left to agree on. Returns an array of paragraphs, in the site
   language; the client's own values stay as written. */
export function clientSummary(result, currency, t) {
  const fields = result.fields || [];
  const byId = {};
  fields.forEach((f) => { byId[f.id] = f; });
  const conf = (id) => (byId[id] && byId[id].status === "confirmed" ? byId[id] : null);
  const open = fields.filter((f) => f.status !== "confirmed");

  const paras = [];
  const first = [];
  const what = conf("deliverable");
  if (what) first.push(t("summary.askedFor", { value: what.value }));
  else first.push(t("summary.thisIs", { pack: t("pack." + result.pack) }));

  const budget = conf("budget");
  if (budget) {
    const v = String(budget.value || "").trim();
    first.push(t("summary.budget", { value: /^[\d,]/.test(v) ? "₹" + v : v }));
  }
  const date = conf("delivery_date");
  if (date) {
    const when = date.resolved ? localizeDate(t, date.resolved.toText) : date.value;
    first.push(t("summary.needBy", { when }));
  }
  paras.push(first.join(" "));

  const used = { deliverable: 1, budget: 1, delivery_date: 1 };
  const rest = fields.filter((f) => f.status === "confirmed" && !used[f.id]).slice(0, 5);
  if (rest.length) {
    paras.push(t("summary.also", {
      lines: rest.map((f) => fieldLabel(t, result.pack, f) + ": " + f.value).join("; ")
    }));
  }

  const tail = [];
  if (open.length) {
    tail.push(t("summary.stillAgree", {
      lines: open.slice(0, 6).map((f) => fieldLabel(t, result.pack, f)).join(", ")
    }));
  }
  const risk = result.risk || {};
  if (risk.highHours > 0) {
    tail.push(t("summary.estimate", {
      low: risk.lowHours,
      high: risk.highHours,
      lowMoney: moneyIn(risk.lowMoney, currency),
      highMoney: moneyIn(risk.highMoney, currency),
      rate: moneyIn(risk.rate, currency)
    }));
  }
  if (tail.length) paras.push(tail.join(" "));
  return paras;
}

export function clientSummaryText(result, currency, t) {
  return clientSummary(result, currency, t).join("\n\n");
}
