import { moneyIn } from "./format.js";

/* A short plain version of the brief, written for the client to read
   and approve. Only confirmed lines are used, nothing is invented, and
   anything still open is named at the end so the client knows what is
   left to agree on. Returns an array of paragraphs. */
export function clientSummary(result, currency) {
  const fields = result.fields || [];
  const byId = {};
  fields.forEach((f) => { byId[f.id] = f; });
  const conf = (id) => (byId[id] && byId[id].status === "confirmed" ? byId[id] : null);
  const open = fields.filter((f) => f.status !== "confirmed");

  const paras = [];
  const first = [];
  const what = conf("deliverable");
  if (what) first.push("You asked for " + what.value + ".");
  else first.push("This is a " + (result.packLabel || "brief") + " brief.");

  const budget = conf("budget");
  if (budget) {
    const v = String(budget.value || "").trim();
    first.push("The budget is " + (/^[\d,]/.test(v) ? "\u20B9" + v : v) + ".");
  }
  const date = conf("delivery_date");
  if (date) {
    const when = date.resolved ? date.resolved.toText : date.value;
    first.push("You need it by " + when + ".");
  }
  paras.push(first.join(" "));

  const used = { deliverable: 1, budget: 1, delivery_date: 1 };
  const rest = fields.filter((f) => f.status === "confirmed" && !used[f.id]).slice(0, 5);
  if (rest.length) {
    paras.push("Also confirmed: " + rest.map((f) => f.label + ": " + f.value).join("; ") + ".");
  }

  const tail = [];
  if (open.length) {
    tail.push("We still need to agree on: " + open.slice(0, 6).map((f) => f.label).join(", ") + ".");
  }
  const risk = result.risk || {};
  if (risk.highHours > 0) {
    tail.push("Estimated " + risk.lowHours + " to " + risk.highHours + " hours, " +
      moneyIn(risk.lowMoney, currency) + " to " + moneyIn(risk.highMoney, currency) +
      " at " + moneyIn(risk.rate, currency) + " an hour.");
  }
  if (tail.length) paras.push(tail.join(" "));
  return paras;
}

export function clientSummaryText(result, currency) {
  return clientSummary(result, currency).join("\n\n");
}
