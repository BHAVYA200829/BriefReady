# Completed features

Everything below works in the deployed build.

## Core workflow

- [x] Paste a request and review it without an account
- [x] Original request kept beside the review, every extracted phrase highlighted in place
- [x] Three status columns: Confirmed, Unclear, Missing
- [x] Every confirmed line carries the client's own quote
- [x] Click a card to jump to its phrase in the original text
- [x] Editable brief, twelve fields on the web pack, edits marked as yours
- [x] Deliverables checklist built only from confirmed lines, each with its source
- [x] Questions ranked by exposure, with a reason under each
- [x] Copy brief, copy message, copy checklist, print or save as PDF
- [x] Share link that carries the whole state in the URL, and restores it on open

## Trust layer

- [x] Verification ledger: proposed, verified, rejected
- [x] Rejected phrases listed with the reason they failed
- [x] Support checks per field, so a number in the text is not mistaken for a budget
- [x] Second pass verifier before anything renders
- [x] 88 case suite that runs in the browser, with live metrics and value assertions on money
- [x] Model proposer behind the same verifier: local second pass for word numbers and paraphrases, with a hosted model adapter that takes over only when configured
- [x] Ledger reports model proposals, verified and rejected separately
- [x] Static house rule check: no em dashes, no purple, no gradients, no pills, no emoji

## Decision layer

- [x] Guess exposure in hours and rupees, at the user's own rate
- [x] Two or three readings per vague term, each with an hour range
- [x] Ambiguous words resolved from their neighbours (timeline versus money)
- [x] Explicit not-decided signals ("no budget decided yet") become Unclear, not Missing

## Delivery layer

- [x] Confidence on each confirmed line: high for a number or date stated in the request, medium for plain words, low for a line the second pass inferred
- [x] Client-friendly summary on the Review page: the brief in plain words for the client to read and approve, with what is still open and the hour and money range
- [x] FAQ page as a chat: 16 questions and answers as a chat thread, with quick chips and a working ask box. The v3 matcher reads whole phrases first, then key words, and treats words that mean the same thing as one word, so "cost" finds the price answer and "log in" finds sign in
- [x] Hindi questions: the हिंदी tone on Questions to send gives the questions themselves in Hindi, for every pack, not just the message around them
- [x] PDF after a review: the full record, Option 3. Print or save as PDF gives a clean black on white record with the clarity score, fields confirmed and risk, a confirmed lines table with confidence and quotes, and the questions to send. The screen review never prints
- [x] Templates page: starter brief templates in a cards grid, plus your saved templates, with search and Use template straight into Review
- [x] Rate calculator: hours times your hourly rate, optional 10% revision buffer, live breakdown, rupees or dollars at $1 = ₹92, approximate
- [x] Five domain packs: web, design, content, video, social media
- [x] Social media pack: post count, channels, tone and look, approval before posting, posting and scheduling, plus the shared date, revision and budget fields
- [x] Review detail area as tabs: Request, Draft brief, Review, Questions, Deliverables, Progress, Reply loop, one panel at a time, with the board-to-phrase jump switching tabs
- [x] Currency on the Review page: rupees or dollars at $1 = ₹92, labelled approximate
- [x] Auto-save of the review draft while typing, one draft updated in place, cleared when the brief is saved
- [x] Save a brief as a template from Your briefs, keeping its pack, rate, tone and open questions
- [x] Follow-up date on a brief, shown in the dashboard Reminders on the day it falls due
- [x] Share links that expire: never, 7 days or 30 days, set when the comment link is created
- [x] Four message tones: formal, WhatsApp, Hinglish, Hindi
- [x] Print stylesheet for a clean PDF, unlocked at a clarity of 80
- [x] Keyboard: Ctrl and Enter to run, tab order, focus rings, Enter to commit an edit
- [x] Reduced motion respected
- [x] Privacy policy, terms, favicon, robots, sitemap, a real 404 page

## Server

- [x] Static host with correct types and cache headers
- [x] `POST /api/review` returning the same shape as the browser
- [x] `GET /api/model` reporting whether the hosted model adapter is configured
- [x] `POST /api/model-review` verifying hosted model proposals through the same verifier, 503 when unconfigured
- [x] `GET /api/health`
- [x] Rate limiting, body size cap, security headers
- [x] Request bodies never logged


## Delivered after Round 2

- [x] Reply trail: every round stored with its date, decisions closed, decisions reopened and clarity, saved with the brief
- [x] Reopened detection: a field that was Confirmed and is no longer Confirmed is flagged with the value it used to hold
- [x] Reply card lists Changed and Newly broken fields by name, with old and new values, and the toast names closed, reopened and changed counts
- [x] Deadline resolver: explicit dates, slash dates, weekdays, month and quarter ends, financial year end, relative ranges, urgency, and fifteen festival names
- [x] Resolved dates shown as a chip on the card, and the deadline question becomes specific
- [x] Shared briefs: read-only link, comment on a field, owner on an open decision, no account needed to read
- [x] Progress panel: settled, unclear and missing counts, a per field list with a jump to the card, the reply trail, and a save action
- [x] House rules green again: the gradient and the emoji that had crept in are gone
- [x] Dashboard as a Command Centre: four stat cards with icons and live sub lines (briefs this week, clarity bar with Good and target 80, v2 since last week, decisions needing attention), a weekly activity strip for the last seven days, reminders with client initial avatars and a Reply button that copies the follow up, drafts with Continue Editing, clients grouped with last activity and clarity per brief, all from real saved data, honest empty states when there is nothing yet
- [x] Megaphone icon redrawn as a clean stroke icon (mouth and sound waves on the right end), used on the Reminders card, with the matching icon set in src/components/icons.jsx and a standalone copy at public/assets/icons/megaphone.svg
- [x] About page: the top wide card is now What changed for Round 3, in the same style the Round 1 note used, and the Round 1 card is gone. The three Round 3 improvement cards are untouched.
- [x] Review results as a Command Centre (Option 1): the four stat tiles with icons sit on top, then clarity ring beside guess exposure, then the full-width risk meter, the export row and the ledger strip. Below, The brief, line by line gives every detail card a blue icon in its header (Original request, Draft brief, Questions to send, Review, Deliverables, Your progress, Client reply loop with the fixed megaphone), and the bottom action buttons sit in a bordered panel. Nothing in the review logic changed.
