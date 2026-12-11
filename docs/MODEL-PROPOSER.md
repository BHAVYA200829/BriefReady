# Model proposer

The model proposer is a second reader for the request. It runs after the rules proposer and only on fields the rules left open. Everything it suggests must pass the same verifier the rules proposals pass, or it is rejected and logged.

## What ships in this build

A local proposer, `public/js/model-proposer.js`. It runs offline, needs no key and no network, and reads the request a second time for readings the patterns miss:

- budgets written as words, such as "eighty thousand" or "one lakh fifty thousand"
- page and screen counts written as words past ten, such as "twelve pages"
- lengths, word counts and relative dates written as words, such as "sixty second" or "in five weeks"
- feature paraphrases, such as "pay online" for payment and "book a table" for booking
- content handover paraphrases, such as "we will send over all the photos and text"

Every proposal carries a verbatim quote. The proposer never invents a value. A budget proposal is only accepted when the phrase has money context, so "eighty thousand followers" is not read as a budget.

## The verifier gate

`Engine.verifyProposal(text, packId, proposal)` is the single gate for both proposers. It rejects a proposal when:

- the field does not exist in the active pack
- the value or the quote is empty
- the quote is not found verbatim in the source text
- the phrase does not support the field, using the same support checks as the rules

The ledger reports the model separately: `modelProposed`, `modelVerified` and `modelRejected`. Rejected model proposals are listed with the reason, prefixed "model proposal: ". The review page shows the model line when at least one proposal was made.

## Hosted model adapter

`server/lib/model.js` adds a hosted model behind the same gate. It is ready but not configured in this build, because no key is bundled. When both `BRIEFREADY_MODEL_URL` and `BRIEFREADY_MODEL_API_KEY` are set, `POST /api/model-review` sends the request to an OpenAI compatible chat completions endpoint and every returned proposal goes through `Engine.verifyProposal` before it reaches the page. `GET /api/model` reports whether the adapter is configured. Without those settings it answers 503 and the local proposer keeps working on its own.

No hosted language model is plugged in by default. Do not describe this build as having one.

## Measured results

On the 88 case suite, with the model on:

- 88 of 88 cases, 313 of 313 assertions
- field accuracy 100%
- quote validity 100%
- false confirmed 0
- model proposed 11, verified 11, rejected 0

With the model off (`Engine.analyse(text, packId, rate, { model: false })`):

- field accuracy 93.6%, 80 of 88 cases, quote validity 100%, false confirmed 0

Run it with `node scripts/model-test.js`. It fails unless accuracy rises with the model on and quote validity stays at 100% with zero false confirmed lines.

## What the model does not do

It does not override a rules result. If the rules already confirmed a field, model proposals for that field are skipped. It does not change the deadline resolver, the exposure math or the question ranking. It does not see the user's saved briefs. The hosted adapter, when configured, sends only the pasted request text and the pack id.
