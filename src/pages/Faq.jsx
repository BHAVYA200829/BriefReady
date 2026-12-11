import React, { useEffect, useRef, useState } from "react";

/* The FAQ as a chat: your question on the right, BriefReady's answer
   on the left. Tap a question below, or type your own. The ask box
   matches your words against the answers, so it never sits dead. */
const ITEMS = [
  {
    q: "What is BriefReady?",
    a: "BriefReady reads a vague client request and splits it into what is confirmed, what is unclear and what is missing, so you can quote with confidence instead of guessing.",
    keys: ["what", "briefready", "tool", "does", "about"]
  },
  {
    q: "How does a review work?",
    a: "Paste the request, pick the pack that matches the work, and press Review. Every confirmed line keeps the phrase it came from, and nothing is filled in for you.",
    keys: ["how", "review", "work", "use", "start"]
  },
  {
    q: "What does the clarity score mean?",
    a: "A score from 0 to 100, weighted by what each open decision costs. A confirmed field counts fully, an unclear one counts partly, and a missing one counts nothing. Print and copy work at any score.",
    keys: ["clarity", "score", "mean", "number", "points"]
  },
  {
    q: "Is BriefReady free?",
    a: "Review, questions, checklist and copy are free forever, with no login and no limit. Sign in only to save your briefs, drafts and templates.",
    keys: ["free", "price", "pricing", "cost", "pay", "money", "charge"]
  },
  {
    q: "Is my request stored?",
    a: "No. A review runs in your browser and nothing is saved unless you sign in and press Save. A share link carries the brief inside the link itself.",
    keys: ["stored", "save", "data", "privacy", "private", "keep"]
  },
  {
    q: "What are packs?",
    a: "Five packs, one for each kind of work: Web or app, Design or brand, Content or SEO, Video, and Social media. Each pack checks the fields that kind of work needs.",
    keys: ["packs", "pack", "kinds", "types", "categories"]
  },
  {
    q: "What is the second pass?",
    a: "A local, offline second pass that catches word numbers and paraphrases the rules miss, like eighty thousand written as words. Every proposal is checked against your text before it can confirm a field, and no hosted model is used unless you configure one.",
    keys: ["second", "pass", "model", "proposer", "ai", "offline"]
  },
  {
    q: "What does confidence mean?",
    a: "High means a number or date stated in the request, medium means plain words, and low means the second pass inferred it, so check that line before you send.",
    keys: ["confidence", "high", "medium", "low", "trust", "sure"]
  },
  {
    q: "How do share links work?",
    a: "Copy a share link puts the whole brief inside the link, and it never expires. Share for comments creates a server link instead, and you can set it to expire after 7 or 30 days.",
    keys: ["share", "link", "links", "expire", "comment", "comments"]
  },
  {
    q: "Can I save a brief as a template?",
    a: "Yes. On Your briefs, press Save as template on any brief. It keeps the pack, your rate, your tone and the open questions, and it shows up under My templates on the dashboard.",
    keys: ["template", "templates", "save", "reuse"]
  },
  {
    q: "What is the rate calculator?",
    a: "Hours times your hourly rate, with an optional 10 percent revision buffer. It works in rupees or dollars, and dollars use $1 = \u20B992, approximate.",
    keys: ["rate", "calculator", "quote", "calculate", "hours", "hourly"]
  },
  {
    q: "Do I need to sign in?",
    a: "No. Reviewing is free for everyone with no login. Sign in only to save briefs, drafts and templates, and to see your dashboard.",
    keys: ["sign", "login", "account", "register"],
    phrases: ["do i need to sign in", "do i need to log in"]
  },
  {
    q: "What do I do when the client replies?",
    a: "Paste the reply into the Reply loop tab. Every question the reply settles moves up with the reply quoted next to it, and anything still open stays on the list. Every round is kept as a version, so you can see what changed and what is still waiting.",
    keys: ["reply", "client", "response", "round", "loop", "version", "replies"],
    phrases: ["client replies", "client replied", "when the client replies", "what happens when the client replies"]
  },
  {
    q: "Can I use BriefReady on my phone?",
    a: "Yes. BriefReady runs in the browser on your phone and on your computer, and the same account keeps your briefs together on both. The review, the checklist and the rate calculator all work at phone width.",
    keys: ["phone", "mobile", "tablet", "device", "android", "iphone"],
    phrases: ["on my phone", "use it on my phone", "on mobile"]
  },
  {
    q: "Can I change the brief after the review?",
    a: "Yes. Open the Draft brief tab and edit any line in plain words, then copy the finished brief. The confirmed lines stay quoted to the request, so an edit never invents a fact.",
    keys: ["edit", "change", "update", "fix", "draft", "after"],
    phrases: ["change the brief", "edit the brief", "after the review"]
  },
  {
    q: "Does BriefReady read Hindi or Hinglish?",
    a: "Yes. Paste the request as the client wrote it, in English, Hindi or Hinglish. The confirmed lines quote the client's own words, and the brief comes out in English.",
    keys: ["hindi", "hinglish", "language", "english"],
    phrases: ["hindi", "hinglish", "in hindi"]
  }
];

