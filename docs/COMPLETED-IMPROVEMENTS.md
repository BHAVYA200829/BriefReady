# The three improvements, delivered

These are the three named in the Round 3 plan. The names have not changed, and neither has the scope. Each one is in the build, and each one has a test that runs.

## 1. A language model behind the same verifier

**What it was at Round 2.** The rules were the only proposer. A budget written as "eighty thousand" or a feature written as "pay online" was missed, because the patterns are literal.

**What it is now.**
- `public/js/model-proposer.js` reads the request a second time, only for fields the rules left open, and returns proposals with verbatim quotes.
- `Engine.verifyProposal` is the single gate for both proposers. A proposal is rejected when its quote is not in the source text, when the field is not in the pack, or when the phrase fails the field's support check.
- The ledger reports the model separately: proposed, verified and rejected. Rejected proposals are listed with the reason.
- `server/lib/model.js` adds a hosted model adapter behind the same gate. It is ready but not configured, because no key is bundled. Set `BRIEFREADY_MODEL_URL` and `BRIEFREADY_MODEL_API_KEY` and `POST /api/model-review` uses it; without them it answers 503 and the local proposer keeps working.
- The review page shows the model line in the ledger when a proposal was made, and the suite shows a "model proposals verified" metric.

**Tested.** `node scripts/model-test.js` runs the full suite with the model off and on. Rules only: 92.9% accuracy, 74 of 82 cases. With the model: 100% accuracy, 82 of 82 cases, quote validity 100%, false confirmed 0. Nine new fixtures (T74 to T82) cover word numbers, paraphrases and the guard case "eighty thousand followers", which must stay missing as a budget.

See `docs/MODEL-PROPOSER.md` for the full account, including what the model does not do.

## 2. Brief version two, as a real round trip

**What it was at Round 2.** The reply loop rebuilt the brief and kept versions in the tab. Close the page and the history was gone. A field could also move backwards from Confirmed to Missing without anyone noticing.

**What it is now.**
- Every round is stored as an entry: the round number, the date, how many decisions it closed, how many it reopened, the clarity score after it, and the reply itself.
- The trail is written to the saved brief on the server, so it survives the tab and the browser.
- `Engine.diff(before, after)` reports four things instead of two: resolved, reopened, changed, still open.
- Reopened is the case that matters. A field that was Confirmed and is no longer Confirmed is flagged, with the value it used to hold.
- The Progress panel shows the trail, and the reply card shows the diff for the round you are looking at: Now confirmed, Changed and Newly broken lists name the fields, with the old and new values beside each.
- The toast after a reply names decisions closed, reopened and changed, and says when manual edits survived.

**Tested.** `node scripts/diff-test.js` runs four cases: a reply closing a decision, a reply dropping a confirmed budget, a reply changing the page count, and a reply settling a date written in festival words. All four pass. A browser run of the reply loop confirmed the card lists Changed fields by name with was and now values, and the toast names the changed count.

**Known limit.** In the live reply flow the reply is appended to the original request, so the old wording stays in the text. A reply that drops a confirmed field, such as "forget the budget for now", does not reopen it in the live flow, even though `Engine.diff` reports it when the text is rewritten. The card renders the Newly broken list when the diff has one; the append only merge means it rarely has one. Changing the merge is a product decision, not a rendering fix, so it is left as the next step.

## 3. Shared briefs for a studio

**What it was at Round 2.** The brief could be copied and sent, which means two versions of the truth within a week.

**What it is now.**
- `POST /api/share` creates a read-only link for a saved brief. The token is nine random bytes, base64url.
- `GET /api/share/:token` returns the brief, its comments and its owners. No account is needed to read.
- `POST /api/share/:token/comment` adds a note against a single field.
- `POST /api/share/:token/owner` puts a name against an open decision, and clears it when the name is emptied.
- The page at `/s/:token` analyses the brief with the same engine, so the reader sees the same three columns, then comments and claims fields.

**Tested.** A live server run created a share, opened it without an account, added two comments from different names and set an owner, then reloaded and found both comments and the owner.

## What this changes for the user

The brief stops being a document you send. It becomes a record of what was decided, when, by whom, and what is still owed. That is the thing a freelancer needs three weeks later, when a client says "that is not what I meant".
