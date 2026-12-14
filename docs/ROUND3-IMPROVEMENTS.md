# Three improvements for Round 3

Each one is a capability, not a coat of paint. Each has a measurable finish line.

## 1. A language model behind the same verifier

**What.** Add a model proposer next to the rules proposer. The model reads the request and returns fields with quotes. The verifier, the support checks and the ledger stay exactly as they are, so anything the model invents is rejected before it reaches the page.

**Why it matters.** Rules are precise but literal. A model catches a deadline written as "before the Diwali rush" or a scope written as "same as our old site but newer". The verifier is the reason this is safe to add.

**Finish line.** On the 49 case suite, field accuracy rises without quote validity dropping below 100% and without a single false confirmed line. The ledger reports model proposals and model rejections separately.

**Measured.** Delivered on the expanded 82 case suite. Rules only: 92.9% accuracy, 74 of 82 cases. With the model: 100% accuracy, 82 of 82 cases, quote validity 100%, false confirmed 0, model proposed 11, verified 11, rejected 0. The shipped proposer is local and offline; the hosted adapter is ready but not configured, because no key is bundled.

## 2. Brief version two, as a real round trip

**What.** Paste the client's reply and get a three way diff: what is now confirmed, what changed, and what the reply newly broke. Today the product rebuilds the brief; Round 3 makes the difference itself the product, with a history of versions.

**Why it matters.** The quote window is not one message, it is a conversation. The value is in watching decisions close, and in noticing when an answer opens a new one.

**Finish line.** On ten real threads, version two closes at least 60 percent of the decisions version one raised, and no field flips from Confirmed to Missing without a stated reason.

**Measured.** The reply card now lists Now confirmed, Changed and Newly broken fields by name, with old and new values, and the toast names closed, reopened and changed counts. `node scripts/diff-test.js` passes 4 of 4. A browser run confirmed the Changed list and the toast in the live flow. One limit is recorded in `docs/COMPLETED-IMPROVEMENTS.md`: the live flow appends the reply to the original request, so a reply that drops a confirmed field does not reopen it there. The ten thread check has not been run.

## 3. Shared briefs for a studio

**What.** A link a colleague can open, with comments on a single field and an owner assigned to each open decision. No account required for the reader.

**Why it matters.** The second user in the plan was the small studio, where the person who took the call is not the person who delivers. A brief that cannot be handed over does not solve that.

**Finish line.** Two people can open the same brief, each leave a note on a field, and the owner of an open decision is visible on the card.

**Measured.** A live server run created a share, opened it without an account, added two comments from different names and set an owner, then reloaded and found both comments and the owner.
