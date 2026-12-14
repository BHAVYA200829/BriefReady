/* BriefReady model proposer
 * A second proposer that sits behind the same verifier as the rules
 * proposer. It reads the request and returns fields with quotes, and the
 * engine checks every proposal before it can confirm a field: the quote
 * must be an exact phrase from the source text, and the value must be
 * derivable from that quote alone. Anything invented is rejected.
 *
 * What ships in this file is the local proposer. It runs with no network
 * and no key, and it covers the readings the rules miss: numbers written
 * as words ("eighty thousand", "twelve hundred words"), counts past ten
 * ("twelve pages"), relative dates written as words ("in five weeks"),
 * and paraphrases ("pay online", "book a table", "send over").
 *
 * A hosted language model can replace this file without touching the
 * verifier. server/lib/model.js holds that adapter: when the
 * BRIEFREADY_MODEL_API_KEY and BRIEFREADY_MODEL_URL settings are set,
 * POST /api/model-review sends the request to the hosted model and runs
 * its proposals through the same Engine.verifyProposal check. No key is
 * bundled in this repository, so the local proposer is what runs until
 * a key is configured. See docs/MODEL-PROPOSER.md.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.BriefModelProposer = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VERSION = "1.0.0";

  var ONES = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
    eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
    fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18,
    nineteen: 19 };
  var TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60,
    seventy: 70, eighty: 80, ninety: 90 };
  var SCALES = { hundred: 100, thousand: 1000, lakh: 100000, lac: 100000,
    lacs: 100000, lakhs: 100000, crore: 10000000, crores: 10000000, cr: 10000000 };

  var NUMWORD = "(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|" +
    "twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|" +
    "twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|" +
    "hundred|thousand|lakh|lacs?|crore|crores?|cr)";

  var NOT_MONEY = ["followers", "users", "downloads", "visitors", "members",
    "likes", "subscribers", "clients", "customers", "people", "products",
    "posts", "words", "pages", "screens", "hours", "days", "weeks",
    "months", "years", "emails", "calls", "reels", "videos", "percent"];

  /* Turn number words into a number. "one lakh fifty thousand" is
     150000, "twelve hundred" is 1200, "ninety" is 90. Returns 0 when
     the words hold no number at all. */
  function wordsToNumber(words) {
    var tokens = String(words || "").toLowerCase().split(/[\s-]+/).filter(Boolean);
    var total = 0, current = 0, seen = false;
    tokens.forEach(function (t) {
      if (ONES[t]) { current += ONES[t]; seen = true; }
      else if (TENS[t]) { current += TENS[t]; seen = true; }
      else if (t === "hundred") { current = (current || 1) * 100; seen = true; }
      else if (SCALES[t]) { total += (current || 1) * SCALES[t]; current = 0; seen = true; }
    });
    total += current;
    return seen ? total : 0;
  }

  /* Find the number words inside a quote and read them. Used by the
     verifier to check that a proposed budget value is the number the
     quote actually holds, not a number the proposer made up. */
  function numberFromQuote(quote) {
    var re = new RegExp("\\b((?:" + NUMWORD + ")(?:\\s+" + NUMWORD + ")*)\\b", "gi");
    var best = 0, m;
    while ((m = re.exec(String(quote || ""))) !== null) {
      var n = wordsToNumber(m[1]);
      if (n > best) best = n;
    }
    return best || null;
  }

  function firstWordAfter(text, end) {
    var rest = String(text).slice(end).match(/^\s*([A-Za-z]+)/);
    return rest ? rest[1].toLowerCase() : "";
  }

  function moneyContext(text, start) {
    var before = String(text).slice(Math.max(0, start - 30), start);
    return /(budget|rupees?|\brs\.?|price|cost|pay|fee|quote)/i.test(before);
  }

  function propose(text) {
    text = String(text || "");
    var out = [];
    var seen = {};
    function add(id, value, quote) {
      if (!id || !value || !quote || seen[id]) return;
      seen[id] = true;
      out.push({ id: id, value: value, quote: quote, source: "model" });
    }

    /* 1. Budgets written as words. A money marker must sit beside the
       number, and the word after it must not be a count of something
       else, so "eighty thousand followers" is never a budget. */
    var numRe = new RegExp("\\b((?:" + NUMWORD + ")(?:\\s+" + NUMWORD + ")*)\\b", "gi");
    var m;
    while ((m = numRe.exec(text)) !== null) {
      var phrase = m[1];
      if (!/(hundred|thousand|lakh|lac|crore|cr)\b/i.test(phrase)) continue;
      var n = wordsToNumber(phrase);
      if (!n) continue;
      var hasMoneyWord = /(lakh|lac|crore|cr)\b/i.test(phrase) || moneyContext(text, m.index);
      if (!hasMoneyWord) continue;
      if (NOT_MONEY.indexOf(firstWordAfter(text, m.index + m[0].length)) !== -1) continue;
      add("budget", String(n), phrase);
      break;
    }

    /* 2. Counts written as words past ten. The rules already read one
       to ten, so only eleven and up are proposed here. */
    var countRe = /\b(eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\s+(pages?|screens?)\b/i;
    var cm = countRe.exec(text);
    if (cm) {
      var count = wordsToNumber(cm[1]);
      add("page_count", count + " " + cm[2].toLowerCase(), cm[0]);
    }

    /* 3. Lengths written as words. */
    var lenRe = /\b((?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:\s+hundred)?)\s+(seconds?|secs?|minutes?|mins?)\b/i;
    var lm = lenRe.exec(text);
    if (lm) {
      var secs = wordsToNumber(lm[1]);
      var unit = /minute|min/i.test(lm[2]) ? "minute" : "second";
      add("length", secs + " " + unit, lm[0]);
    }

    /* 4. Word counts written as words. */
    var wcRe = new RegExp("\\b((?:" + NUMWORD + ")(?:\\s+" + NUMWORD + ")*)\\s+words?\\b", "gi");
    var wm = wcRe.exec(text);
    if (wm) {
      var words = wordsToNumber(wm[1]);
      if (words) add("word_count", words + " words", wm[0]);
    }

    /* 5. Relative dates written as words past four. The rules read
       one to four weeks, so only five and up are proposed here. */
    var relRe = /\b(?:in|within)\s+(five|six|seven|eight|nine|ten)\s+(days?|weeks?|months?)\b/i;
    var rm = relRe.exec(text);
    if (rm) add("delivery_date", rm[0], rm[0]);

    /* 6. Paraphrases of features. The canonical label is the value,
       the client wording is the quote. */
    var payRe = /\bpay online\b/i;
    var pm = payRe.exec(text);
    if (pm) add("features", "payment", pm[0]);
    var bookRe = /\bbook a table\b/i;
    var bm = bookRe.exec(text);
    if (bm) add("features", "booking", bm[0]);

    /* 7. Content handover written with "send over". The rules read
       "we will send the photos", but not "send over all the photos". */
    var sendRe = /\b(?:we|i)\s+will\s+send\s+over\b[^.\n]{0,48}?(?:content|text|copy|images?|photos?|logo|pictures|videos?)\b/i;
    var sm = sendRe.exec(text);
    if (sm) add("content_owner", sm[0], sm[0]);

    return out;
  }

  return { propose: propose, wordsToNumber: wordsToNumber,
    numberFromQuote: numberFromQuote, VERSION: VERSION };
});
