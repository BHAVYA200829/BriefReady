import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "../context/LangContext.jsx";
import { FAQ_CATS, FAQ_ITEMS } from "../lib/faqData.js";

/* The FAQ as a chat: your question on the right, BriefReady's answer
   on the left. Pick a group, tap a question, or type your own in any
   of the five languages. The ask box matches whole phrases first,
   then key words, then synonyms, then near-miss spellings, so it
   never sits dead. */
const CANON = {
  cost: "price", pricing: "price", money: "price", charge: "price", pay: "price", fees: "price",
  login: "signin", log: "signin", signin: "signin", signup: "signin", account: "signin", register: "signin",
  phone: "mobile", tablet: "mobile", android: "mobile", iphone: "mobile",
  response: "reply", loop: "reply", replies: "reply", replied: "reply",
  update: "change", fix: "change", editing: "change",
  hinglish: "hindi",
  briefs: "brief", packs: "pack", links: "link", questions: "question",
  languages: "language", modes: "mode", themes: "mode", dark: "mode", light: "mode",
  download: "pdf", print: "pdf",
  dollars: "dollar", usd: "dollar", rupees: "rupee", inr: "rupee"
};

function canon(w) { return CANON[w] || w; }

const STOP = new Set(["is", "the", "a", "an", "do", "does", "i", "it", "in", "on", "to", "of", "and", "or", "my", "me", "you", "your", "for", "with", "are", "am", "how", "what", "why", "when", "can", "could", "should", "much", "many", "there", "this", "that"]);

function words(s) {
  return String(s || "").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));
}

/* one edit away, for near-miss spellings like "claritty" or "prce" */
function near(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

function buildIndex(dict, enDict) {
  const pick = (key) => dict[key] || enDict[key] || "";
  return FAQ_ITEMS.map((item) => {
    const keys = new Set();
    [pick("faq.q." + item.id + ".keys"), enDict["faq.q." + item.id + ".keys"] || ""]
      .join(" ").split(/\s+/).filter(Boolean).forEach((w) => keys.add(canon(w.toLowerCase())));
    const phrases = [pick("faq.q." + item.id + ".phrases"), enDict["faq.q." + item.id + ".phrases"] || ""]
      .join("|").split("|").map((p) => p.trim().toLowerCase()).filter(Boolean);
    const body = new Set(words(pick("faq.q." + item.id + ".q") + " " + pick("faq.q." + item.id + ".a")).map(canon));
    return { id: item.id, keys, phrases, body };
  });
}

function findAnswer(input, index) {
  const text = String(input || "").toLowerCase();
  const ws = words(input).map(canon);
  if (!ws.length && !text.trim()) return null;
  let best = null, bestScore = 0;
  index.forEach((entry) => {
    let score = 0;
    entry.phrases.forEach((ph) => { if (ph && text.includes(ph)) score += 6; });
    ws.forEach((w) => {
      if (entry.keys.has(w)) score += 3;
      else if (entry.body.has(w)) score += 1;
      else if (w.length >= 4) {
        for (const k of entry.keys) {
          if (k.startsWith(w) || w.startsWith(k)) { score += 2; return; }
          if (w.length >= 5 && near(w, k)) { score += 2; return; }
        }
        for (const hw of entry.body) {
          if (hw.startsWith(w) || w.startsWith(hw)) { score += 1; return; }
        }
      }
    });
    if (score > bestScore) { bestScore = score; best = entry.id; }
  });
  return bestScore > 0 ? best : null;
}

export default function Faq() {
  const { t, dict, enDict, lang } = useLang();
  const [cat, setCat] = useState("all");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const endRef = useRef(null);
  const index = useMemo(() => buildIndex(dict, enDict), [dict, enDict, lang]);

  useEffect(() => {
    if (endRef.current) endRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages]);

  const shown = cat === "all" ? FAQ_ITEMS : FAQ_ITEMS.filter((i) => i.cat === cat);

  function askById(id) {
    const item = FAQ_ITEMS.find((i) => i.id === id);
    setMessages((prev) => prev.concat([
      { from: "user", text: t("faq.q." + id + ".q") },
      { from: "bot", text: t("faq.q." + id + ".a"), related: item ? item.related : [] }
    ]));
    setInput("");
  }

  function ask(q) {
    const question = String(q || "").trim();
    if (!question) return;
    const hitId = findAnswer(question, index);
    if (hitId) {
      const item = FAQ_ITEMS.find((i) => i.id === hitId);
      setMessages((prev) => prev.concat([
        { from: "user", text: question },
        { from: "bot", text: t("faq.q." + hitId + ".a"), related: item ? item.related : [] }
      ]));
    } else {
      setMessages((prev) => prev.concat([
        { from: "user", text: question },
        { from: "bot", text: t("faq.noAnswer"), related: ["what", "free", "languages"] }
      ]));
    }
    setInput("");
  }

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>{t("faq.title")}</h1>
          <p>{t("faq.intro")}</p>
        </div>
      </section>

      <section className="wrap faq-chat" aria-label={t("faq.aria")}>
        <div className="faq-cats" role="group" aria-label={t("faq.groups")}>
          <button type="button" className={"faq-cat" + (cat === "all" ? " on" : "")} onClick={() => setCat("all")}>{t("faq.cat.all")}</button>
          {FAQ_CATS.map((c) => (
            <button key={c} type="button" className={"faq-cat" + (cat === c ? " on" : "")} onClick={() => setCat(c)}>{t("faq.cat." + c)}</button>
          ))}
        </div>

        <div className="faq-chips" role="group" aria-label={t("faq.common")}>
          {shown.map((item) => (
            <button key={item.id} type="button" className="faq-chip" onClick={() => askById(item.id)}>{t("faq.q." + item.id + ".q")}</button>
          ))}
        </div>

        <div className="faq-thread" role="log" aria-live="polite" aria-label={t("faq.answers")}>
          <div className="msg bot"><p>{t("faq.greeting")}</p></div>
          {messages.map((m, i) => (
            <React.Fragment key={i}>
              <div className={"msg " + m.from}><p>{m.text}</p></div>
              {m.from === "bot" && m.related && m.related.length > 0 && (
                <div className="faq-related">
                  <span>{t("faq.alsoAsk")}</span>
                  {m.related.map((rid) => (
                    <button key={rid} type="button" className="faq-chip sm" onClick={() => askById(rid)}>{t("faq.q." + rid + ".q")}</button>
                  ))}
                </div>
              )}
            </React.Fragment>
          ))}
          <div ref={endRef} />
        </div>

        <form className="faq-ask" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
          <label className="sr-only" htmlFor="faq-input">{t("faq.placeholder")}</label>
          <input
            id="faq-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("faq.placeholder")}
            autoComplete="off"
          />
          <button className="primary" type="submit">{t("faq.send")}</button>
          <button type="button" onClick={() => { setMessages([]); setInput(""); }}>{t("faq.startOver")}</button>
        </form>
      </section>
    </>
  );
}
