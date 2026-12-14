/* Model proposer, on against off. The model must raise field accuracy
   without quote validity dropping below 100 and without a single false
   confirmed line. Exits non zero if it does not. */
"use strict";
const Engine = require("../public/js/engine.js");
const Tests = require("../public/js/tests.js");

const rulesOnly = { analyse: (t, p, r) => Engine.analyse(t, p, r, { model: false }) };
const off = Tests.run(rulesOnly, 1200);
const on = Tests.run(Engine, 1200);

console.log("BriefReady model check");
console.log("----------------------");
console.log(`rules only   accuracy ${off.accuracy}%  quote validity ${off.spanValidity}%  false confirmed ${off.falseConfirmed}  cases ${off.casesPassed} of ${off.total}`);
console.log(`with model   accuracy ${on.accuracy}%  quote validity ${on.spanValidity}%  false confirmed ${on.falseConfirmed}  cases ${on.casesPassed} of ${on.total}`);
console.log(`model        proposed ${on.modelProposed}  verified ${on.modelVerified}  rejected ${on.modelRejected}`);

if (on.accuracy <= off.accuracy) {
  console.log("FAIL: the model did not raise field accuracy");
  process.exit(1);
}
if (on.spanValidity < 100 || on.falseConfirmed !== 0) {
  console.log("FAIL: quote validity dropped or a false confirmed line appeared");
  process.exit(1);
}
if (on.casesPassed !== on.total) process.exit(1);
console.log("pass: accuracy rose, quotes stayed at 100%");
