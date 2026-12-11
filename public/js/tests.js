/* BriefReady test suite
 * 88 fixtures, run in the browser or in Node. Every number the product
 * shows about itself is computed here at run time. Nothing is hard coded.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.BriefTests = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var FIXTURES = [
    /* --- 12 realistic requests -------------------------------------- */
    { id: "T01", pack: "web", text: "Hi, need a website for my business. Should look modern and professional. We need it live ASAP, maybe in 3-4 weeks? Budget is flexible. I'll send the photos and text later. Need a contact form and a gallery. Let me know the cost.",
      expect: { deliverable: "confirmed", delivery_date: "confirmed", content_owner: "confirmed", visual_direction: "unclear", budget: "unclear", page_count: "missing", revisions: "missing" }, vague: ["modern", "professional", "asap", "flexible"] },

    { id: "T02", pack: "web", text: "We need a 6 page WordPress site with a contact form, gallery and blog. I will send all the content and images by 10 December. Go live by 20 January for our launch event. Budget Rs 120000. Two rounds of revisions. Use the logo from our brand guide.",
      expect: { deliverable: "confirmed", page_count: "confirmed", platform: "confirmed", delivery_date: "confirmed", budget: "confirmed", revisions: "confirmed", content_owner: "confirmed", hosting: "missing" } },

    { id: "T03", pack: "web", text: "Build a modern website quickly.",
      expect: { deliverable: "confirmed", visual_direction: "unclear", delivery_date: "unclear", page_count: "missing", content_owner: "missing", budget: "missing" }, vague: ["modern", "quickly"] },

    { id: "T04", pack: "web", text: "Need an online store on Shopify. 12 products to start. Payments through Razorpay. We already have the content and product photos. Launch is on 15 March.",
      expect: { deliverable: "confirmed", platform: "confirmed", content_owner: "confirmed", delivery_date: "confirmed", features: "confirmed" } },

    { id: "T05", pack: "web", text: "Looking for someone to redo our site. It is old and slow. No budget decided yet, but not very expensive. Timeline is flexible.",
      expect: { deliverable: "confirmed", budget: "unclear", delivery_date: "unclear" }, vague: ["flexible"] },

    { id: "T06", pack: "web", text: "We are a school. Need a website with admission enquiry form, gallery and a notice board. Content will be shared by our office. Need it before the new session in June. Budget around 45,000.",
      expect: { deliverable: "confirmed", content_owner: "confirmed", budget: "confirmed", features: "confirmed" } },

    { id: "T07", pack: "web", text: "Redesign our restaurant website. Must feel premium. Menu page, gallery, table booking and WhatsApp ordering. We will provide all photos. Go live before Diwali.",
      expect: { visual_direction: "unclear", content_owner: "confirmed", features: "confirmed" }, vague: ["premium"] },

    { id: "T08", pack: "web", text: "Simple portfolio site for a photographer. One page is enough. Just needs a gallery and a contact form. I can share the images. No deadline.",
      expect: { deliverable: "confirmed", page_count: "confirmed", features: "confirmed", content_owner: "confirmed" }, vague: ["simple"] },

    { id: "T09", pack: "web", text: "Need a booking site for our clinic. Patients should be able to pick a slot. Admin panel for the staff. Domain and hosting we already have. Please quote.",
      expect: { deliverable: "confirmed", features: "confirmed", hosting: "confirmed", page_count: "missing" } },

    { id: "T10", pack: "web", text: "We want a landing page for a product launch. Needs to look sleek. Copy and images we will give. Launch date is 8 February.",
      expect: { deliverable: "confirmed", visual_direction: "unclear", content_owner: "confirmed", delivery_date: "confirmed" }, vague: ["sleek"] },

    { id: "T11", pack: "web", text: "hello sir, need website. budget 20k. jaldi chahiye. basic sa hi. contact me.",
      expect: { deliverable: "confirmed", budget: "confirmed", delivery_date: "unclear" }, vague: ["jaldi", "basic sa"] },

    { id: "T12", pack: "web", text: "Build a web app for our sales team. React frontend, 4 screens, login and a dashboard. We will send the data model. Two rounds of changes. Need it by 30 April. Budget 3 lakh.",
      expect: { deliverable: "confirmed", page_count: "confirmed", platform: "confirmed", revisions: "confirmed", delivery_date: "confirmed", budget: "confirmed", content_owner: "confirmed" } },

    /* --- 28 edge cases ---------------------------------------------- */
    { id: "T13", pack: "web", text: "", expect: { deliverable: "missing", page_count: "missing", delivery_date: "missing" } },
    { id: "T14", pack: "web", text: "   ", expect: { deliverable: "missing" } },
    { id: "T15", pack: "web", text: "hi", expect: { deliverable: "missing", visual_direction: "missing" } },
    { id: "T16", pack: "web", text: "Need a website.", expect: { deliverable: "confirmed", page_count: "missing" } },
    { id: "T17", pack: "web", text: "Need a website. Deadline 24/7 support is important to us.", expect: { deliverable: "confirmed", delivery_date: "missing" } },
    { id: "T18", pack: "web", text: "We have 5k followers and want a site to match.", expect: { deliverable: "confirmed", budget: "missing" } },
    { id: "T19", pack: "web", text: "Budget is 50k. Site should be clean.", expect: { budget: "confirmed", visual_direction: "unclear" } },
    { id: "T20", pack: "web", text: "5 pages please. Nothing else decided.", expect: { page_count: "confirmed", deliverable: "missing" } },
    { id: "T21", pack: "web", text: "Need it by Friday.", expect: { delivery_date: "confirmed" } },
    { id: "T22", pack: "web", text: "Need it next month.", expect: { delivery_date: "confirmed" } },
    { id: "T23", pack: "web", text: "Deadline is 12/03.", expect: { delivery_date: "confirmed" } },
    { id: "T24", pack: "web", text: "WordPress site, 3 pages, contact form, I'll send text.", expect: { platform: "confirmed", page_count: "confirmed", content_owner: "confirmed" } },
    { id: "T25", pack: "web", text: "Website with payments and a shopping cart. No other details.", expect: { features: "confirmed", page_count: "missing" } },
    { id: "T26", pack: "web", text: "Make it look like apple.com.", expect: { visual_direction: "confirmed" } },
    { id: "T27", pack: "web", text: "Go live by 20 March. Handover with a short training session.", expect: { delivery_date: "confirmed", definition_of_done: "confirmed" } },
    { id: "T28", pack: "web", text: "Three rounds of revisions included, right?", expect: { revisions: "confirmed" } },
    { id: "T29", pack: "web", text: "Our domain and hosting are already paid for.", expect: { hosting: "confirmed" } },
    { id: "T30", pack: "web", text: "Budget flexible. Timeline ASAP. Look should be premium.", expect: { budget: "unclear", delivery_date: "unclear", visual_direction: "unclear" } },
    { id: "T31", pack: "web", text: "Please make it modern, professional, clean and minimal. That is all we know.", expect: { visual_direction: "unclear" }, vague: ["modern", "professional", "clean", "minimal"] },
    { id: "T32", pack: "web", text: "We need a website for our wedding invitation. Single page. We have all photos.", expect: { page_count: "confirmed", content_owner: "confirmed" } },
    { id: "T33", pack: "design", text: "Need a logo and brand identity. Should look premium. Deliver print ready PDF and SVG. Two rounds of changes. Budget 40,000.", expect: { deliverable: "confirmed", formats: "confirmed", revisions: "confirmed", budget: "confirmed", visual_direction: "unclear" } },
    { id: "T34", pack: "design", text: "Packaging design for a tea brand. Need the source files. Usage rights for print only.", expect: { deliverable: "confirmed", formats: "confirmed", usage_rights: "confirmed" } },
    { id: "T35", pack: "content", text: "Need 8 blog posts, 1200 words each, for our website. Friendly tone. We will send the topic notes.", expect: { deliverable: "confirmed", word_count: "confirmed", channels: "confirmed", content_owner: "confirmed" } },
    { id: "T36", pack: "content", text: "LinkedIn posts for our founders. 10 posts, short. Budget 15k.", expect: { deliverable: "confirmed", channels: "confirmed", budget: "confirmed" } },
    { id: "T37", pack: "video", text: "60 second promo video for Instagram. We have the footage. Need 9:16 and 1:1 versions. Two rounds of edits.", expect: { deliverable: "confirmed", length: "confirmed", formats: "confirmed", content_owner: "confirmed", revisions: "confirmed" } },
    { id: "T38", pack: "video", text: "Explainer animation, 90 seconds, script we will write.", expect: { deliverable: "confirmed", length: "confirmed", script: "confirmed" } },
    { id: "T39", pack: "web", text: "Build a website. Build a website. Build a website. Build a website.", expect: { deliverable: "confirmed", page_count: "missing" } },
    { id: "T40", pack: "web", text: "Roughly 4 to 6 pages, ecommerce with checkout, contact form, 2 revisions, go live 15 June, budget 80k, Shopify.",
      expect: { page_count: "confirmed", features: "confirmed", revisions: "confirmed", delivery_date: "confirmed", budget: "confirmed", platform: "confirmed" } },

    /* --- requests written in Hindi and Hinglish ---------------------- */
    { id: "T41", pack: "web", text: "हमें एक वेबसाइट चाहिए। आधुनिक दिखे। 5 पेज। जल्दी चाहिए। बजट 50000 रुपये। मैं तस्वीरें भेज दूंगा। कांटेक्ट फॉर्म और गैलरी चाहिए।",
      expect: { deliverable: "confirmed", page_count: "confirmed", budget: "confirmed", content_owner: "confirmed", visual_direction: "unclear", delivery_date: "unclear" }, vague: ["आधुनिक", "जल्दी"] },

    { id: "T42", pack: "web", text: "साइट चाहिए, साफ और सिंपल। 20 मार्च तक लाइव करना है। वर्डप्रेस पर बनाओ।",
      expect: { deliverable: "confirmed", delivery_date: "confirmed", platform: "confirmed", visual_direction: "unclear" } },

    { id: "T43", pack: "web", text: "need website, modern look, 6 pages, budget 40k, jaldi chahiye, contact form bhi",
      expect: { deliverable: "confirmed", page_count: "confirmed", budget: "confirmed", delivery_date: "unclear", visual_direction: "unclear" }, vague: ["jaldi", "modern"] },

    { id: "T44", pack: "web", text: "हमें ई-कॉमर्स स्टोर चाहिए। पेमेंट और बुकिंग। तीन रिवीजन। लॉन्च 15 जून। बजट 1 लाख रुपये।",
      expect: { deliverable: "confirmed", features: "confirmed", budget: "confirmed", revisions: "confirmed", delivery_date: "confirmed" } },

    /* --- money regressions: a count is not a budget, and decimals survive --- */
    { id: "T45", pack: "web", text: "Need a website for our shop. Budget is 5k followers for our instagram, so we can promote it. Six pages.",
      expect: { budget: "missing", page_count: "confirmed" } },

    { id: "T46", pack: "web", text: "Need a website. Budget 1.5 lakh. Launch 20 March.",
      expect: { budget: "confirmed", delivery_date: "confirmed" },
      value: { budget: "1.5 lakh" } },

    { id: "T47", pack: "web", text: "Need a website. Budget 80k, 5 pages, 2 revisions.",
      expect: { budget: "confirmed", page_count: "confirmed", revisions: "confirmed" },
      value: { budget: "80k", page_count: "5 pages" } },

    { id: "T48", pack: "web", text: "Need a website. Budget 2 cr, launching in April.",
      expect: { budget: "confirmed" },
      value: { budget: "2 cr" } },

    { id: "T49", pack: "web", text: "Need a website. Budget around 40,000, 10 pages, 30 second intro video.",
      expect: { budget: "confirmed", page_count: "confirmed" },
      value: { budget: "40,000" } },

    /* --- design pack: 6 more ---------------------------------------- */
    { id: "T50", pack: "design", text: "Need a logo for our bakery. Should look premium and friendly. Need SVG and print ready PDF. Three rounds of changes. Budget 25,000. Need it before our opening on 12 April.",
      expect: { deliverable: "confirmed", formats: "confirmed", revisions: "confirmed", budget: "confirmed", delivery_date: "confirmed", visual_direction: "unclear" }, vague: ["premium"] },

    { id: "T51", pack: "design", text: "Packaging design for a spice brand. We will send the product photos and brand details. Need exclusive rights for print and web. Source files included.",
      expect: { deliverable: "confirmed", formats: "confirmed", usage_rights: "confirmed", definition_of_done: "confirmed", content_owner: "confirmed" } },

    { id: "T52", pack: "design", text: "Brand identity for a fitness studio. Logo, business cards and social media kit. Two rounds of changes. Budget around 60,000. No deadline decided yet.",
      expect: { deliverable: "confirmed", revisions: "confirmed", budget: "confirmed", delivery_date: "unclear" } },

    { id: "T53", pack: "design", text: "Need a poster for our college fest. A3 size, print ready. We have the photos. Need it in 5 days.",
      expect: { deliverable: "confirmed", formats: "confirmed", content_owner: "confirmed", delivery_date: "confirmed" } },

    { id: "T54", pack: "design", text: "Social media kit for our salon. 12 posts, Instagram sizes. Mood board attached. We will send the logo and photos. One round of changes.",
      expect: { deliverable: "confirmed", formats: "confirmed", visual_direction: "confirmed", content_owner: "confirmed", revisions: "confirmed" } },

    { id: "T55", pack: "design", text: "Need a brochure for our real estate project. 8 pages, print and PDF. Our brand guide must be followed. Budget 30,000.",
      expect: { deliverable: "confirmed", formats: "confirmed", budget: "confirmed" } },

    /* --- content pack: 6 more --------------------------------------- */
    { id: "T56", pack: "content", text: "Need 10 blog posts, 800 words each, about home gardening. Conversational tone. We will send the topic notes and photos. Budget 20,000.",
      expect: { deliverable: "confirmed", word_count: "confirmed", channels: "confirmed", visual_direction: "confirmed", content_owner: "confirmed", budget: "confirmed" } },

    { id: "T57", pack: "content", text: "LinkedIn posts for our CEO. 12 posts, formal tone. We will share the brief. Need the first draft by 25 March.",
      expect: { deliverable: "confirmed", word_count: "confirmed", channels: "confirmed", visual_direction: "confirmed", content_owner: "confirmed", delivery_date: "confirmed" } },

    { id: "T58", pack: "content", text: "Website copy for our new SaaS product. 5 pages of copy, witty tone. Our team will write the first draft, you polish it. Two rounds of edits.",
      expect: { deliverable: "confirmed", channels: "confirmed", visual_direction: "confirmed", revisions: "confirmed" } },

    { id: "T59", pack: "content", text: "Need a monthly newsletter, 4 issues, for our customers. Friendly tone. We will send the topic notes for each issue.",
      expect: { deliverable: "confirmed", channels: "confirmed", visual_direction: "confirmed", content_owner: "confirmed" } },

    { id: "T60", pack: "content", text: "Case study for our biggest client. 1500 words. Needs a legal review before publishing. Budget 12,000.",
      expect: { deliverable: "confirmed", word_count: "confirmed", definition_of_done: "confirmed", budget: "confirmed" } },

    { id: "T61", pack: "content", text: "Need 6 social media posts a week for Instagram, short and casual. We will send the topic notes. No budget decided yet.",
      expect: { deliverable: "confirmed", channels: "confirmed", visual_direction: "confirmed", content_owner: "confirmed", budget: "unclear" } },

    /* --- video pack: 6 more ----------------------------------------- */
    { id: "T62", pack: "video", text: "Need a 30 second reel for our gym. We have the footage. Need 9:16 version with subtitles. One round of edits. Budget 18,000.",
      expect: { deliverable: "confirmed", length: "confirmed", content_owner: "confirmed", formats: "confirmed", revisions: "confirmed", budget: "confirmed" } },

    { id: "T63", pack: "video", text: "Explainer video, 2 minutes, for our app. Script is ready. We will send the footage. Need it by 10 May.",
      expect: { deliverable: "confirmed", length: "confirmed", script: "confirmed", content_owner: "confirmed", delivery_date: "confirmed" } },

    { id: "T64", pack: "video", text: "Product video for our new headphones. 45 seconds. Voiceover in Hindi and English. Two rounds of changes. Budget 50,000.",
      expect: { deliverable: "confirmed", length: "confirmed", script: "confirmed", revisions: "confirmed", budget: "confirmed" } },

    { id: "T65", pack: "video", text: "Testimonial video from 3 customers. 60 seconds each. We will arrange the shoot. Final cut plus raw files. Need it before our launch on 5 June.",
      expect: { deliverable: "confirmed", length: "confirmed", definition_of_done: "confirmed", delivery_date: "confirmed", budget: "missing" } },

    { id: "T66", pack: "video", text: "Corporate video for our annual day. 3 minutes, 16:9 and square versions. Storyboard we will share. Budget around 1 lakh.",
      expect: { deliverable: "confirmed", length: "confirmed", script: "confirmed", formats: "confirmed", budget: "confirmed" } },

    { id: "T67", pack: "video", text: "Need a short film, 5 minutes, for a festival. Script and shot list ready. We have the raw footage. Two rounds of edits.",
      expect: { deliverable: "confirmed", length: "confirmed", script: "confirmed", content_owner: "confirmed", revisions: "confirmed" } },

    /* --- deadline resolver: wording in, date out --------------------- */
    { id: "T68", pack: "web", text: "Need a 5 page site before Diwali.",
      expect: { deliverable: "confirmed", page_count: "confirmed", delivery_date: "confirmed" } },
    { id: "T69", pack: "web", text: "Simple site by 20 January, budget 40000.",
      expect: { delivery_date: "confirmed", budget: "confirmed" } },
    { id: "T70", pack: "web", text: "We need it live end of the month.",
      expect: { delivery_date: "confirmed" } },
    { id: "T71", pack: "web", text: "Please deliver next Friday.",
      expect: { delivery_date: "confirmed" } },
    { id: "T72", pack: "web", text: "Need it ASAP, budget flexible.",
      expect: { delivery_date: "unclear" } },
    { id: "T73", pack: "web", text: "Launch in 3 weeks, 4 pages.",
      expect: { delivery_date: "confirmed", page_count: "confirmed" } },

    /* --- model proposer: readings the rules miss, quotes the
       verifier still checks ---------------------------------------- */
    { id: "T74", pack: "web", text: "Need a website. Go live before the Diwali rush. Budget is eighty thousand.",
      expect: { delivery_date: "confirmed", budget: "confirmed" },
      value: { budget: "80000" } },
    { id: "T75", pack: "web", text: "Redesign our site, same as our old site but newer. Twelve pages, we need people to be able to pay online.",
      expect: { page_count: "confirmed", features: "confirmed" },
      value: { page_count: "12 pages", features: "payment" } },
    { id: "T76", pack: "web", text: "Need a website. We will send over all the photos and text. Launch by the time our Diwali sale starts.",
      expect: { content_owner: "confirmed", delivery_date: "confirmed" } },
    { id: "T77", pack: "content", text: "Need blog posts, about twelve hundred words each. Friendly tone.",
      expect: { word_count: "confirmed" },
      value: { word_count: "1200 words" } },
    { id: "T78", pack: "video", text: "Need a sixty second promo video for Instagram. We have the footage.",
      expect: { length: "confirmed" },
      value: { length: "60 seconds" } },
    { id: "T79", pack: "web", text: "Need a website. Budget is one lakh fifty thousand. Two rounds of changes.",
      expect: { budget: "confirmed", revisions: "confirmed" },
      value: { budget: "150000" } },
    { id: "T80", pack: "web", text: "Need a website with eleven pages. People should be able to book a table online.",
      expect: { page_count: "confirmed", features: "confirmed" },
      value: { page_count: "11 pages", features: "booking" } },
    { id: "T81", pack: "web", text: "Need a website. We need it live in five weeks, and the budget is around ninety thousand.",
      expect: { delivery_date: "confirmed", budget: "confirmed" },
      value: { budget: "90000" } },
    { id: "T82", pack: "web", text: "Our budget is eighty thousand followers on Instagram, so we can promote it. Need a website.",
      expect: { budget: "missing" } },

    /* --- social pack: 6 more ---------------------------------------- */
    { id: "T83", pack: "social", text: "Need 12 reels for our cafe, fun tone, for Instagram. We will send the photos. Budget 30,000. Need the first batch in 2 weeks.",
      expect: { deliverable: "confirmed", post_count: "confirmed", channels: "confirmed", visual_direction: "confirmed", content_owner: "confirmed", budget: "confirmed", delivery_date: "confirmed" },
      value: { post_count: "12 reels", budget: "30,000" } },

    { id: "T84", pack: "social", text: "Need a social media campaign for our gym, 20 posts for Instagram and LinkedIn. Two rounds of edits. Schedule them in advance.",
      expect: { deliverable: "confirmed", post_count: "confirmed", channels: "confirmed", revisions: "confirmed", scheduling: "confirmed" } },

    { id: "T85", pack: "social", text: "Need 8 LinkedIn posts, professional tone. I will approve each post before it goes live. Budget 15,000.",
      expect: { deliverable: "confirmed", post_count: "confirmed", channels: "confirmed", visual_direction: "confirmed", definition_of_done: "confirmed", budget: "confirmed" },
      value: { post_count: "8 LinkedIn posts" } },

    { id: "T86", pack: "social", text: "Need 30 stories for our salon. We have the photos. No deadline decided yet.",
      expect: { post_count: "confirmed", content_owner: "confirmed", delivery_date: "unclear" } },

    { id: "T87", pack: "social", text: "Need a content calendar for next month, 16 posts. Friendly tone, schedule them with Buffer. Budget 25,000.",
      expect: { deliverable: "confirmed", post_count: "confirmed", visual_direction: "confirmed", scheduling: "confirmed", budget: "confirmed", delivery_date: "confirmed" } },

    { id: "T88", pack: "social", text: "Need reels for our bakery. We will send the videos. One round of changes.",
      expect: { deliverable: "confirmed", content_owner: "confirmed", revisions: "confirmed" } }
  ];

  function statusOf(result, id) {
    var f = result.fields.filter(function (x) { return x.id === id; })[0];
    return f ? f.status : "absent";
  }

  function run(engine, rate) {
    var checks = 0, passed = 0;
    var confirmed = 0, verified = 0, unsupported = 0;
    var modelProposed = 0, modelVerified = 0, modelRejected = 0;
    var vagueWanted = 0, vagueFound = 0;
    var rows = [];

    FIXTURES.forEach(function (fx) {
      var r = engine.analyse(fx.text, fx.pack, rate || 1200);
      var failures = [];

      Object.keys(fx.expect || {}).forEach(function (field) {
        checks++;
        var got = statusOf(r, field);
        if (got === fx.expect[field]) passed++;
        else failures.push(field + ": wanted " + fx.expect[field] + ", got " + got);
      });

      Object.keys(fx.value || {}).forEach(function (field) {
        checks++;
        var f = r.fields.filter(function (x) { return x.id === field; })[0];
        var got = f ? f.value : null;
        if (got === fx.value[field]) passed++;
        else failures.push(field + " value: wanted " + fx.value[field] + ", got " + got);
      });

      modelProposed += r.ledger.modelProposed || 0;
      modelVerified += r.ledger.modelVerified || 0;
      modelRejected += (r.ledger.modelRejected || []).length;

      r.fields.forEach(function (f) {
        if (f.status !== "confirmed") return;
        confirmed++;
        if (f.quote && f.verified) verified++;
        else unsupported++;
      });

      (fx.vague || []).forEach(function (w) {
        vagueWanted++;
        if (r.vague.some(function (v) { return v.w === w; })) vagueFound++;
      });

      rows.push({
        id: fx.id, pack: fx.pack, ok: failures.length === 0,
        failures: failures, words: fx.text.trim() ? fx.text.trim().split(/\s+/).length : 0,
        confirmed: r.fields.filter(function (f) { return f.status === "confirmed"; }).length,
        open: r.risk.openCount
      });
    });

    return {
      rows: rows,
      total: rows.length,
      casesPassed: rows.filter(function (r) { return r.ok; }).length,
      assertions: checks,
      assertionsPassed: passed,
      accuracy: checks ? Math.round((passed / checks) * 1000) / 10 : 0,
      spanValidity: confirmed ? Math.round((verified / confirmed) * 1000) / 10 : 100,
      falseConfirmed: unsupported,
      modelProposed: modelProposed,
      modelVerified: modelVerified,
      modelRejected: modelRejected,
      vagueRecall: vagueWanted ? Math.round((vagueFound / vagueWanted) * 1000) / 10 : 100,
      ranAt: new Date().toISOString()
    };
  }

  return { run: run, FIXTURES: FIXTURES };
});
