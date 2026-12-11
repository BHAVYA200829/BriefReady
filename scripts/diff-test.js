/* Reply trail checks. A field that was Confirmed and is no longer Confirmed
   must be reported as reopened, which is the case a rebuild hides. */
"use strict";
const Engine = require("../public/js/engine.js");

const CASES = [
  {
    name: "a reply closes a decision",
    before: "Need a website. Modern look. Budget 80000.",
    after: "Need a website. Modern look. Budget 80000. Go live by 20 January.",
    expect: { resolvedMin: 1, reopened: 0 }
  },
  {
    name: "a reply drops a confirmed budget",
    before: "Need a website. Budget 80000. 5 pages.",
    after: "Need a website. 5 pages. Actually forget the budget for now.",
    expect: { resolvedMin: 0, reopenedMin: 1 }
  },
  {
    name: "a reply changes the page count",
    before: "Need a website with 5 pages. Budget 80000.",
    after: "Need a website with 9 pages. Budget 80000.",
    expect: { changedMin: 1, reopened: 0 }
  },
  {
    name: "a reply settles the date in festival words",
    before: "Need a website. Before Diwali. Budget 80000.",
    after: "Need a website. Before Diwali. Budget 80000. Go live by 20 January.",
    expect: { resolvedMin: 1 }
  }
];

let failed = 0;
console.log("Reply trail");
console.log("-----------");
CASES.forEach((c) => {
  const a = Engine.analyse(c.before, "web", 1200);
  const b = Engine.analyse(c.after, "web", 1200);
  const d = Engine.diff(a, b);
  const checks = [];
  if (c.expect.resolvedMin !== undefined) checks.push(["resolved", d.resolved.length >= c.expect.resolvedMin, d.resolved.length]);
  if (c.expect.reopened !== undefined) checks.push(["reopened", d.reopened.length === c.expect.reopened, d.reopened.length]);
  if (c.expect.reopenedMin !== undefined) checks.push(["reopened", d.reopened.length >= c.expect.reopenedMin, d.reopened.length]);
  if (c.expect.changedMin !== undefined) checks.push(["changed", d.changed.length >= c.expect.changedMin, d.changed.length]);
  const ok = checks.every((x) => x[1]);
  if (!ok) failed++;
  console.log((ok ? "pass  " : "FAIL  ") + c.name + "  " + checks.map((x) => x[0] + "=" + x[2]).join(" "));
});
console.log("-----------");
console.log(CASES.length - failed + " of " + CASES.length + " cases");
process.exit(failed ? 1 : 0);
