/* BriefReady engine
 * Pure functions. Runs in the browser and in Node (no dependencies).
 * Nothing here writes to storage, the network, or the DOM.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.BriefEngine = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VERSION = "2.2.0";

  var Dates = null;
  try {
    if (typeof module === "object" && module.exports) Dates = require("./dates.js");
    else if (typeof self !== "undefined" && self.BriefDates) Dates = self.BriefDates;
  } catch (e) { Dates = null; }

  var FEST_NAMES = Dates ? Object.keys(Dates.FESTIVALS) : [];

  /* The second proposer. Resolved lazily, so the engine still loads
     when the proposer file is absent, and the browser can load the
     proposer script after the engine without breaking the first run. */
  var ModelProposer = null;
  var modelTried = false;
  function modelProposer() {
    if (modelTried) return ModelProposer;
    modelTried = true;
    try {
      if (typeof module === "object" && module.exports) ModelProposer = require("./model-proposer.js");
      else if (typeof self !== "undefined" && self.BriefModelProposer) ModelProposer = self.BriefModelProposer;
    } catch (e) { ModelProposer = null; }
    return ModelProposer;
  }

  /* ---------------------------------------------------------------- *
   * Vague wording, with the readings it hides and what each one costs
   * in hours of work. Hours are planning figures, not quotes.
   * ---------------------------------------------------------------- */
  var LEXICON = [
    { w: "modern", blocks: "visual direction", readings: [
      { t: "a clean template refresh", low: 14, high: 22 },
      { t: "a custom design", low: 55, high: 85 },
      { t: "a design system and CMS", low: 100, high: 150 } ] },
    { w: "clean", blocks: "visual direction", readings: [
      { t: "a minimal layout", low: 10, high: 18 },
      { t: "a full redesign", low: 55, high: 85 } ] },
    { w: "simple", blocks: "feature depth", readings: [
      { t: "fewer screens", low: 6, high: 12 },
      { t: "less work on the same screens", low: 18, high: 36 } ] },
    { w: "premium", blocks: "visual direction", readings: [
      { t: "high end imagery and motion", low: 55, high: 85 },
      { t: "a template with better type", low: 14, high: 24 } ] },
    { w: "professional", blocks: "visual direction", readings: [
      { t: "a corporate look", low: 18, high: 32 },
      { t: "a portfolio look", low: 28, high: 48 } ] },
    { w: "attractive", blocks: "visual direction", readings: [
      { t: "a visual heavy landing page", low: 36, high: 58 },
      { t: "a plain but tidy site", low: 14, high: 22 } ] },
    { w: "beautiful", blocks: "visual direction", readings: [
      { t: "custom art direction", low: 65, high: 100 },
      { t: "stock photography", low: 14, high: 24 } ] },
    { w: "sleek", blocks: "visual direction", readings: [
      { t: "motion and interaction", low: 36, high: 58 },
      { t: "static but clean", low: 14, high: 22 } ] },
    { w: "minimal", blocks: "feature depth", readings: [
      { t: "fewer features", low: 6, high: 12 },
      { t: "fewer pages", low: 6, high: 14 } ] },
    { w: "fast", blocks: "delivery date", readings: [
      { t: "this week, with a rush premium", low: 30, high: 50 },
      { t: "a normal queue", low: 0, high: 4 } ] },
    { w: "quickly", blocks: "delivery date", readings: [
      { t: "days, with a rush premium", low: 30, high: 50 },
      { t: "a normal queue", low: 0, high: 4 } ] },
    { w: "asap", blocks: "delivery date", readings: [
      { t: "days, with a rush premium", low: 35, high: 55 },
      { t: "a normal queue", low: 0, high: 4 } ] },
    { w: "urgent", blocks: "delivery date", readings: [
      { t: "an emergency deadline", low: 35, high: 55 },
      { t: "a normal queue", low: 0, high: 4 } ] },
    { w: "soon", blocks: "delivery date", readings: [
      { t: "this week", low: 20, high: 36 },
      { t: "this quarter", low: 0, high: 4 } ] },
    { w: "flexible", blocks: "budget", readings: [
      { t: "a small budget with room to move", low: 0, high: 8 },
      { t: "an open budget", low: 0, high: 12 } ] },
    { w: "negotiable", blocks: "budget", readings: [
      { t: "a range to negotiate in", low: 0, high: 6 },
      { t: "no number yet", low: 0, high: 10 } ] },
    { w: "reasonable", blocks: "budget", readings: [
      { t: "market rate", low: 0, high: 4 },
      { t: "the cheapest option", low: 0, high: 12 } ] },
    { w: "affordable", blocks: "budget", readings: [
      { t: "a low fixed price", low: 0, high: 8 },
      { t: "a range", low: 0, high: 6 } ] },
    { w: "jaldi", blocks: "delivery date", readings: [
      { t: "days, with a rush premium", low: 30, high: 50 },
      { t: "a normal queue", low: 0, high: 4 } ] },
    { w: "basic sa", blocks: "feature depth", readings: [
      { t: "one page", low: 4, high: 10 },
      { t: "a small site", low: 18, high: 32 } ] },
    { w: "accha sa", blocks: "visual direction", readings: [
      { t: "polished", low: 24, high: 40 },
      { t: "simply functional", low: 10, high: 18 } ] },
    { w: "achha", blocks: "visual direction", readings: [
      { t: "polished", low: 24, high: 40 },
      { t: "simply functional", low: 10, high: 18 } ] },
    { w: "mast", blocks: "visual direction", readings: [
      { t: "bold design", low: 30, high: 50 },
      { t: "a standard layout", low: 10, high: 18 } ] },
    { w: "time se", blocks: "delivery date", readings: [
      { t: "on the agreed date", low: 0, high: 4 },
      { t: "early", low: 20, high: 30 } ] },
    { w: "\u0906\u0927\u0941\u0928\u093f\u0915", blocks: "visual direction", readings: [
      { t: "a clean template refresh", low: 14, high: 22 },
      { t: "a custom design", low: 55, high: 85 } ] },
    { w: "\u0938\u093e\u092b", blocks: "visual direction", readings: [
      { t: "a minimal layout", low: 10, high: 18 },
      { t: "a full redesign", low: 55, high: 85 } ] },
    { w: "\u0938\u093f\u0902\u092a\u0932", blocks: "feature depth", readings: [
      { t: "fewer screens", low: 6, high: 12 },
      { t: "less work on the same screens", low: 18, high: 36 } ] },
    { w: "\u0938\u0930\u0932", blocks: "feature depth", readings: [
      { t: "fewer screens", low: 6, high: 12 },
      { t: "less work on the same screens", low: 18, high: 36 } ] },
    { w: "\u092a\u094d\u0930\u0940\u092e\u093f\u092f\u092e", blocks: "visual direction", readings: [
      { t: "high end imagery and motion", low: 55, high: 85 },
      { t: "a template with better type", low: 14, high: 24 } ] },
    { w: "\u091c\u0932\u094d\u0926\u0940", blocks: "delivery date", readings: [
      { t: "days, with a rush premium", low: 30, high: 50 },
      { t: "a normal queue", low: 0, high: 4 } ] },
    { w: "\u0924\u0941\u0930\u0902\u0924", blocks: "delivery date", readings: [
      { t: "days, with a rush premium", low: 35, high: 55 },
      { t: "a normal queue", low: 0, high: 4 } ] },
    { w: "\u0925\u094b\u0921\u093c\u093e", blocks: "visual direction", readings: [
      { t: "a small tweak", low: 4, high: 10 },
      { t: "a full restyle", low: 30, high: 50 } ] },
    { w: "\u0925\u094b\u0921\u093c\u093e \u0938\u093e", blocks: "visual direction", readings: [
      { t: "a small tweak", low: 4, high: 10 },
      { t: "a full restyle", low: 30, high: 50 } ] },
    { w: "\u092c\u0947\u0938\u093f\u0915", blocks: "feature depth", readings: [
      { t: "one page", low: 4, high: 10 },
      { t: "a small site", low: 18, high: 32 } ] },
    { w: "\u0905\u091a\u094d\u093c\u094d\u091b\u093e", blocks: "visual direction", readings: [
      { t: "polished", low: 24, high: 40 },
      { t: "simply functional", low: 10, high: 18 } ] },
    { w: "\u092b\u094d\u0932\u0947\u0915\u094d\u0938\u093f\u092c\u0932", blocks: "budget", readings: [
      { t: "a small budget with room to move", low: 0, high: 8 },
      { t: "an open budget", low: 0, high: 12 } ] }
  ];

  /* Extra patterns for Hindi requests. Keyed by field id, added to every pack. */
  var HI_PATS = {
    deliverable: [
      { re: /(?:वेबसाइट|वेब साइट|साइट|ई-कॉमर्स स्टोर|ऑनलाइन स्टोर)/g }
    ],
    page_count: [
      { re: /([०-९\d]{1,2}|एक|दो|तीन|चार|पांच|पाँच|छह|सात)\s*(?:पेज|पेजों|स्क्रीन)/g },
      { re: /(?:पेज|स्क्रीन)\s*([०-९\d]{1,2})/g, group: 1 }
    ],
    features: [
      { re: /(कांटेक्ट फॉर्म|संपर्क फ़ॉर्म|संपर्क फॉर्म|गैलरी|पेमेंट|भुगतान|बुकिंग|लॉगिन|ब्लॉग|ई-कॉमर्स|व्हाट्सएप|एडमिन पैनल|न्यूज़लेटर|मैप|मेन्यू)/g }
    ],
    content_owner: [
      { re: /(?:मैं|हम)[^।.]{0,24}(?:भेज|दे)\s*(?:दूंगा|दूँगा|देंगे|देंगी)/g },
      { re: /(?:कंटेंट|तस्वीरें|फोटो|लोगो|टेक्स्ट)[^।.]{0,24}(?:मैं|हम)\s*(?:भेजेंगे|देंगे|भेज दूंगा)/g }
    ],
    delivery_date: [
      { re: /([०-९\d]{1,2})\s*(जनवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|अक्टूबर|नवंबर|दिसंबर)/g },
      { re: /(जनवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|अक्टूबर|नवंबर|दिसंबर)\s*([०-९\d]{1,2})/g }
    ],
    budget: [
      { re: /(?:₹|रु\.?|रुपये|रुपए)\s?[०-९\d,]+(?:\s?(?:हज़ार|हजार|लाख|करोड़))?/g },
      { re: /[०-९\d,]+\s?(?:हज़ार|हजार|लाख|करोड़)\s*(?:रुपये|रुपए)?/g },
      { re: /[०-९\d,]+\s*(?:रुपये|रुपए)/g },
      { re: /बजट\s*[:\-]?\s*[०-९\d,]+/g, value: function (q) { return q.replace(/^बजट\s*[:\-]?\s*/, ""); } }
    ],
    platform: [
      { re: /(वर्डप्रेस|वर्ड प्रेस|शॉपिफाई|विक्स)/g }
    ],
    definition_of_done: [
      { re: /(लाइव|हैंडओवर|हैंड ओवर|ट्रेनिंग|लॉन्च)/g }
    ],
    revisions: [
      { re: /([०-९\d]{1,2}|एक|दो|तीन|चार)\s*(?:रिवीजन|बदलाव|राउंड)/g }
    ],
    hosting: [
      { re: /(डोमेन|होस्टिंग|सर्वर)/g }
    ],
    reference: [
      { re: /(ब्रांड गाइड|ब्रांड गाइडलाइन|लोगो|पुरानी साइट)/g }
    ],
    word_count: [
      { re: /([०-९\d,]{2,6})\s*(?:शब्द|वर्ड्स)/g }
    ],
    length: [
      { re: /([०-९\d]{1,2})\s*(?:सेकंड|मिनट)/g }
    ]
  };

  var AMBIGUOUS = ["flexible", "negotiable", "reasonable", "affordable"];

  var MONTHS = "january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec";
  var DAYS = "monday|tuesday|wednesday|thursday|friday|saturday|sunday";

  /* ---------------------------------------------------------------- *
   * Helpers
   * ---------------------------------------------------------------- */
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function tidy(s) { return String(s).replace(/\s+/g, " ").trim(); }
  /* A value is shown in the brief, so it is trimmed of stray punctuation and
     a count of more than one is pluralised. Nothing is added that was not read. */
  function cleanValue(v) {
    var s = tidy(v == null ? "" : v).replace(/[\s,;:.]+$/, "").replace(/\s+([,.;:])/g, "$1");
    return s.replace(/^([\d,]+)\s+(page|screen|word|second|minute|revision|round)$/i, function (m, n, w) {
      var num = parseInt(n.replace(/,/g, ""), 10);
      return num === 1 ? n + " " + w : n + " " + w + "s";
    });
  }
  function wordNum(s) {
    var m = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
    var k = String(s).toLowerCase().trim();
    return m[k] || parseInt(k, 10) || 0;
  }
  function findAll(text, re, group) {
    var out = [], m;
    re.lastIndex = 0;
    while ((m = re.exec(text)) !== null) {
      var g = group === undefined ? 0 : group;
      var q = m[g] === undefined ? m[0] : m[g];
      var start = m.index + m[0].indexOf(q);
      out.push({ quote: q, start: start, end: start + q.length });
      if (m.index === re.lastIndex) re.lastIndex++;
      if (out.length > 60) break;
    }
    return out;
  }

  /* ---------------------------------------------------------------- *
   * Field specs. Each field is one decision the brief needs.
   * low/high are hours: the cheapest and most expensive honest reading.
   * ---------------------------------------------------------------- */
  function F(o) { return o; }

  /* Fields that measure the same thing are grouped, so the exposure is the
     widest reading inside a group, not the sum of overlapping ones. */
  var GROUP = {
    page_count: "scope", features: "scope", word_count: "scope", length: "scope", formats: "scope",
    visual_direction: "look",
    delivery_date: "schedule", revisions: "schedule",
    content_owner: "inputs", script: "inputs",
    definition_of_done: "terms", budget: "terms", usage_rights: "terms",
    platform: "setup", hosting: "setup", reference: "setup", channels: "setup"
  };

  /* ---------------------------------------------------------------- *
   * Money. A number only counts as a budget when it is written as money:
   * a currency mark, a unit word, or the word budget beside it. A count of
   * something else ("5k followers") is rejected, and decimals survive.
   * ---------------------------------------------------------------- */
  var NOT_MONEY = "(?:followers?|users?|downloads?|visitors?|members?|likes?|subscribers?|clients?|customers?|people|products?|posts?|words?|pages?|screens?|hours?|days?|weeks?|months?|years?|emails?|calls?|reels?|videos?|percent|%)";
  var UNIT = "(?:k|lakhs?|lacs?|crores?|cr|thousand)";

  var BUDGET_PATS = [
    { re: new RegExp("(?:₹|\\brs\\.?|\\binr)\\s?[\\d,]+(?:\\.\\d+)?(?:\\s?" + UNIT + ")?(?!\\s*" + NOT_MONEY + ")", "gi") },
    { re: new RegExp("\\b[\\d,]+(?:\\.\\d+)?\\s?" + UNIT + "\\b(?!\\s*" + NOT_MONEY + ")", "gi"),
      value: function (q) { return q.trim(); } },
    { re: new RegExp("\\bbudget\\s*(?:is|of|around|about|:)?\\s*(?:₹|rs\\.?|inr)?\\s?[\\d,]+(?:\\.\\d+)?(?:\\s?" + UNIT + ")?\\b(?!\\s*" + NOT_MONEY + ")", "gi"),
      value: function (q) { return q.replace(/^budget\s*(?:is|of|around|about|:)?\s*/i, "").trim(); } }
  ];

  var BUDGET_SUPPORT = function (q) {
    var t = String(q).trim();
    if (!/\d/.test(t)) return false;
    var after = t.replace(/^[\s\S]*?[\d,]+(?:\.\d+)?\s?(?:k|lakhs?|lacs?|crores?|cr|thousand)?\s*/i, "");
    if (after && new RegExp("^" + NOT_MONEY, "i").test(after)) return false;
    return /(₹|rs|inr|budget|price|cost|lakh|lac|crore|rupees|रुपये|रुपए|बजट|लाख|करोड़|हज़ार|हजार)/i.test(t)
      || /^[\d,]+(?:\.\d+)?$/.test(t);
  };

  var PACKS = {

    web: {
      id: "web", label: "Web or app",
      fields: [
        F({ id: "deliverable", label: "What is being built", brief: "Project", q: null, low: 0, high: 0,
          pats: [
            { re: /\b(landing page|web ?site|website|web ?app|webapp|e-commerce (?:store|site)|online store|portfolio site)\b/gi },
            { re: /\b(?:a |the )?site\b/gi, value: function () { return "website"; } },
            { re: /\b(portfolio|blog|shop|store)\b/gi }
          ] }),

        F({ id: "page_count", label: "Page or screen count", brief: "Scope",
          q: "Roughly how many pages or screens do you have in mind?",
          low: 10, high: 90, blocks: "scope and price",
          pats: [
            { re: /\b(\d{1,2})\s*(?:-|to)\s*(\d{1,2})\s*(?:pages?|screens?)\b/gi },
            { re: /\b(\d{1,2})\s*(?:pages?|screens?)\b/gi },
            { re: /\b(single|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:pages?|screens?)\b/gi }
          ],
          support: function (q) { return /pages?|screens?|पेज|स्क्रीन/i.test(q); } }),

        F({ id: "features", label: "Features", brief: "Features",
          q: "Which of these must work on day one: {x}?",
          low: 8, high: 70, blocks: "scope and price",
          multi: true,
          pats: [
            { re: /\b(contact form|enquiry form|payment|razorpay|checkout|shopping cart|login|sign ?up|booking|appointment|blog|gallery|e-?commerce|catalogue|catalog|cms|seo|multilingual|whatsapp|live chat|dashboard|admin panel|newsletter|map|menu|testimonials|faq|video)\b/gi }
          ] }),

        F({ id: "visual_direction", label: "Visual direction", brief: "Visual direction",
          q: "Can you share two or three sites you consider {x}, so we agree on direction before design starts?",
          low: 14, high: 150, blocks: "visual direction",
          vague: ["visual direction"],
          pats: [
            { re: /\b(?:like|similar to|inspired by)\s+[A-Za-z0-9][\w.\-]*/g }
          ] }),

        F({ id: "content_owner", label: "Who supplies the content", brief: "Content and assets",
          q: "Who will supply the text, images and logo, you or should that be part of my scope?",
          low: 0, high: 48, blocks: "the start date",
          pats: [
            { re: /\b(?:i|we)(?:'ll| will| can)?\s+(?:send|share|provide|give|supply)\s+(?:you\s+)?(?:(?:all|the|my|our)\s+)*(?:[\w'-]+\s+){0,2}?(?:content|text|copy|images?|photos?|logo|pictures|videos?)\b/gi },
            { re: /\b(?:you|your team)\s+(?:can|will|should|may)?\s*(?:write|handle|provide|arrange|create)\s+(?:the\s+)?(?:content|text|copy|images?)\b/gi },
            { re: /\b(?:content|copy|images?|logo|text)\s+(?:is|are)\s+(?:ready|available|with us)\b/gi },
            { re: /\b(?:content|copy|images?|photos?|text|logo)\s+will be\s+(?:shared|sent|provided|given)\s+by\b/gi },
            { re: /\b(?:copy|content|images?|photos?|text)\b[\s\S]{0,24}?\b(?:we|i)\s+will\s+(?:give|send|share|provide)\b/gi },
            { re: /\b(?:we|i)\s+will\s+(?:send|share|give|provide)\s+(?:you\s+)?(?:the\s+)?(?:data model|dataset|data|brief)\b/gi },
            { re: /\bwe (?:already )?have (?:(?:all|the|our|my)\s+)*(?:content|text|copy|images?|photos?|logo)\b/gi }
          ] }),

        F({ id: "delivery_date", label: "Delivery date", brief: "Timeline",
          q: "What date do you need it live, and is there an event driving that date?",
          low: 0, high: 55, blocks: "the schedule and the payment milestone",
          vague: ["delivery date"],
          readings: [{ t: "this week", low: 20, high: 36 }, { t: "this quarter", low: 0, high: 4 }],
          open: [{ re: /\bno (?:deadline|date)\b|\bdeadline (?:not|isn'?t) (?:decided|set|fixed)\b/gi, label: "Not decided" }],
          pats: [
            { re: new RegExp("\\b\\d{1,2}(?:st|nd|rd|th)?\\s+(?:" + MONTHS + ")\\b", "gi") },
            { re: new RegExp("\\b(?:" + MONTHS + ")\\s+\\d{1,2}(?:st|nd|rd|th)?\\b", "gi") },
            { re: /\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/g },
            { re: new RegExp("\\b(?:by|before|on)\\s+(?:next\\s+)?(?:" + DAYS + ")\\b", "gi") },
            { re: new RegExp("\\b(?:next|coming|this)\\s+(?:" + DAYS + ")\\b", "gi") },
            { re: /\b\d{1,2}\s*(?:-|to)\s*\d{1,2}\s*(?:days?|weeks?|months?)\b/gi },
            { re: /\b(?:in|within)\s+(?:\d{1,2}|a|one|two|three|four)\s+(?:days?|weeks?|months?)\b/gi },
            { re: /\bnext (?:month|week|quarter)\b/gi },
            { re: /\bend of (?:the )?(?:month|week|quarter|year)\b/gi },
            { re: new RegExp("\\b(?:before|by|till|until|on|for)?\\s*(?:" + FEST_NAMES.join("|") + ")\\b", "gi") }
          ],
          support: function (q) {
            if (/^24\/7$/.test(q.trim())) return false;
            if (/\b(?:month|week|quarter|year|today|tomorrow|tonight)\b/i.test(q)) return true;
            if (FEST_NAMES.length && new RegExp(FEST_NAMES.join("|"), "i").test(q)) return true;
            return new RegExp(MONTHS + "|" + DAYS + "|\\d", "i").test(q);
          } }),

        F({ id: "definition_of_done", label: "Definition of done", brief: "Definition of done",
          q: "What does done look like for you: the site live, a handover walkthrough, or training for your team?",
          low: 4, high: 24, blocks: "when the last invoice can be raised",
          pats: [
            { re: /\b(go[-\s]?live|launch date|deployed|hand ?over|handover|training|walkthrough|approved by (?:me|us|the team))\b/gi }
          ] }),

        F({ id: "revisions", label: "Revision rounds", brief: "Revisions",
          q: "How many rounds of changes should I plan for after the first review?",
          low: 6, high: 36, blocks: "the number of review cycles",
          pats: [
            { re: /\b(?:\d{1,2}|one|two|three|four)\s*(?:rounds? of\s*)?(?:revisions?|changes|iterations?)\b/gi }
          ] }),

        F({ id: "budget", label: "Budget", brief: "Budget",
          q: "Is there a budget range I should design within?",
          low: 0, high: 12, blocks: "which option to propose",
          vague: ["budget"],
          readings: [{ t: "a small range", low: 0, high: 8 }, { t: "an open budget", low: 0, high: 20 }],
          open: [{ re: /\bno budget\b|\bbudget (?:not|isn'?t) (?:decided|finali[sz]ed|set)\b|\bbudget (?:is )?(?:tbd|to be decided)\b/gi, label: "Not decided" }],
          pats: BUDGET_PATS,
          support: BUDGET_SUPPORT }),

        F({ id: "platform", label: "Platform or tech", brief: "Platform",
          q: "Is there a platform this has to run on, or should I choose?",
          low: 0, high: 26, blocks: "the build approach",
          pats: [
            { re: /\b(wordpress|shopify|wix|squarespace|webflow|react|next\.?js|laravel|php|flutter|android|ios|html)\b/gi }
          ] }),

        F({ id: "hosting", label: "Hosting and domain", brief: "Hosting",
          q: "Do you already have a domain and hosting, or should I arrange both?",
          low: 0, high: 6, blocks: "who pays for hosting",
          pats: [
            { re: /\b(domain name|domain|hosting|server|cpanel|ssl)\b/gi }
          ] }),

        F({ id: "reference", label: "Existing brand or site", brief: "Brand assets",
          q: "Is there an existing logo, brand guide or site I should follow?",
          low: 0, high: 10, blocks: "how much of the look is already decided",
          pats: [
            { re: /\b(brand guide|brand guidelines|style guide|logo|existing site|old site|mockup|figma file)\b/gi }
          ] })
      ]
    },

    design: {
      id: "design", label: "Design or brand",
      fields: [
        F({ id: "deliverable", label: "What is being designed", brief: "Project", q: null, low: 0, high: 0,
          pats: [
            { re: /\b(logo|brand identity|branding|visual identity|packaging|social media kit|brochure|poster|menu design|packaging design)\b/gi }
          ] }),

        F({ id: "formats", label: "Files and formats", brief: "Deliverables",
          q: "Which file formats do you need: print ready PDF, editable source, SVG, social sizes?",
          low: 2, high: 20, blocks: "the handover",
          pats: [
            { re: /\b(svg|pdf|png|jpg|ai file|psd|source files?|print ready|print-ready|vector|social sizes|instagram sizes)\b/gi }
          ] }),

        F({ id: "usage_rights", label: "Usage rights", brief: "Rights",
          q: "Where will this be used: print, web, packaging, paid ads? Does the licence need to be exclusive?",
          low: 0, high: 24, blocks: "what the price covers",
          pats: [
            { re: /\b(exclusive rights?|full rights?|usage rights?|licen[cs]e|commercial use|print rights?)\b/gi }
          ] }),

        F({ id: "visual_direction", label: "Visual direction", brief: "Visual direction",
          q: "Can you share two or three references you consider {x}, so we agree on the direction first?",
          low: 14, high: 120, blocks: "visual direction",
          vague: ["visual direction"],
          pats: [
            { re: /\b(?:like|similar to|inspired by)\s+[A-Za-z0-9][\w.\-]*/g },
            { re: /\b(mood board|moodboard|reference images?)\b/gi }
          ] }),

        F({ id: "content_owner", label: "Who supplies the material", brief: "Inputs",
          q: "Who will send the brand information, product details and any copy?",
          low: 0, high: 40, blocks: "the start date",
          pats: [
            { re: /\b(?:i|we)(?:'ll| will| can)?\s+(?:send|share|provide|give|supply)\s+(?:you\s+)?(?:(?:all|the|my|our)\s+)*(?:[\w'-]+\s+){0,2}?(?:content|text|copy|images?|photos?|logo|brief|details)\b/gi },
            { re: /\bwe (?:already )?have (?:(?:all|the|our|my)\s+)*(?:content|text|copy|images?|photos?|logo)\b/gi }
          ] }),

        F({ id: "delivery_date", label: "Delivery date", brief: "Timeline",
          q: "What date do you need this by, and is there a launch or print deadline?",
          low: 0, high: 50, blocks: "the schedule",
          vague: ["delivery date"],
          readings: [{ t: "this week", low: 20, high: 36 }, { t: "this quarter", low: 0, high: 4 }],
          open: [{ re: /\bno (?:deadline|date)\b|\bdeadline (?:not|isn'?t) (?:decided|set|fixed)\b/gi, label: "Not decided" }],
          pats: [
            { re: new RegExp("\\b\\d{1,2}(?:st|nd|rd|th)?\\s+(?:" + MONTHS + ")\\b", "gi") },
            { re: new RegExp("\\b(?:" + MONTHS + ")\\s+\\d{1,2}(?:st|nd|rd|th)?\\b", "gi") },
            { re: /\b\d{1,2}\s*(?:-|to)\s*\d{1,2}\s*(?:days?|weeks?|months?)\b/gi },
            { re: /\b(?:in|within)\s+(?:\d{1,2}|a|one|two|three)\s+(?:days?|weeks?|months?)\b/gi }
          ] }),

        F({ id: "definition_of_done", label: "Definition of done", brief: "Definition of done",
          q: "What does done look like: final files only, or files plus a usage guide?",
          low: 2, high: 20, blocks: "when the work is finished",
          pats: [
            { re: /\b(final files|source files|usage guide|brand guidelines|handover|approved)\b/gi }
          ] }),

        F({ id: "revisions", label: "Revision rounds", brief: "Revisions",
          q: "How many rounds of changes should I plan for?",
          low: 6, high: 36, blocks: "the number of review cycles",
          pats: [
            { re: /\b(?:\d{1,2}|one|two|three|four)\s*(?:rounds? of\s*)?(?:revisions?|changes|options?)\b/gi }
          ] }),

        F({ id: "budget", label: "Budget", brief: "Budget",
          q: "Is there a budget range I should work within?",
          low: 0, high: 12, blocks: "which option to propose",
          vague: ["budget"],
          readings: [{ t: "a small range", low: 0, high: 8 }, { t: "an open budget", low: 0, high: 20 }],
          open: [{ re: /\bno budget\b|\bbudget (?:not|isn'?t) (?:decided|finali[sz]ed|set)\b|\bbudget (?:is )?(?:tbd|to be decided)\b/gi, label: "Not decided" }],
          pats: BUDGET_PATS,
          support: BUDGET_SUPPORT })
      ]
    },

    content: {
      id: "content", label: "Content or SEO",
      fields: [
        F({ id: "deliverable", label: "What is being written", brief: "Project", q: null, low: 0, high: 0,
          pats: [
            { re: /\b(blog posts?|articles?|website copy|web copy|landing page copy|social media posts?|newsletters?|case stud(?:y|ies)|product descriptions?|seo content|ghostwrit(?:ing|ten))\b/gi },
            { re: /\b(?:linkedin|instagram|facebook|social)\s+posts?\b/gi },
            { re: /\b\d{1,3}\s+posts?\b/gi }
          ] }),

        F({ id: "word_count", label: "Length", brief: "Scope",
          q: "How long should each piece be, and how many pieces are in this batch?",
          low: 4, high: 60, blocks: "the price and the deadline",
          pats: [
            { re: /\b\d{2,5}\s*(?:-|to)\s*\d{2,5}\s*words?\b/gi },
            { re: /\b\d{2,5}\s*words?\b/gi },
            { re: /\b\d{1,2}\s*(?:posts?|articles?|blogs?|pieces?)\b/gi }
          ],
          support: function (q) { return /words?|posts?|articles?|blogs?|pieces?/i.test(q); } }),

        F({ id: "channels", label: "Where it will be published", brief: "Channels",
          q: "Where will this be published: the website, LinkedIn, Instagram, a newsletter?",
          low: 0, high: 18, blocks: "tone and format",
          pats: [
            { re: /\b(linkedin|instagram|facebook|twitter|x\.com|youtube|newsletter|blog|website|medium|whatsapp)\b/gi }
          ] }),

        F({ id: "visual_direction", label: "Tone of voice", brief: "Tone",
          q: "Should the writing sound {x}, or closer to how your team already speaks?",
          low: 4, high: 26, blocks: "tone and format",
          vague: ["visual direction"],
          pats: [
            { re: /\b(friendly|conversational|formal|technical|witty|authoritative|casual)\b/gi }
          ] }),

        F({ id: "content_owner", label: "Who supplies the brief", brief: "Inputs",
          q: "Who will send the topic notes, interviews and product details for each piece?",
          low: 0, high: 40, blocks: "the start date",
          pats: [
            { re: /\b(?:i|we)(?:'ll| will| can)?\s+(?:send|share|provide|give|supply)\s+(?:you\s+)?(?:(?:all|the|my|our)\s+)*(?:[\w'-]+\s+){0,2}?(?:content|text|copy|notes|brief|topics?|details|photos?|images?)\b/gi },
            { re: /\bwe (?:already )?have (?:(?:all|the|our|my)\s+)*(?:content|text|copy|notes|brief|topics?|photos?)\b/gi }
          ] }),

        F({ id: "delivery_date", label: "Delivery date", brief: "Timeline",
          q: "What date do you need the first draft, and the final version?",
          low: 0, high: 40, blocks: "the schedule",
          vague: ["delivery date"],
          readings: [{ t: "this week", low: 20, high: 36 }, { t: "this quarter", low: 0, high: 4 }],
          open: [{ re: /\bno (?:deadline|date)\b|\bdeadline (?:not|isn'?t) (?:decided|set|fixed)\b/gi, label: "Not decided" }],
          pats: [
            { re: new RegExp("\\b\\d{1,2}(?:st|nd|rd|th)?\\s+(?:" + MONTHS + ")\\b", "gi") },
            { re: new RegExp("\\b(?:" + MONTHS + ")\\s+\\d{1,2}(?:st|nd|rd|th)?\\b", "gi") },
            { re: /\b(?:in|within)\s+(?:\d{1,2}|a|one|two|three)\s+(?:days?|weeks?|months?)\b/gi }
          ] }),

        F({ id: "definition_of_done", label: "Approval process", brief: "Definition of done",
          q: "Who signs off each draft, and how many people are in that loop?",
          low: 2, high: 20, blocks: "how many review cycles fit",
          pats: [
            { re: /\b(approved by|sign ?off|editorial review|legal review|publish(?:ed)? date)\b/gi }
          ] }),

        F({ id: "revisions", label: "Revision rounds", brief: "Revisions",
          q: "How many rounds of edits should I plan for per piece?",
          low: 4, high: 30, blocks: "the number of review cycles",
          pats: [
            { re: /\b(?:\d{1,2}|one|two|three|four)\s*(?:rounds? of\s*)?(?:revisions?|edits?)\b/gi }
          ] }),

        F({ id: "budget", label: "Budget", brief: "Budget",
          q: "Is there a rate per piece or a total budget for the batch?",
          low: 0, high: 12, blocks: "which option to propose",
          vague: ["budget"],
          readings: [{ t: "a small range", low: 0, high: 8 }, { t: "an open budget", low: 0, high: 20 }],
          open: [{ re: /\bno budget\b|\bbudget (?:not|isn'?t) (?:decided|finali[sz]ed|set)\b|\bbudget (?:is )?(?:tbd|to be decided)\b/gi, label: "Not decided" }],
          pats: BUDGET_PATS,
          support: BUDGET_SUPPORT })
      ]
    },

    video: {
      id: "video", label: "Video",
      fields: [
        F({ id: "deliverable", label: "What is being made", brief: "Project", q: null, low: 0, high: 0,
          pats: [
            { re: /\b(promo video|explainer|reel|reels|short film|ad film|testimonial video|product video|animation|motion graphic|corporate video)\b/gi }
          ] }),

        F({ id: "length", label: "Length", brief: "Scope",
          q: "How long should the final cut be, and how many versions do you need?",
          low: 6, high: 60, blocks: "the shoot and the edit",
          pats: [
            { re: /\b\d{1,2}\s*(?:-|to)\s*\d{1,2}\s*(?:seconds?|secs?|minutes?|mins?)\b/gi },
            { re: /\b\d{1,2}\s*(?:seconds?|secs?|minutes?|mins?)\b/gi }
          ],
          support: function (q) { return /seconds?|secs?|minutes?|mins?/i.test(q); } }),

        F({ id: "content_owner", label: "Who supplies the footage", brief: "Footage",
          q: "Who provides the footage: your team, a shoot we arrange, or stock?",
          low: 0, high: 60, blocks: "the budget and the schedule",
          pats: [
            { re: /\b(?:i|we)(?:'ll| will| can)?\s+(?:send|share|provide|give|supply)\s+(?:you\s+)?(?:(?:all|the|my|our)\s+)*(?:[\w'-]+\s+){0,2}?(?:footage|clips|videos?|content|photos?)\b/gi },
            { re: /\b(?:we have|already have)\s+(?:the\s+)?(?:footage|clips|raw footage)\b/gi }
          ] }),

        F({ id: "script", label: "Script or storyboard", brief: "Script",
          q: "Is the script and storyboard ready, or should I write them?",
          low: 0, high: 30, blocks: "the number of production days",
          pats: [
            { re: /\b(script|storyboard|voice ?over|voiceover|shot list)\b/gi }
          ] }),

        F({ id: "formats", label: "Formats and aspect ratios", brief: "Deliverables",
          q: "Which versions do you need: 16:9, 9:16 for reels, square for feeds?",
          low: 2, high: 24, blocks: "the edit and delivery",
          pats: [
            { re: /\b(16:9|9:16|1:1|4:5|vertical|horizontal|square|subtitles|captions)\b/gi }
          ] }),

        F({ id: "delivery_date", label: "Delivery date", brief: "Timeline",
          q: "What date does the final cut need to be ready, and when is the shoot?",
          low: 0, high: 50, blocks: "the production schedule",
          vague: ["delivery date"],
          readings: [{ t: "this week", low: 20, high: 36 }, { t: "this quarter", low: 0, high: 4 }],
          open: [{ re: /\bno (?:deadline|date)\b|\bdeadline (?:not|isn'?t) (?:decided|set|fixed)\b/gi, label: "Not decided" }],
          pats: [
            { re: new RegExp("\\b\\d{1,2}(?:st|nd|rd|th)?\\s+(?:" + MONTHS + ")\\b", "gi") },
            { re: new RegExp("\\b(?:" + MONTHS + ")\\s+\\d{1,2}(?:st|nd|rd|th)?\\b", "gi") },
            { re: /\b(?:in|within)\s+(?:\d{1,2}|a|one|two|three)\s+(?:days?|weeks?|months?)\b/gi }
          ] }),

        F({ id: "definition_of_done", label: "Definition of done", brief: "Definition of done",
          q: "What does done look like: the final cut, or also the raw files and project file?",
          low: 2, high: 18, blocks: "when the work is finished",
          pats: [
            { re: /\b(final cut|raw files|project file|master file|approved|delivered)\b/gi }
          ] }),

        F({ id: "revisions", label: "Revision rounds", brief: "Revisions",
          q: "How many rounds of changes should I plan for after the first cut?",
          low: 6, high: 40, blocks: "the number of review cycles",
          pats: [
            { re: /\b(?:\d{1,2}|one|two|three|four)\s*(?:rounds? of\s*)?(?:revisions?|changes|edits?)\b/gi }
          ] }),

        F({ id: "budget", label: "Budget", brief: "Budget",
          q: "Is there a budget range for production and edit?",
          low: 0, high: 12, blocks: "which option to propose",
          vague: ["budget"],
          readings: [{ t: "a small range", low: 0, high: 8 }, { t: "an open budget", low: 0, high: 20 }],
          open: [{ re: /\bno budget\b|\bbudget (?:not|isn'?t) (?:decided|finali[sz]ed|set)\b|\bbudget (?:is )?(?:tbd|to be decided)\b/gi, label: "Not decided" }],
          pats: BUDGET_PATS,
          support: BUDGET_SUPPORT })
      ]
    },

    social: {
      id: "social", label: "Social media",
      fields: [
        F({ id: "deliverable", label: "What is being made", brief: "Project", q: null, low: 0, high: 0,
          pats: [
            { re: /\b(social media (?:posts?|campaign|management)|instagram posts?|linkedin posts?|reels?|content calendar|social media kit)\b/gi }
          ] }),

        F({ id: "post_count", label: "How many posts", brief: "Scope",
          q: "How many posts or reels are in this batch, and over how many weeks?",
          low: 4, high: 60, blocks: "the price and the schedule",
          pats: [
            { re: /\b\d{1,3}\s*(?:-|to)\s*\d{1,3}\s*(?:instagram|linkedin|facebook|youtube)?\s*(?:posts?|reels?|stories)\b/gi },
            { re: /\b\d{1,3}\s*(?:instagram|linkedin|facebook|youtube)?\s*(?:posts?|reels?|stories)\b/gi }
          ],
          support: function (q) { return /posts?|reels?|stories/i.test(q); } }),

        F({ id: "channels", label: "Where it will be published", brief: "Channels",
          q: "Which accounts will this go on: Instagram, LinkedIn, Facebook, X, YouTube?",
          low: 0, high: 18, blocks: "tone and format",
          pats: [
            { re: /\b(instagram|linkedin|facebook|twitter|x\.com|youtube|threads)\b/gi }
          ] }),

        F({ id: "visual_direction", label: "Tone and look", brief: "Tone",
          q: "Should the posts sound {x}, or closer to how your brand already speaks?",
          low: 4, high: 26, blocks: "tone and format",
          vague: ["visual direction"],
          pats: [
            { re: /\b(friendly|fun|professional|bold|minimal|playful|premium|witty|casual)\b/gi }
          ] }),

        F({ id: "content_owner", label: "Who supplies the material", brief: "Inputs",
          q: "Who will send the photos, captions and brand details for each post?",
          low: 0, high: 40, blocks: "the start date",
          pats: [
            { re: /\b(?:i|we)(?:'ll| will| can)?\s+(?:send|share|provide|give|supply)\s+(?:you\s+)?(?:(?:all|the|my|our)\s+)*(?:[\w'-]+\s+){0,2}?(?:content|text|copy|captions?|photos?|images?|videos?|logo|details)\b/gi },
            { re: /\bwe (?:already )?have (?:(?:all|the|our|my)\s+)*(?:content|text|copy|captions?|photos?|images?|videos?|logo)\b/gi }
          ] }),

        F({ id: "delivery_date", label: "Delivery date", brief: "Timeline",
          q: "When does the first batch go out, and how often after that?",
          low: 0, high: 40, blocks: "the schedule",
          vague: ["delivery date"],
          readings: [{ t: "this week", low: 20, high: 36 }, { t: "this quarter", low: 0, high: 4 }],
          open: [{ re: /\bno (?:deadline|date)\b|\bdeadline (?:not|isn'?t) (?:decided|set|fixed)\b/gi, label: "Not decided" }],
          pats: [
            { re: new RegExp("\\b\\d{1,2}(?:st|nd|rd|th)?\\s+(?:" + MONTHS + ")\\b", "gi") },
            { re: new RegExp("\\b(?:" + MONTHS + ")\\s+\\d{1,2}(?:st|nd|rd|th)?\\b", "gi") },
            { re: /\b(?:in|within)\s+(?:\d{1,2}|a|one|two|three)\s+(?:days?|weeks?|months?)\b/gi },
            { re: /\bnext (?:month|week|quarter)\b/gi }
          ] }),

        F({ id: "definition_of_done", label: "Approval before posting", brief: "Definition of done",
          q: "Who approves each post before it goes live, and how fast do they reply?",
          low: 2, high: 20, blocks: "when a post can go out",
          pats: [
            { re: /\b(approve|approval|sign ?off|review before posting|go live|publish(?:ed)? date)\b/gi }
          ] }),

        F({ id: "scheduling", label: "Posting and scheduling", brief: "Publishing",
          q: "Who posts it, and should it be scheduled in advance?",
          low: 0, high: 18, blocks: "who publishes and when",
          pats: [
            { re: /\b(scheduled?|scheduling|post it|publish|buffer|meta business suite|hootsuite|later)\b/gi }
          ] }),

        F({ id: "revisions", label: "Revision rounds", brief: "Revisions",
          q: "How many rounds of edits should I plan for per post?",
          low: 4, high: 30, blocks: "the number of review cycles",
          pats: [
            { re: /\b(?:\d{1,2}|one|two|three|four)\s*(?:rounds? of\s*)?(?:revisions?|changes|edits?)\b/gi }
          ] }),

        F({ id: "budget", label: "Budget", brief: "Budget",
          q: "Is there a rate per post or a monthly budget for the batch?",
          low: 0, high: 12, blocks: "which option to propose",
          vague: ["budget"],
          readings: [{ t: "a small range", low: 0, high: 8 }, { t: "an open budget", low: 0, high: 20 }],
          open: [{ re: /\bno budget\b|\bbudget (?:not|isn'?t) (?:decided|finali[sz]ed|set)\b|\bbudget (?:is )?(?:tbd|to be decided)\b/gi, label: "Not decided" }],
          pats: BUDGET_PATS,
          support: BUDGET_SUPPORT })
      ]
    }
  };

  /* ---------------------------------------------------------------- *
   * Extraction
   * ---------------------------------------------------------------- */
  function vagueHits(text) {
    var out = [];
    LEXICON.forEach(function (v) {
      var re = new RegExp("(^|[^\\p{L}\\p{N}])(" + v.w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?=[^\\p{L}\\p{N}]|$)", "giu");
      var hits = findAll(text, re, 2);
      if (hits.length) {
        var blocks = v.blocks;
        /* A few words are genuinely ambiguous: "flexible" can mean the money
           or the date. Only those get re-read, and only from the words
           immediately beside them, so "clean" is never mistaken for a budget. */
        var h = hits[0];
        if (AMBIGUOUS.indexOf(v.w) !== -1) {
          var before = text.slice(Math.max(0, h.start - 16), h.start).toLowerCase();
          var after = text.slice(h.end, Math.min(text.length, h.end + 16)).toLowerCase();
          if (/budget|price|cost|rate|pay|money/.test(before)) blocks = "budget";
          else if (/timeline|deadline|date|schedule|deliver/.test(before + " " + after)) blocks = "delivery date";
          else blocks = "budget";
        }
        out.push({ w: v.w, blocks: blocks, readings: v.readings, quote: h.quote,
          start: h.start, end: h.end });
      }
    });
    return out;
  }

  function detectLanguage(text) {
    var dev = (text.match(/[\u0900-\u097F]/g) || []).length;
    var latin = (text.match(/[A-Za-z]/g) || []).length;
    if (dev > 0 && dev >= latin * 0.15) return { code: "hi", label: "Hindi" };
    if (/\b(jaldi|thoda|chahiye|karna|nahi|hai|banana|banao|accha|achha|paisa|kitna|zyada|chaiye)\b/i.test(text)) {
      return { code: "hinglish", label: "Hinglish" };
    }
    return { code: "en", label: "English" };
  }

  /* One verifier for both proposers. A proposal confirms a field only
     when its quote is an exact phrase from the source text, its value
     follows from that quote, and the field support check passes. A
     budget value written as words is checked by reading the number
     back out of the quote and comparing it with the proposed value. */
  function verifyProposal(text, packId, proposal) {
    text = String(text || "");
    var pack = PACKS[packId] || PACKS.web;
    var spec = null;
    pack.fields.forEach(function (s) { if (s.id === proposal.id) spec = s; });
    if (!spec) return { ok: false, reason: "no such field in this pack" };
    var quote = String(proposal.quote || "").trim();
    var value = String(proposal.value == null ? "" : proposal.value).trim();
    if (!quote || !value) return { ok: false, reason: "a proposal needs a value and a quote" };
    var at = text.toLowerCase().indexOf(quote.toLowerCase());
    if (at === -1) return { ok: false, reason: "quote not found in the source text" };
    var exact = text.slice(at, at + quote.length);
    if (spec.support && spec.support(exact, value)) {
      return { ok: true, quote: exact, value: value, start: at, end: at + quote.length };
    }
    if (proposal.id === "budget") {
      var mp = modelProposer();
      if (mp && mp.numberFromQuote) {
        var n = mp.numberFromQuote(exact);
        if (n && String(n) === value.replace(/[,\s]/g, "")) {
          return { ok: true, quote: exact, value: value, start: at, end: at + quote.length };
        }
      }
      return { ok: false, reason: "the phrase does not support this field" };
    }
    if (proposal.id === "delivery_date" && Dates && Dates.resolve(exact)) {
      return { ok: true, quote: exact, value: value, start: at, end: at + quote.length };
    }
    if (!spec.support) {
      return { ok: true, quote: exact, value: value, start: at, end: at + quote.length };
    }
    return { ok: false, reason: "the phrase does not support this field" };
  }

  function analyse(text, packId, rate, opts) {
    text = String(text || "");
    var language = detectLanguage(text);
    var pack = PACKS[packId] || PACKS.web;
    var vh = vagueHits(text);
    var ledger = { proposed: 0, verified: 0, rejected: [], fields: 0 };
    var fields = [];

    pack.fields.forEach(function (spec) {
      var hit = null, value = null, rule = null, quotes = [];

      var allPats = (spec.pats || []).concat(HI_PATS[spec.id] || []);
      if (allPats.length) {
        for (var i = 0; i < allPats.length && !hit; i++) {
          var p = allPats[i];
          var hits = findAll(text, p.re, p.group);
          for (var j = 0; j < hits.length; j++) {
            var h = hits[j];
            ledger.proposed++;
            var val = p.value ? p.value(h.quote) : h.quote;
            var ok = spec.support ? spec.support(h.quote, val) : true;
            if (!ok) {
              ledger.rejected.push({ id: spec.id, quote: h.quote, reason: "the phrase does not support this field" });
              continue;
            }
            hit = h; value = val; rule = p.re.source.slice(0, 44);
            if (spec.multi) {
              hits.forEach(function (x) { quotes.push({ quote: x.quote, start: x.start, end: x.end }); });
              value = hits.map(function (x) { return tidy(x.quote); }).filter(function (v, k, a) { return a.indexOf(v) === k; }).join(", ");
            }
            break;
          }
        }
      }

      var f = { id: spec.id, label: spec.label, brief: spec.brief, q: spec.q,
        blocks: spec.blocks || null, low: spec.low || 0, high: spec.high || 0 };

      /* a request can say out loud that something is not decided */
      var openHit = null;
      if (!hit && spec.open) {
        for (var k = 0; k < spec.open.length && !openHit; k++) {
          var oh = findAll(text, spec.open[k].re);
          if (oh.length) openHit = { hit: oh[0], label: spec.open[k].label };
        }
      }

      if (hit) {
        f.status = "confirmed";
        f.value = cleanValue(value);
        f.quote = hit.quote;
        f.start = hit.start;
        f.end = hit.end;
        f.rule = rule;
        f.verified = true;
        ledger.verified++;
      } else if (openHit) {
        var ors = spec.readings || [{ t: "a small range", low: f.low, high: f.high }];
        f.status = "unclear";
        f.value = openHit.label;
        f.quote = openHit.hit.quote;
        f.start = openHit.hit.start;
        f.end = openHit.hit.end;
        f.readings = ors;
        f.low = Math.min.apply(null, ors.map(function (r) { return r.low; }));
        f.high = Math.max.apply(null, ors.map(function (r) { return r.high; }));
      } else if (spec.vague) {
        var rel = vh.filter(function (v) { return spec.vague.indexOf(v.blocks) !== -1; });
        if (rel.length) {
          var readings = [];
          rel.forEach(function (v) { v.readings.forEach(function (r) { readings.push({ t: r.t, low: r.low, high: r.high }); }); });
          f.status = "unclear";
          f.value = rel.map(function (v) { return '"' + v.w + '"'; }).join(", ");
          f.quote = rel[0].quote;
          f.start = rel[0].start;
          f.end = rel[0].end;
          f.readings = readings;
          f.vague = rel.map(function (v) { return v.w; });
          f.low = Math.min.apply(null, readings.map(function (r) { return r.low; }));
          f.high = Math.max.apply(null, readings.map(function (r) { return r.high; }));
        } else {
          f.status = "missing";
        }
      } else {
        f.status = "missing";
      }

      fields.push(f);
    });

    /* the verifier: a confirmed line must still exist in the source */
    fields.forEach(function (f) {
      if (f.status !== "confirmed") return;
      var atSpan = f.start !== null && text.slice(f.start, f.end) === f.quote;
      if (!atSpan) {
        var idx = text.indexOf(f.quote);
        if (idx === -1) {
          f.status = "missing";
          f.value = null;
          f.verified = false;
          ledger.verified--;
          ledger.rejected.push({ id: f.id, quote: f.quote, reason: "quote not found in the source text" });
        } else {
          f.start = idx; f.end = idx + f.quote.length;
        }
      }
    });

    /* The model proposer: a second proposer behind the same verifier.
       It only sees fields the rules left open, and every proposal is
       checked by verifyProposal before it can confirm a field. */
    var modelLedger = { proposed: 0, verified: 0, rejected: [] };
    var mp = (opts && opts.model === false) ? null : modelProposer();
    if (mp) {
      var proposals = mp.propose(text, pack.id) || [];
      proposals.forEach(function (pr) {
        var target = null;
        fields.forEach(function (f) { if (f.id === pr.id) target = f; });
        if (!target || target.status === "confirmed") return;
        modelLedger.proposed++;
        var check = verifyProposal(text, pack.id, pr);
        if (!check.ok) {
          var rej = { id: pr.id, quote: pr.quote, reason: "model proposal: " + check.reason, source: "model" };
          modelLedger.rejected.push(rej);
          ledger.rejected.push(rej);
          return;
        }
        target.status = "confirmed";
        target.value = cleanValue(check.value);
        target.quote = check.quote;
        target.start = check.start;
        target.end = check.end;
        target.verified = true;
        target.source = "model";
        modelLedger.verified++;
        ledger.verified++;
      });
    }
    ledger.modelProposed = modelLedger.proposed;
    ledger.modelVerified = modelLedger.verified;
    ledger.modelRejected = modelLedger.rejected;

    /* Confidence: how much to trust each confirmed line. A number or a
       date stated in so many words is high, a plain phrase is medium,
       and a line the second pass inferred is one step down, so the
       reader knows which lines to check before sending. */
    fields.forEach(function (f) {
      if (f.status !== "confirmed") { f.confidence = null; return; }
      var hasNum = /\d/.test(f.value || "") || /\d/.test(f.quote || "");
      if (f.source === "model") f.confidence = hasNum ? "medium" : "low";
      else f.confidence = hasNum ? "high" : "medium";
    });

    /* Counts shown on the page must agree with what the page draws:
       "proposed" is the number of phrases actually quoted (one per field
       that carries a quote), "verified" is confirmed lines. The extraction
       loop above counts every pattern attempt, which is not what the
       reader sees, so it is recomputed here from the final fields. */
    ledger.proposed = fields.filter(function (f) { return f.start !== null && f.start !== undefined; }).length;
    ledger.fields = fields.length;
    ledger.rejectedCount = ledger.rejected.length;

    /* exposure: what guessing on the expensive reading would cost */
    var open = fields.filter(function (f) { return f.status !== "confirmed"; });
    var buckets = {};
    open.forEach(function (f) {
      var g = GROUP[f.id] || f.id;
      if (!buckets[g]) buckets[g] = { low: Infinity, high: 0 };
      buckets[g].low = Math.min(buckets[g].low, f.low);
      buckets[g].high = Math.max(buckets[g].high, f.high);
    });
    var lowH = 0, highH = 0;
    Object.keys(buckets).forEach(function (g) {
      lowH += isFinite(buckets[g].low) ? buckets[g].low : 0;
      highH += buckets[g].high;
    });
    var r = typeof rate === "number" && rate > 0 ? rate : 1200;

    /* Deadline resolver: turn the way it was written into a date we can plan on. */
    if (Dates) {
      fields.forEach(function (f) {
        if (f.id !== "delivery_date") return;
        var res = Dates.resolve(f.quote || "", null);
        if (!res && f.status !== "confirmed") {
          for (var k = 0; k < FEST_NAMES.length && !res; k++) {
            var re = new RegExp("\\b(?:before|by|till|until|on)?\\s*(" + FEST_NAMES[k] + ")\\b", "i");
            var mm = text.match(re);
            if (mm) res = Dates.resolve(mm[0], null);
          }
        }
        if (res) {
          f.resolved = res;
          if (f.status === "missing") {
            f.status = "unclear";
            f.value = "\u201c" + (f.quote || res.label) + "\u201d";
            f.blocks = f.blocks || "the schedule";
          }
        }
      });
    }

    /* Clarity: how much of what this pack needs is actually settled.
       A confirmed field counts fully, an unclear one counts partly,
       a missing one counts nothing, weighted by what it costs to get wrong. */
    var weights = { deliverable: 14, page_count: 12, features: 12, visual_direction: 14,
      content_owner: 11, delivery_date: 12, definition_of_done: 9, revisions: 7,
      budget: 8, platform: 6, hosting: 4, reference: 4, formats: 8, usage_rights: 7,
      word_count: 10, channels: 7, script: 8, length: 9 };
    var totalW = 0, gotW = 0;
    fields.forEach(function (f) {
      var w = weights[f.id] || 5;
      totalW += w;
      if (f.status === "confirmed") gotW += w;
      else if (f.status === "unclear") gotW += w * 0.45;
    });
    var clarity = totalW ? Math.round((gotW / totalW) * 100) : 0;

    return {
      pack: pack.id,
      packLabel: pack.label,
      language: language,
      clarity: {
        score: clarity,
        band: clarity >= 80 ? "ready" : clarity >= 50 ? "close" : "thin",
        confirmed: fields.filter(function (f) { return f.status === "confirmed"; }).length,
        total: fields.length
      },
      version: VERSION,
      fields: fields,
      vague: vh,
      ledger: ledger,
      risk: { lowHours: lowH, highHours: highH, rate: r,
        lowMoney: lowH * r, highMoney: highH * r,
        openCount: open.length,
        confirmed: fields.filter(function (f) { return f.status === "confirmed"; }).length }
    };
  }

  var Q_HI = {
    page_count: "कुल कितने पेज या स्क्रीन चाहिए?",
    features: "कौन सी चीज़ें पहले दिन से चलनी चाहिए: {x}?",
    visual_direction: "दो या तीन साइट भेज सकते हैं जो आपको {x} लगती हैं, ताकि डिज़ाइन शुरू होने से पहले दिशा तय हो जाए?",
    content_owner: "टेक्स्ट, तस्वीरें और लोगो आप भेजेंगे या वह मेरे काम में शामिल है?",
    delivery_date: "साइट किस तारीख तक लाइव चाहिए, और क्या कोई कार्यक्रम उस तारीख से जुड़ा है?",
    definition_of_done: "आपके लिए काम पूरा होने का मतलब क्या है: साइट लाइव, एक हैंडओवर मीटिंग, या टीम को ट्रेनिंग?",
    revisions: "पहले रिव्यू के बाद कितने राउंड बदलाव मानूं?",
    budget: "क्या कोई बजट रेंज है जिसमें मुझे डिज़ाइन करना चाहिए?",
    platform: "कोई तय प्लेटफ़ॉर्म है जिस पर यह चलना चाहिए, या मैं चुन लूं?",
    hosting: "डोमेन और होस्टिंग आपके पास है, या मैं दोनों का इंतज़ाम करूं?",
    reference: "कोई पुराना लोगो, ब्रांड गाइड या साइट है जिसे मैं फॉलो करूं?",
    formats: "कौन सी फाइलें चाहिए: प्रिंट के लिए PDF, एडिट वाली सोर्स फाइल, SVG, या सोशल साइज़?",
    usage_rights: "यह कहाँ इस्तेमाल होगा: प्रिंट, वेब, पैकेजिंग, या पेड ऐड? क्या लाइसेंस एक्सक्लूसिव चाहिए?",
    word_count: "हर पीस कितना लंबा हो, और इस बैच में कुल कितने पीस हैं?",
    channels: "यह कहाँ पब्लिश होगा: वेबसाइट, LinkedIn, Instagram, या न्यूज़लेटर?",
    length: "फाइनल वीडियो कितना लंबा हो, और कितने वर्शन चाहिए?",
    script: "स्क्रिप्ट और स्टोरीबोर्ड तैयार है, या मुझे लिखना है?",
    post_count: "इस बैच में कितने पोस्ट या रील्स हैं, और कितने हफ्तों में?",
    scheduling: "कौन पोस्ट करेगा, और क्या पहले से शेड्यूल करना है?"
  };

  /* The same questions in Marathi, Bengali and Gujarati, written as
     proper sentences in each language. Picking a site language puts
     the questions in that language too. */
  var Q_MR = {
    page_count: "एकूण किती पेजेस किंवा स्क्रीन्स हव्या आहेत?",
    features: "पहिल्या दिवसापासून कोणत्या गोष्टी चालू असायला हव्यात: {x}?",
    visual_direction: "तुम्हाला {x} वाटणाऱ्या दोन-तीन साइट्स पाठवू शकता का, म्हणजे डिझाइन सुरू होण्याआधी दिशा ठरेल?",
    content_owner: "मजकूर, फोटो आणि लोगो तुम्ही पाठवणार, की ते माझ्या कामात समाविष्ट आहे?",
    delivery_date: "साइट कोणत्या तारखेपर्यंत लाइव्ह हवी आहे, आणि त्या तारखेशी एखादा कार्यक्रम जोडलेला आहे का?",
    definition_of_done: "तुमच्यासाठी काम पूर्ण म्हणजे काय: साइट लाइव्ह, एक हँडओव्हर मीटिंग, की टीमला ट्रेनिंग?",
    revisions: "पहिल्या रिव्ह्यूनंतर बदलांचे किती राउंड धरू?",
    budget: "डिझाइन करताना पाळायची अशी एखादी बजेट रेंज आहे का?",
    platform: "हे चालण्यासाठी एखादा ठरलेला प्लॅटफॉर्म आहे का, की मी निवडू?",
    hosting: "डोमेन आणि होस्टिंग तुमच्याकडे आहे, की दोन्हीची व्यवस्था मी करू?",
    reference: "पाळायचा असा जुना लोगो, ब्रँड गाइड किंवा साइट आहे का?",
    formats: "कोणत्या फाइल्स हव्या आहेत: प्रिंटसाठी PDF, एडिट करता येणारी सोर्स फाइल, SVG, की सोशल साइझेस?",
    usage_rights: "हे कुठे वापरले जाईल: प्रिंट, वेब, पॅकेजिंग, की पेड जाहिराती? लायसन्स एक्सक्लुझिव्ह हवा आहे का?",
    word_count: "प्रत्येक पीस किती लांब असावा, आणि या बॅचमध्ये एकूण किती पीसेस आहेत?",
    channels: "हे कुठे पब्लिश होईल: वेबसाइट, LinkedIn, Instagram, की न्यूजलेटर?",
    length: "फायनल व्हिडिओ किती लांब असावा, आणि किती व्हर्जन्स हवी आहेत?",
    script: "स्क्रिप्ट आणि स्टोरीबोर्ड तयार आहे, की मी लिहायचे आहे?",
    post_count: "या बॅचमध्ये किती पोस्ट्स किंवा रील्स आहेत, आणि किती आठवड्यांत?",
    scheduling: "पोस्ट कोण करणार, आणि आधीच शेड्यूल करायचे आहे का?"
  };

  var Q_BN = {
    page_count: "মোট কতগুলো পেজ বা স্ক্রিন লাগবে?",
    features: "প্রথম দিন থেকে কোন কোন জিনিস চলতে হবে: {x}?",
    visual_direction: "আপনার কাছে {x} মনে হয় এমন দুই-তিনটি সাইট পাঠাতে পারবেন কি, যাতে ডিজাইন শুরুর আগেই দিক ঠিক হয়ে যায়?",
    content_owner: "লেখা, ছবি আর লোগো আপনি পাঠাবেন, নাকি সেটা আমার কাজের মধ্যে পড়ে?",
    delivery_date: "সাইট কোন তারিখের মধ্যে লাইভ চাই, আর সেই তারিখের সঙ্গে কোনো অনুষ্ঠান জড়িত আছে কি?",
    definition_of_done: "আপনার কাছে কাজ শেষ মানে কী: সাইট লাইভ, একটি হ্যান্ডওভার মিটিং, নাকি টিমকে ট্রেনিং?",
    revisions: "প্রথম রিভিউয়ের পর কত রাউন্ড বদল ধরব?",
    budget: "ডিজাইন করার সময় মানতে হবে এমন কোনো বাজেট রেঞ্জ আছে কি?",
    platform: "এটা চলার জন্য নির্দিষ্ট কোনো প্ল্যাটফর্ম আছে, নাকি আমি বেছে নেব?",
    hosting: "ডোমেইন আর হোস্টিং আপনার কাছে আছে, নাকি দুটোরই ব্যবস্থা আমি করব?",
    reference: "মেনে চলার মতো পুরনো লোগো, ব্র্যান্ড গাইড বা সাইট আছে কি?",
    formats: "কোন কোন ফাইল লাগবে: প্রিন্টের জন্য PDF, এডিট করা যায় এমন সোর্স ফাইল, SVG, নাকি সোশ্যাল সাইজ?",
    usage_rights: "এটা কোথায় ব্যবহার হবে: প্রিন্ট, ওয়েব, প্যাকেজিং, নাকি পেইড বিজ্ঞাপন? লাইসেন্স এক্সক্লুসিভ লাগবে কি?",
    word_count: "প্রতিটি পিস কত লম্বা হবে, আর এই ব্যাচে মোট কতগুলো পিস আছে?",
    channels: "এটা কোথায় পাবলিশ হবে: ওয়েবসাইট, LinkedIn, Instagram, নাকি নিউজলেটার?",
    length: "ফাইনাল ভিডিও কত লম্বা হবে, আর কতগুলো ভার্সন লাগবে?",
    script: "স্ক্রিপ্ট আর স্টোরিবোর্ড তৈরি আছে, নাকি আমাকে লিখতে হবে?",
    post_count: "এই ব্যাচে কতগুলো পোস্ট বা রিল আছে, আর কত সপ্তাহে?",
    scheduling: "পোস্ট কে করবে, আর আগে থেকে শিডিউল করতে হবে কি?"
  };

  var Q_GU = {
    page_count: "કુલ કેટલા પેજ કે સ્ક્રીન જોઈએ છે?",
    features: "પહેલા દિવસથી કઈ કઈ વસ્તુઓ ચાલુ હોવી જોઈએ: {x}?",
    visual_direction: "તમને {x} લાગે એવી બે-ત્રણ સાઇટ મોકલી શકો, જેથી ડિઝાઇન શરૂ થાય તે પહેલાં દિશા નક્કી થઈ જાય?",
    content_owner: "લખાણ, ફોટા અને લોગો તમે મોકલશો, કે તે મારા કામમાં સમાયેલું છે?",
    delivery_date: "સાઇટ કઈ તારીખ સુધીમાં લાઇવ જોઈએ છે, અને તે તારીખ સાથે કોઈ પ્રસંગ જોડાયેલો છે?",
    definition_of_done: "તમારા માટે કામ પૂરું એટલે શું: સાઇટ લાઇવ, એક હેન્ડઓવર મીટિંગ, કે ટીમને ટ્રેનિંગ?",
    revisions: "પહેલા રિવ્યૂ પછી ફેરફારના કેટલા રાઉન્ડ ધારું?",
    budget: "ડિઝાઇન કરતી વખતે જાળવવાની એવી કોઈ બજેટ રેન્જ છે?",
    platform: "આ ચાલવા માટે કોઈ નક્કી પ્લેટફોર્મ છે, કે હું પસંદ કરું?",
    hosting: "ડોમેન અને હોસ્ટિંગ તમારી પાસે છે, કે બંનેની વ્યવસ્થા હું કરું?",
    reference: "અનુસરવાનો એવો જૂનો લોગો, બ્રાન્ડ ગાઇડ કે સાઇટ છે?",
    formats: "કઈ કઈ ફાઇલ જોઈએ છે: પ્રિન્ટ માટે PDF, એડિટ થઈ શકે એવી સોર્સ ફાઇલ, SVG, કે સોશિયલ સાઇઝ?",
    usage_rights: "આ ક્યાં વપરાશે: પ્રિન્ટ, વેબ, પેકેજિંગ, કે પેઇડ જાહેરાત? લાઇસન્સ એક્સક્લુઝિવ જોઈએ છે?",
    word_count: "દરેક પીસ કેટલો લાંબો હોવો જોઈએ, અને આ બેચમાં કુલ કેટલા પીસ છે?",
    channels: "આ ક્યાં પબ્લિશ થશે: વેબસાઇટ, LinkedIn, Instagram, કે ન્યૂઝલેટર?",
    length: "ફાઇનલ વિડિયો કેટલો લાંબો હોવો જોઈએ, અને કેટલા વર્ઝન જોઈએ છે?",
    script: "સ્ક્રિપ્ટ અને સ્ટોરીબોર્ડ તૈયાર છે, કે મારે લખવાનું છે?",
    post_count: "આ બેચમાં કેટલી પોસ્ટ કે રીલ છે, અને કેટલા અઠવાડિયામાં?",
    scheduling: "પોસ્ટ કોણ કરશે, અને અગાઉથી શેડ્યૂલ કરવાનું છે?"
  };

  var Q_BY_LANG = { hi: Q_HI, mr: Q_MR, bn: Q_BN, gu: Q_GU };
  var Q_FEATURES_FALLBACK = {
    hi: "पहले दिन से कौन सी चीज़ें चलनी चाहिए?",
    mr: "पहिल्या दिवसापासून कोणत्या गोष्टी चालू असायला हव्यात?",
    bn: "প্রথম দিন থেকে কোন কোন জিনিস চলতে হবে?",
    gu: "પહેલા દિવસથી કઈ કઈ વસ્તુઓ ચાલુ હોવી જોઈએ?"
  };
  var Q_MODERN_WORD = { hi: "आधुनिक", mr: "आधुनिक", bn: "আধুনিক", gu: "આધુનિક" };
  var Q_RESOLVED = {
    hi: {
      date: function (quote, to) { return "आपने \u201c" + quote + "\u201d लिखा है, जो " + to + " है. क्या यही go live की तारीख है?"; },
      range: function (quote, from, to) { return "आपने \u201c" + quote + "\u201d लिखा है. हमारे कैलेंडर में यह " + from + " से " + to + " तक है. असली डेडलाइन कौन सी है?"; }
    },
    mr: {
      date: function (quote, to) { return "तुम्ही \u201c" + quote + "\u201d लिहिले आहे, म्हणजे " + to + ". हीच go live तारीख आहे का?"; },
      range: function (quote, from, to) { return "तुम्ही \u201c" + quote + "\u201d लिहिले आहे. आमच्या कॅलेंडरनुसार हे " + from + " ते " + to + " आहे. खरी डेडलाइन कोणती?"; }
    },
    bn: {
      date: function (quote, to) { return "আপনি \u201c" + quote + "\u201d লিখেছেন, মানে " + to + ". এটাই কি go live-এর তারিখ?"; },
      range: function (quote, from, to) { return "আপনি \u201c" + quote + "\u201d লিখেছেন. আমাদের ক্যালেন্ডারে এটা " + from + " থেকে " + to + " পর্যন্ত. আসল ডেডলাইন কোনটি?"; }
    },
    gu: {
      date: function (quote, to) { return "તમે \u201c" + quote + "\u201d લખ્યું છે, એટલે " + to + ". શું આ જ go live તારીખ છે?"; },
      range: function (quote, from, to) { return "તમે \u201c" + quote + "\u201d લખ્યું છે. અમારા કૅલેન્ડર મુજબ આ " + from + " થી " + to + " સુધી છે. ખરી ડેડલાઇન કઈ?"; }
    }
  };

  /* What changed between two rounds. A field that was Confirmed and is no
     longer Confirmed is reported as reopened, which is the case a rebuild
     hides and a person needs to see. */
  function diff(before, after) {
    var resolved = [], reopened = [], changed = [], still = [];
    (after.fields || []).forEach(function (a) {
      var b = null;
      for (var i = 0; i < (before.fields || []).length; i++) {
        if (before.fields[i].id === a.id) { b = before.fields[i]; break; }
      }
      if (!b) return;
      if (b.status !== "confirmed" && a.status === "confirmed") {
        resolved.push({ id: a.id, label: a.label, value: a.value, quote: a.quote });
      } else if (b.status === "confirmed" && a.status !== "confirmed") {
        reopened.push({ id: a.id, label: a.label, was: b.value, now: a.status });
      } else if (b.status === "confirmed" && a.status === "confirmed" && b.value !== a.value) {
        changed.push({ id: a.id, label: a.label, from: b.value, to: a.value });
      }
      if (a.status !== "confirmed") still.push({ id: a.id, label: a.label });
    });
    return { resolved: resolved, reopened: reopened, changed: changed, still: still };
  }

  function questions(result) {
    var open = result.fields.filter(function (f) { return f.status !== "confirmed" && f.q; });
    open.sort(function (a, b) { return (b.high - b.low) - (a.high - a.low); });
    return open.map(function (f) {
      var q = f.q;
      var first = f.vague && f.vague.length ? f.vague[0]
        : (f.value || "").replace(/["]/g, "").split(",")[0].trim();
      if (q.indexOf("{x}") !== -1) {
        if (f.id === "features") {
          /* The client listed no features, so there is nothing to put
             after the colon. Ask what the features are instead. */
          q = "What features must work on day one, for example a contact form, payments, or booking?";
        } else if (first) {
          q = q.replace("{x}", first);
        } else if (f.id === "visual_direction" && result.pack === "content") {
          q = "Should the writing sound friendly, formal, or closer to how your team already speaks?";
        } else if (f.id === "visual_direction") {
          q = "Can you share two or three references you like, so we agree on the direction first?";
        } else {
          q = q.replace("{x}", f.label.toLowerCase());
        }
      }
      var qcode = result.language && Q_BY_LANG[result.language.code] ? result.language.code : null;
      var qdict = qcode ? Q_BY_LANG[qcode] : null;
      if (f.id === "delivery_date" && f.resolved) {
        var r = f.resolved;
        if (qcode && Q_RESOLVED[qcode]) {
          q = r.kind === "date"
            ? Q_RESOLVED[qcode].date(f.quote || r.label, r.toText)
            : Q_RESOLVED[qcode].range(f.quote || r.label, r.fromText, r.toText);
        } else {
          q = r.kind === "date"
            ? "You wrote \u201c" + (f.quote || r.label) + "\u201d, which is " + r.toText + ". Is that the go live date?"
            : "You wrote \u201c" + (f.quote || r.label) + "\u201d. On our calendar that is " + r.fromText + " to " + r.toText + ". Which end is the real deadline?";
        }
        return { q: q, field: f.id, label: f.label, weight: f.high - f.low, resolved: r,
          why: "Resolved from the wording, so it can be priced.", whyKind: "resolved" };
      }

      if (qdict && qdict[f.id]) {
        q = qdict[f.id];
        if (f.id === "features") {
          q = Q_FEATURES_FALLBACK[qcode];
        } else if (q.indexOf("{x}") !== -1) {
          q = q.replace("{x}", f.vague && f.vague.length ? f.vague[0] : Q_MODERN_WORD[qcode]);
        }
      }
      return { q: q, field: f.id, label: f.label, weight: f.high - f.low,
        why: f.status === "unclear" ? "The request says " + f.value + ", which leaves " + (f.blocks || "this") + " open."
          : "The request does not mention this at all.",
        whyKind: f.status === "unclear" ? "unclear" : "missing",
        whyValue: f.value || "", whyBlocks: f.blocks || "" };
    }).slice(0, 8);
  }

  return { analyse: analyse, questions: questions, diff: diff, verifyProposal: verifyProposal, modelProposer: modelProposer, detectLanguage: detectLanguage, dates: Dates, PACKS: PACKS, LEXICON: LEXICON, VERSION: VERSION, esc: esc };
});
