# Testing

Everything below was run on the build in this repository. No figure here is typed by hand.

## Commands

```bash
npm run check    # house rules across 67 files
npm test         # 88 fixtures, 313 assertions
node scripts/model-test.js  # model off versus on, same 88 fixtures
node scripts/diff-test.js     # reply trail, 4 cases
node scripts/api-test.cjs     # signup, login, save, share, delete
node scripts/edge-test.cjs    # empty, junk, 12k characters, repeat, mobile
npm run build
```

## Results

| Check | Result |
| --- | --- |
| House rules, 67 files | pass: no em dashes, no purple, no gradients, no pills, no emoji, no AI badge |
| Product suite | 88 of 88 cases, 313 of 313 assertions |
| Field accuracy | 100% |
| Quote validity | 100% |
| False confirmed | 0 |
| Model proposed / verified / rejected | 11 / 11 / 0 |
| Model off, same suite | 93.6% accuracy, 80 of 88 cases, quote validity 100%, false confirmed 0 |
| Vague recall | 100% |
| Reply trail | 4 of 4 cases, including a reopened decision |
| Share flow | link created, opened without an account, comment added, owner set, both survived a reload |

## Browser check, 10 December 2026

The built app was opened in a headless browser and driven through the Review page:

- a request with a contact form and no budget reviewed cleanly, budget missing
- a reply adding payment and a budget in words ("eighty thousand") produced version 2 with Budget confirmed, quoting "eighty thousand", and the ledger line "Model proposer: 1 proposed, 1 verified, 0 rejected"
- the reply card listed Changed (1): Features, was "contact form", now "contact form, payment"
- the toast read "1 decision closed · 1 changed"
- the case suite ran in the browser: 88 of 88 cases, field accuracy 100%, with the "model proposals verified" metric shown
- mobile at 390px: no horizontal scroll

One limit found by the same run: a reply of "forget the budget for now" did not reopen the budget in the live flow, because the reply is appended to the original request and the old wording stays in the text. The diff function still reports it when the text is rewritten (`node scripts/diff-test.js`, 4 of 4). See `docs/COMPLETED-IMPROVEMENTS.md`.

## Edge cases, run in a browser

| Case | What happened |
| --- | --- |
| Empty input | Toast says "Paste a request first". Nothing renders. No error. |
| Nonsense input | Clarity 0, nothing confirmed, no crash. The product says it found nothing rather than guessing. |
| 12,000 characters | Reviewed in about two seconds, clarity 41, no crash. |
| Repeated runs | Four runs in a row, four boards rendered. |
| Mobile at 390px | No horizontal scroll. The Progress panel is 358px wide and readable. |

## What is not tested

- Safari and Firefox. Browser runs used Chromium.
- Real phones. Mobile was checked by viewport, not on a device.
- A judge's own network. The review runs in the browser and needs no network, but the accounts and sharing need the Node host.
- Festival dates beyond 2027. The table holds 2026 and 2027.
- Ten real threads for the version two finish line. The diff cases are synthetic.
