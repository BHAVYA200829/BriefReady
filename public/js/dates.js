/* Deadline resolver
 * Turns the way clients write dates into an actual date or a narrow range.
 * No network, no model. The festival table is ours, and it says so on screen.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.BriefDates = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var MONTHS = ["january", "february", "march", "april", "may", "june",
    "july", "august", "september", "october", "november", "december"];
  var DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

  /* Lunar festivals move every year. These are our best entries and the
     interface labels them as estimates, because they are. */
  var FESTIVALS = {
    diwali: { 2026: [10, 8], 2027: [9, 29] },
    holi: { 2026: [2, 4], 2027: [2, 22] },
    dussehra: { 2026: [9, 20], 2027: [9, 10] },
    navratri: { 2026: [9, 11], 2027: [8, 27] },
    "ganesh chaturthi": { 2026: [8, 14], 2027: [8, 4] },
    "raksha bandhan": { 2026: [7, 28], 2027: [7, 17] },
    janmashtami: { 2026: [8, 4], 2027: [7, 25] },
    onam: { 2026: [7, 26], 2027: [7, 16] },
    pongal: { 2026: [0, 14], 2027: [0, 14] },
    baisakhi: { 2026: [3, 13], 2027: [3, 14] },
    "karwa chauth": { 2026: [9, 29], 2027: [9, 18] },
    "bhai dooj": { 2026: [10, 10], 2027: [9, 30] },
    eid: { 2026: [2, 20], 2027: [2, 9] },
    christmas: { 2026: [11, 25], 2027: [11, 25] },
    "new year": { 2026: [11, 31], 2027: [11, 31] }
  };

  function iso(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }

  function readable(d) {
    return d.getDate() + " " + MONTHS[d.getMonth()].replace(/^./, function (c) { return c.toUpperCase(); }) + " " + d.getFullYear();
  }

  function daysBetween(a, b) {
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }

  function at(y, m, d) { return new Date(y, m, d, 12, 0, 0, 0); }

  function festival(name, now) {
    var key = name.toLowerCase().trim();
    var entry = FESTIVALS[key];
    if (!entry) return null;
    var y = now.getFullYear();
    var md = entry[y] || entry[y + 1] || entry[y - 1];
    if (!md) return null;
    var d = at(y, md[0], md[1]);
    if (d < now) {
      var next = entry[y + 1];
      if (next) d = at(y + 1, next[0], next[1]);
    }
    return d;
  }

  function endOfMonth(now, offset) {
    var d = new Date(now.getFullYear(), now.getMonth() + (offset || 0) + 1, 0, 12);
    return d;
  }

  function endOfQuarter(now, offset) {
    var q = Math.floor(now.getMonth() / 3) + (offset || 0);
    var year = now.getFullYear() + Math.floor(q / 4);
    var endMonth = ((q % 4) + 1) * 3;
    return new Date(year, endMonth, 0, 12);
  }

  function nextWeekday(now, name) {
    var target = DAYS.indexOf(name.toLowerCase());
    if (target < 0) return null;
    var d = new Date(now.getTime());
    var diff = (target - d.getDay() + 7) % 7;
    if (diff === 0) diff = 7;
    d.setDate(d.getDate() + diff);
    return d;
  }

  /* The one function the rest of the product calls. */
  function resolve(quote, nowInput) {
    var now = nowInput ? new Date(nowInput) : new Date();
    if (isNaN(now.getTime())) now = new Date();
    var q = String(quote || "").toLowerCase();
    if (!q.trim()) return null;

    var m, d, out;

    /* 15 January, 15 Jan, January 15 */
    m = q.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?([a-z]{3,9})\b/);
    if (m) {
      var mi = MONTHS.findIndex(function (x) { return x.indexOf(m[2].slice(0, 3)) === 0; });
      if (mi >= 0) {
        d = at(now.getFullYear(), mi, parseInt(m[1], 10));
        if (d < now) d = at(now.getFullYear() + 1, mi, parseInt(m[1], 10));
        return single(d, "an explicit date", false);
      }
    }
    m = q.match(/\b([a-z]{3,9})\s+(\d{1,2})(?:st|nd|rd|th)?\b/);
    if (m) {
      var mi2 = MONTHS.findIndex(function (x) { return x.indexOf(m[1].slice(0, 3)) === 0; });
      if (mi2 >= 0) {
        d = at(now.getFullYear(), mi2, parseInt(m[2], 10));
        if (d < now) d = at(now.getFullYear() + 1, mi2, parseInt(m[2], 10));
        return single(d, "an explicit date", false);
      }
    }

    /* 15/01 or 15/01/2027 */
    m = q.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
    if (m && !/^24\/7$/.test(m[0])) {
      var dd = parseInt(m[1], 10), mm = parseInt(m[2], 10) - 1;
      var yy = m[3] ? (m[3].length === 2 ? 2000 + parseInt(m[3], 10) : parseInt(m[3], 10)) : now.getFullYear();
      d = at(yy, mm, dd);
      if (!m[3] && d < now) d = at(yy + 1, mm, dd);
      return single(d, "an explicit date", false);
    }

    /* before Diwali, by Diwali, Diwali se pehle */
    var fest = null, festName = null;
    Object.keys(FESTIVALS).forEach(function (name) {
      if (!fest && q.indexOf(name) !== -1) { festName = name; }
    });
    if (festName) {
      fest = festival(festName, now);
      if (fest) {
        var label = festName.replace(/\b\w/g, function (c) { return c.toUpperCase(); });
        return {
          kind: "festival",
          label: "before " + label,
          from: iso(new Date(fest.getTime() - 7 * 86400000)),
          to: iso(fest),
          fromText: readable(new Date(fest.getTime() - 7 * 86400000)),
          toText: readable(fest),
          days: daysBetween(now, fest),
          note: "Festival dates move each year. This is our estimate, so confirm it with the client."
        };
      }
    }

    /* end of month / quarter / year */
    if (/end of (?:the )?month|month end|month-end/.test(q)) {
      d = endOfMonth(now, 0);
      return single(d, "the end of this month", true);
    }
    if (/end of (?:the )?quarter|quarter end/.test(q)) {
      d = endOfQuarter(now, 0);
      return single(d, "the end of this quarter", true);
    }
    if (/end of (?:the )?year|year end/.test(q)) {
      d = at(now.getFullYear(), 11, 31);
      return single(d, "the end of this year", true);
    }
    if (/\bfinancial year|fy end|f\.y\./.test(q)) {
      var fy = now.getMonth() > 2 ? now.getFullYear() + 1 : now.getFullYear();
      d = at(fy, 2, 31);
      return single(d, "the end of the financial year", true);
    }

    /* next friday */
    m = q.match(/\b(?:by|before|on|next|coming)?\s*(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/);
    if (m) {
      d = nextWeekday(now, m[1]);
      if (d) return single(d, "the next " + m[1].replace(/^./, function (c) { return c.toUpperCase(); }), true);
    }

    /* in 3 weeks, within 10 days */
    m = q.match(/\b(?:in|within|after)\s+(\d{1,2}|a|one|two|three|four|five|six)\s+(days?|weeks?|months?)\b/);
    if (m) {
      var n = m[1];
      var num = { a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 }[n] || parseInt(n, 10);
      var unit = m[2].charAt(0);
      var days = unit === "d" ? num : unit === "w" ? num * 7 : num * 30;
      d = new Date(now.getTime() + days * 86400000);
      var spread = unit === "m" ? 7 : 2;
      return {
        kind: "relative",
        label: "in about " + days + " days",
        from: iso(new Date(d.getTime() - spread * 86400000)),
        to: iso(new Date(d.getTime() + spread * 86400000)),
        fromText: readable(new Date(d.getTime() - spread * 86400000)),
        toText: readable(new Date(d.getTime() + spread * 86400000)),
        days: days,
        note: "Relative wording, so the range is ours. The client's own date will be tighter."
      };
    }

    /* 3-4 weeks */
    m = q.match(/\b(\d{1,2})\s*(?:-|to)\s*(\d{1,2})\s*(days?|weeks?|months?)\b/);
    if (m) {
      var a = parseInt(m[1], 10), b = parseInt(m[2], 10);
      var u = m[3].charAt(0);
      var mul = u === "d" ? 1 : u === "w" ? 7 : 30;
      return {
        kind: "range",
        label: a + " to " + b + " " + m[3],
        from: iso(new Date(now.getTime() + a * mul * 86400000)),
        to: iso(new Date(now.getTime() + b * mul * 86400000)),
        fromText: readable(new Date(now.getTime() + a * mul * 86400000)),
        toText: readable(new Date(now.getTime() + b * mul * 86400000)),
        days: b * mul,
        note: "A range the client gave. Anything wider than a week is worth narrowing."
      };
    }

    if (/\basap\b|\burgent\b|\bimmediately\b/.test(q)) {
      return {
        kind: "urgency",
        label: "as soon as possible",
        from: iso(new Date(now.getTime() + 7 * 86400000)),
        to: iso(new Date(now.getTime() + 21 * 86400000)),
        fromText: readable(new Date(now.getTime() + 7 * 86400000)),
        toText: readable(new Date(now.getTime() + 21 * 86400000)),
        days: 21,
        note: "Urgency is not a date. This range is our reading, not the client's."
      };
    }

    return null;
  }

  function single(d, label, estimated) {
    var now = new Date();
    return {
      kind: "date",
      label: label,
      from: iso(d),
      to: iso(d),
      fromText: readable(d),
      toText: readable(d),
      days: daysBetween(now, d),
      estimated: !!estimated,
      note: estimated ? "Read from a relative phrase. Confirm the exact day with the client." : ""
    };
  }

  function soonest(nowInput) {
    var now = nowInput ? new Date(nowInput) : new Date();
    var list = [];
    Object.keys(FESTIVALS).forEach(function (name) {
      var d = festival(name, now);
      if (d) list.push({ name: name, date: d, iso: iso(d), days: daysBetween(now, d) });
    });
    list.sort(function (a, b) { return a.days - b.days; });
    return list.slice(0, 8);
  }

  return {
    resolve: resolve,
    festival: festival,
    soonest: soonest,
    readable: readable,
    FESTIVALS: FESTIVALS,
    VERSION: "1.0.0"
  };
});