/* FAQ AI v3: the ask box matches whole phrases first, then key words,
   then plain words. Words that mean the same thing count as one word,
   so "cost" also finds the price answer and "log in" finds sign in. */
const CANON = {
  cost: "price", pricing: "price", money: "price", charge: "price", pay: "price",
  login: "signin", log: "signin", signin: "signin", signup: "signin", account: "signin",
  phone: "mobile", mobile: "mobile", tablet: "mobile",
  reply: "reply", response: "reply", loop: "reply", replies: "reply",
  edit: "change", update: "change", fix: "change",
  hindi: "hindi", hinglish: "hindi",
  templates: "template", briefs: "brief", packs: "pack"
};

function canon(w) { return CANON[w] || w; }

const STOP = new Set(["is", "the", "a", "an", "do", "does", "i", "it", "in", "on", "to", "of", "and", "or", "my", "me", "you", "your", "for", "with", "are", "am", "how", "what", "why", "when", "can", "could", "should", "much", "many"]);

function words(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));
}

function findAnswer(input) {
  const text = String(input || "").toLowerCase();
  const ws = words(input).map(canon);
  if (!ws.length && !text.trim()) return null;
  let best = null, bestScore = 0;
  ITEMS.forEach((item) => {
    let score = 0;
    (item.phrases || []).forEach((ph) => { if (text.includes(ph)) score += 5; });
    const keySet = new Set(item.keys.map(canon));
    const wordSet = new Set(words(item.q).concat(words(item.a)).map(canon));
    ws.forEach((w) => {
      if (keySet.has(w)) score += 2;
      else if (wordSet.has(w)) score += 1;
      else if (w.length >= 4) {
        for (const hw of wordSet) {
          if (hw.startsWith(w) || w.startsWith(hw)) { score += 1; break; }
        }
      }
    });
    if (score > bestScore) { bestScore = score; best = item; }
  });
  return bestScore > 0 ? best : null;
}

const GREETING = { from: "bot", text: "Hi, ask me anything about BriefReady, or tap a question below." };

export default function Faq() {
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    if (endRef.current) endRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages]);

  function ask(q) {
    const question = String(q || "").trim();
    if (!question) return;
    const hit = findAnswer(question);
    const reply = hit
      ? hit.a
      : "I do not have an answer for that one yet. Try one of the questions below, or ask about pricing, packs, privacy, or the rate calculator.";
    setMessages((prev) => prev.concat([{ from: "user", text: question }, { from: "bot", text: reply }]));
    setInput("");
  }

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Ask us anything</h1>
          <p>Questions and answers, as a chat. Tap a question, or type your own below.</p>
        </div>
      </section>

      <section className="wrap faq-chat" aria-label="Frequently asked questions">
        <div className="faq-chips" role="group" aria-label="Common questions">
          {ITEMS.map((item) => (
            <button key={item.q} type="button" className="faq-chip" onClick={() => ask(item.q)}>{item.q}</button>
          ))}
        </div>

        <div className="faq-thread" role="log" aria-live="polite" aria-label="Answers">
          {messages.map((m, i) => (
            <div key={i} className={"msg " + m.from}>
              <p>{m.text}</p>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <form
          className="faq-ask"
          onSubmit={(e) => { e.preventDefault(); ask(input); }}
        >
          <label className="sr-only" htmlFor="faq-input">Type your question</label>
          <input
            id="faq-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your question"
            autoComplete="off"
          />
          <button className="primary" type="submit">Send</button>
          <button type="button" onClick={() => { setMessages([GREETING]); setInput(""); }}>Start over</button>
        </form>
      </section>
    </>
  );
}
