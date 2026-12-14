import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import RiskStrip from "../components/RiskStrip.jsx";
import RiskMeter from "../components/RiskMeter.jsx";
import ClarityRing from "../components/ClarityRing.jsx";
import Ledger from "../components/Ledger.jsx";
import SourcePane from "../components/SourcePane.jsx";
import Board from "../components/Board.jsx";
import BriefEditor, { briefText } from "../components/BriefEditor.jsx";
import Checklist, { checklistItems } from "../components/Checklist.jsx";
import Questions, { messageFor } from "../components/Questions.jsx";
import PrintRecord from "../components/PrintRecord.jsx";
import TestSuite from "../components/TestSuite.jsx";
import ReplyLoop from "../components/ReplyLoop.jsx";
import Progress from "../components/Progress.jsx";
import { moneyIn, USD_RATE } from "../lib/format.js";
import { clientSummary, clientSummaryText } from "../lib/clientSummary.js";
import { extractText, ACCEPT } from "../lib/ingest.js";
import { pulse } from "../lib/text.js";
import { getSettings, saveDraft, deleteDraft, newDraftId } from "../lib/member.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useLang } from "../context/LangContext.jsx";
import { IconCheck, IconDoc, IconGauge, IconHelp, IconLayers, IconList, IconMega, IconPencil, IconX } from "../components/icons.jsx";

const EXAMPLES = {
  web: "Hi, need a website for my business. Should look modern and professional. We need it live ASAP, maybe in 3-4 weeks? Budget is flexible. I'll send the photos and text later. Need a contact form and a gallery. Let me know the cost.",
  design: "Need a logo and brand identity for our cafe. Should look premium. We will send the menu and photos. Two rounds of changes are fine. Budget around 40,000. Need it before we open in March.",
  content: "Need 8 blog posts, about 1200 words each, for our website. Friendly tone. We will send the topic notes and a call recording for each. Please share your rate.",
  video: "Need a 60 second promo video for Instagram and YouTube. We have the footage from our shoot. Need 9:16 and 1:1 versions. Two rounds of edits. Budget 60000.",
  social: "Need 12 reels for our cafe, fun tone, for Instagram. We will send the photos. Budget 30,000. Need the first batch in 2 weeks."
};

function diffVersions(before, after) {
  if (window.BriefEngine.diff) return window.BriefEngine.diff(before, after);
  const resolved = [], still = [];
  after.fields.forEach((a) => {
    const b = before.fields.find((x) => x.id === a.id);
    if (!b) return;
    if (b.status !== "confirmed" && a.status === "confirmed") resolved.push({ id: a.id, label: a.label, value: a.value, quote: a.quote });
    else if (a.status !== "confirmed") still.push({ id: a.id, label: a.label });
  });
  return { resolved, reopened: [], changed: [], still };
}

export default function Review() {
  const { t, lang } = useLang();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, apiOk } = useAuth();

  const [text, setText] = useState("");
  const [pack, setPack] = useState("web");
  const [rate, setRate] = useState(1200);
  const [edits, setEdits] = useState({});
  const [versions, setVersions] = useState([]);
  const [trail, setTrail] = useState([]);
  const [current, setCurrent] = useState(0);
  const [fileInfo, setFileInfo] = useState(null);
  const [ingesting, setIngesting] = useState(false);
  const [ingestError, setIngestError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [savedId, setSavedId] = useState(null);
  const [savedTitle, setSavedTitle] = useState("");
  const [savedAt, setSavedAt] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [toast, setToast] = useState("");
  const [sent, setSent] = useState(false);
  const [tone, setTone] = useState("formal");
  const [currency, setCurrency] = useState("INR");
  const [shareExpiry, setShareExpiry] = useState("never");
  const [detailTab, setDetailTab] = useState("review");
  const [listening, setListening] = useState(false);
  const [voiceInterim, setVoiceInterim] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const exampleRan = useRef(false);
  const recogRef = useRef(null);
  const wantListeningRef = useRef(false);
  const lastInterimRef = useRef("");
  const autoDraftId = useRef(null);
  const [autoSavedAt, setAutoSavedAt] = useState(null);

  const resultsRef = useRef(null);
  const fileRef = useRef(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    if (trail.length) return;
    try {
      const raw = localStorage.getItem("br-trail-" + (params.get("id") || "draft"));
      if (raw) setTrail(JSON.parse(raw) || []);
    } catch (e) { /* nothing stored */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const version = versions[current] || null;
  const result = version ? version.result : null;
  const questions = useMemo(
    () => {
      if (!result) return [];
      /* Questions follow the site language. The Hindi tone still asks
         for Hindi questions on its own, so the language is passed in
         here either way. */
      const qLang = tone === "hindi" ? "hi" : lang;
      const forQuestions = { ...result, language: { code: qLang, label: qLang } };
      return window.BriefEngine.questions(forQuestions);
    },
    [result, tone, lang]
  );
  const clarity = result ? result.clarity : null;
  const summary = useMemo(
    () => (result ? clientSummary(result, currency, t) : []),
    [result, currency, t]
  );

  function say(msg) {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2200);
  }

  /* ---------------------------------------------------------------- voice */
  /* Voice typing uses the browser Web Speech API, no server and no new
     dependency. Final words are appended to the text; words still being
     recognised show live after the text until they are final. */
  function joinVoiceParts(base, extra) {
    if (!extra) return base;
    if (!base) return extra;
    return base + (base.endsWith(" ") || base.endsWith("\n") ? "" : " ") + extra;
  }

  function stopVoice() {
    wantListeningRef.current = false;
    lastInterimRef.current = "";
    setVoiceInterim("");
    const rec = recogRef.current;
    recogRef.current = null;
    if (rec) { try { rec.stop(); } catch (e) {} }
    setListening(false);
  }

  function toggleVoice() {
    if (listening) { stopVoice(); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setVoiceError(t("rev.voiceUnsupported"));
      return;
    }
    setVoiceError("");
    let rec;
    try { rec = new SR(); } catch (e) {
      setVoiceError(t("rev.voiceStartFail"));
      return;
    }
    rec.lang = "en-IN";
    rec.continuous = true;
    rec.interimResults = true;
    recogRef.current = rec;
    wantListeningRef.current = true;
    rec.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const r = event.results[i];
        if (r.isFinal) {
          const said = (r[0].transcript || "").trim();
          if (!said) continue;
          setText((prev) => {
            let base = prev;
            const li = lastInterimRef.current;
            if (li && base.endsWith(li)) base = base.slice(0, base.length - li.length).trimEnd();
            return joinVoiceParts(base.trimEnd(), said);
          });
        } else {
          interim += r[0].transcript;
        }
      }
      interim = interim.trim();
      lastInterimRef.current = interim;
      setVoiceInterim(interim);
    };
    rec.onerror = (event) => {
      const err = (event && event.error) || "";
      if (err === "not-allowed" || err === "service-not-allowed") {
        stopVoice();
        setVoiceError(t("rev.micBlocked"));
      } else if (err === "audio-capture") {
        stopVoice();
        setVoiceError(t("rev.micNone"));
      } else if (err === "no-speech" || err === "aborted") {
        /* silence, or stopped by the user: keep the current state */
      } else {
        stopVoice();
        setVoiceError(t("rev.voiceStopped"));
      }
    };
    rec.onend = () => {
      setVoiceInterim("");
      lastInterimRef.current = "";
      if (wantListeningRef.current && recogRef.current === rec) {
        try { rec.start(); } catch (e) { stopVoice(); }
      } else {
        setListening(false);
      }
    };
    try {
      rec.start();
      setListening(true);
    } catch (e) {
      stopVoice();
      setVoiceError(t("rev.voiceStartFail"));
    }
  }

  /* stop listening when the page goes away */
  useEffect(() => () => {
    wantListeningRef.current = false;
    if (recogRef.current) { try { recogRef.current.stop(); } catch (e) {} }
  }, []);

  /* a draft opened from the dashboard: apply it once */
  useEffect(() => {
    let applied = false;
    try {
      const rawD = sessionStorage.getItem("br-apply-draft");
      if (rawD) {
        const d = JSON.parse(rawD);
        if (d && typeof d === "object" && typeof d.text === "string") {
          if (window.BriefEngine.PACKS[d.pack]) setPack(d.pack);
          if (typeof d.rate === "number" && d.rate > 0) setRate(d.rate);
          if (typeof d.tone === "string") setTone(d.tone);
          setText(d.text);
          if (typeof d.id === "string") autoDraftId.current = d.id;
          applied = true;
        }
        sessionStorage.removeItem("br-apply-draft");
      }
    } catch (e) { /* a bad stored value never blocks the page */ }
    if (applied) say(t("rev.loadedDashboard"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* signed-in defaults from Settings: hourly rate and message tone, only
     when nothing is loaded yet, so a saved brief is never overridden */
  useEffect(() => {
    if (!user || versions.length || params.get("id") || params.get("example")) return;
    const s = getSettings(user.id);
    setRate(s.rate);
    setTone(s.tone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  /* load a saved brief, or a pack chosen from the Packs page */
  useEffect(() => {
    const id = params.get("id");
    if (!id) {
      const p = params.get("pack");
      if (p && window.BriefEngine.PACKS[p]) setPack(p);
      return;
    }
    fetch("/api/briefs/" + id, { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || !d.brief) return;
        const b = d.brief;
        setText(b.text);
        setPack(b.pack);
        setRate(b.rate);
        setEdits(b.edits || {});
        setSavedId(b.id);
        setSavedTitle(b.title);
        const r = window.BriefEngine.analyse(b.text, b.pack, b.rate);
        setVersions([{ id: "v1", text: b.text, result: r, edits: b.edits || {}, diff: null }]);
        setTrail(Array.isArray(b.trail) ? b.trail : []);
        setCurrent(0);
      })
      .catch(() => {});
  }, [params]);

  /* a live example from the home page: fill it in and run it */
  useEffect(() => {
    const ex = params.get("example");
    if (!ex || exampleRan.current || !window.BriefEngine) return;
    const p = window.BriefEngine.PACKS[ex] ? ex : "web";
    exampleRan.current = true;
    setPack(p);
    setText(EXAMPLES[p]);
    setScanning(true);
    setTimeout(() => {
      runWith(EXAMPLES[p], p, rate, {});
      setTimeout(() => resultsRef.current && resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }, 600);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  /* Auto-save: while a signed-in user types, the unfinished request saves
     itself as one draft, so a refresh never loses it. One stable id, so it
     updates in place instead of piling up drafts. A saved brief is not a
     draft, so saving clears the auto draft. */
  useEffect(() => {
    if (!user || !text.trim() || savedId) return;
    const t = setTimeout(() => {
      if (!autoDraftId.current) autoDraftId.current = newDraftId();
      saveDraft(user.id, { id: autoDraftId.current, text, pack, rate, tone, updatedAt: new Date().toISOString() });
      setAutoSavedAt(new Date());
    }, 900);
    return () => clearTimeout(t);
  }, [text, pack, rate, tone, user, savedId]);

  function clearAutoDraft() {
    if (user && autoDraftId.current) deleteDraft(user.id, autoDraftId.current);
    autoDraftId.current = null;
    setAutoSavedAt(null);
  }

  /* a share link carries the whole state in the hash */
  useEffect(() => {
    const hash = window.location.hash || "";
    if (hash.indexOf("#b=") !== 0) return;
    try {
      const raw = hash.slice(3).replace(/-/g, "+").replace(/_/g, "/");
      const pad = raw.length % 4 === 0 ? "" : "=".repeat(4 - (raw.length % 4));
      const data = JSON.parse(decodeURIComponent(escape(atob(raw + pad))));
      if (!data || typeof data.t !== "string" || !data.t.trim()) throw new Error("empty");
      const p = window.BriefEngine.PACKS[data.p] ? data.p : "web";
      const r = Number(data.r) > 0 ? Number(data.r) : 1200;
      const e = data.e && typeof data.e === "object" ? data.e : {};
      setText(data.t);
      setPack(p);
      setRate(r);
      setEdits(e);
      setVersions([{ id: "v1", text: data.t, result: window.BriefEngine.analyse(data.t, p, r), edits: e, diff: null }]);
      setCurrent(0);
      say(t("rev.openedShared"));
    } catch (err) {
      say(t("rev.shareUnreadable"));
    }
  }, []);

  /* ---------------------------------------------------------------- files */
  async function handleFile(file) {
    if (!file) return;
    stopVoice();
    setIngestError("");
    setIngesting(true);
    try {
      const out = await extractText(file);
      const clean = (out.text || "").trim();
      if (!clean) throw new Error(t("rev.fileNoText"));
      setText(clean);
      setSavedId(null);
      setSavedTitle("");
      setEdits({});
      setFileInfo({ name: file.name, kind: out.kind, pages: out.pages || null, confidence: out.confidence || null });
      say(t("rev.loadedFile", { name: file.name }));
    } catch (err) {
      setIngestError(err.message || t("rev.fileFail"));
    } finally {
      setIngesting(false);
    }
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) handleFile(f);
  }

  /* ---------------------------------------------------------------- run */
  function runWith(srcText, packId, rateVal, keepEdits) {
    const r = window.BriefEngine.analyse(srcText, packId, rateVal);
    setVersions([{ id: "v1", text: srcText, result: r, edits: keepEdits || {}, diff: null }]);
    setCurrent(0);
    setEdits(keepEdits || {});
    setSavedId(null);
    setSavedTitle("");
    setScanning(false);
  }

  function run() {
    stopVoice();
    if (!text.trim()) { say(t("rev.pasteFirst")); return; }
    setScanning(true);
    setTimeout(() => {
      runWith(text, pack, rate, edits);
      setTimeout(() => resultsRef.current && resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }, 420);
  }

  /* Changing the pack re-runs the analysis on the same text: showing the
     previous pack's result under the new pack's name was stale output. */
  function handlePackChange(nextPack) {
    setPack(nextPack);
    if (!versions.length || !text.trim()) return;
    setScanning(true);
    setTimeout(() => runWith(text, nextPack, rate, edits), 420);
  }

  /* The hourly rate feeds the exposure money, so it re-runs too (debounced). */
  const rateTimer = useRef(null);
  useEffect(() => {
    if (!versions.length || !result) return;
    if (result.risk.rate === rate) return;
    clearTimeout(rateTimer.current);
    rateTimer.current = setTimeout(() => runWith(text, pack, rate, edits), 600);
    return () => clearTimeout(rateTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rate]);

  function applyReply(reply) {
    const combined = version.text + "\n\nClient reply:\n" + reply;
    const next = window.BriefEngine.analyse(combined, pack, rate);
    const d = diffVersions(version.result, next);
    /* Manual edits survive the update when they still apply: an edit is
       kept when its field still carries the same value it was written
       against (confirmed, or still open). An edit whose field was settled
       by the reply with a different value is dropped, not silently kept. */
    const merged = {};
    Object.keys(edits || {}).forEach((id) => {
      const oldF = version.result.fields.find((x) => x.id === id);
      const newF = next.fields.find((x) => x.id === id);
      if (!oldF || !newF) return;
      if (newF.status === "confirmed" && oldF.status === "confirmed" && newF.value === oldF.value) merged[id] = edits[id];
      else if (newF.status !== "confirmed" && oldF.status !== "confirmed") merged[id] = edits[id];
    });
    const v = { id: "v" + (versions.length + 1), text: combined, result: next, edits: merged, diff: d };
    setVersions((prev) => [...prev, v]);
    setCurrent(versions.length);
    setEdits(merged);
    const entry = {
      n: versions.length + 1,
      at: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      closed: d.resolved.length,
      reopened: (d.reopened || []).length,
      clarity: next.clarity ? next.clarity.score : null,
      reply: reply.slice(0, 300)
    };
    setTrail((prev) => {
      const nextTrail = [...prev, entry].slice(-30);
      try { localStorage.setItem("br-trail-" + (savedId || "draft"), JSON.stringify(nextTrail)); } catch (e) {}
      return nextTrail;
    });
    var toast = t(d.resolved.length === 1 ? "rev.toastClosed1" : "rev.toastClosed", { n: d.resolved.length });
    if ((d.reopened || []).length) toast += " · " + t("rev.toastReopened", { n: d.reopened.length });
    if ((d.changed || []).length) toast += " · " + t("rev.toastChanged", { n: d.changed.length });
    if (Object.keys(merged).length) toast += " · " + t("rev.toastEditsKept");
    say(toast);
  }

  function switchVersion(i) {
    setCurrent(i);
    setEdits(versions[i].edits || {});
  }

  /* The detail area is tabs now, so a jump between panels switches the
     tab first, then scrolls once the panel is in the DOM. */
  function jumpToField(id) {
    setDetailTab("review");
    setTimeout(() => {
      const el = document.getElementById("f-" + id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
  }
  function findPhrase(id) {
    setDetailTab("request");
    setTimeout(() => pulse(id), 80);
  }
  function findCard(id) {
    setDetailTab("review");
    setTimeout(() => {
      const card = document.querySelector('article[data-field="' + id + '"]');
      if (!card) return;
      card.scrollIntoView({ block: "center", behavior: "smooth" });
      card.classList.add("flash");
      setTimeout(() => card.classList.remove("flash"), 1400);
    }, 80);
  }

  /* ---------------------------------------------------------------- output */
  function copy(body, label, doneMsg) {
    if (label === "message") setSent(true);
    const done = () => say(doneMsg || t("rev.copied", { label: t("copy." + label) }));
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(body).then(done).catch(() => legacy(body, done));
    } else legacy(body, done);
  }
  function legacy(body, done) {
    const ta = document.createElement("textarea");
    ta.value = body;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:-1000px;left:0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { say(t("rev.copyManual")); }
    document.body.removeChild(ta);
  }

  function shareLink() {
    const payload = { t: text, p: pack, r: rate, e: edits };
    const json = JSON.stringify(payload);
    const b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return window.location.origin + "/review#b=" + b64;
  }

  async function saveProgress() {
    if (user && apiOk) { await save(); return; }
    try {
      localStorage.setItem("br-trail-" + (savedId || "draft"), JSON.stringify(trail));
      setSavedAt(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }));
      say(t("rev.progressSaved"));
    } catch (e) {
      say(t("rev.storageBlocked"));
    }
  }

  async function shareBrief() {
    if (!savedId) { say(t("rev.saveFirstShare")); return; }
    try {
      const res = await fetch("/api/share", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ briefId: savedId, expiresInDays: shareExpiry === "never" ? null : Number(shareExpiry) })
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || t("rev.linkFail"));
      const url = window.location.origin + d.url;
      copy(url, "shareLink", shareExpiry === "never" ? t("rev.shareCopiedNever") : t("rev.shareCopiedDays", { days: shareExpiry }));
    } catch (e) {
      say(e.message);
    }
  }

  async function save() {
    if (!user) { navigate("/login"); return; }
    if (!result) return;
    try {
      const res = await fetch("/api/briefs", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: savedId || undefined,
          title: savedTitle || undefined,
          text, pack, rate, edits,
          confirmed: result.risk.confirmed,
          open: result.risk.openCount,
          clarity: result.clarity ? result.clarity.score : null,
          versions: versions.length,
          trail
        })
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || t("rev.saveFail"));
      setSavedId(d.brief.id);
      setSavedTitle(d.brief.title);
      setSavedAt(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }));
      setSavedAt(new Date());
      setSent(true);
      clearAutoDraft();
      say(t("rev.savedHistory"));
    } catch (err) {
      say(err.message);
    }
  }

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const confirmedCount = result ? result.fields.filter((f) => f.status === "confirmed").length : 0;
  const unclearCount = result ? result.fields.filter((f) => f.status === "unclear").length : 0;
  const missingCount = result ? result.fields.filter((f) => f.status === "missing").length : 0;
  const wizardStep = !result ? 1 : sent ? 3 : 2;
  /* words still being recognised show live after the typed text until
     they are final; they are not part of the saved text yet */
  const interimSuffix = listening && voiceInterim
    ? (text && !text.endsWith(" ") && !text.endsWith("\n") ? " " : "") + voiceInterim
    : "";
  const shownChars = text.length + interimSuffix.length;

  function doCopyBrief() { if (result) copy(briefText(result.fields, edits, t, pack), "brief"); }
  function doCopyMessage() { if (result) copy(messageFor(questions, tone, t), "message"); }
  function doPrint() {
    /* Print always works: the button opens the browser print dialog, and
       Save as PDF is one of its destinations. The print stylesheet hides
       the header, wizard, buttons and other chrome, and forces light
       colours, so only the brief prints, cleanly. */
    setTimeout(() => {
      try { window.print(); }
      catch (e) { say(t("rev.printUnavailable")); }
    }, 60);
  }
  function saveDraftNow() {
    if (!user) { navigate("/login"); return; }
    if (!text.trim()) { say(t("rev.nothingToSave")); return; }
    saveDraft(user.id, { id: newDraftId(), text, pack, rate, tone, updatedAt: new Date().toISOString() });
    say(t("rev.draftSaved"));
  }
  function clearInput() {
    stopVoice();
    setText("");
    setFileInfo(null);
    setIngestError("");
    setEdits({});
    clearAutoDraft();
  }
  function scrollToStep(n) {
    if (n === 1) {
      const el = document.getElementById("wizard-paste");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (n === 2) {
      if (resultsRef.current) resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      const el = document.querySelector(".replyloop") || document.querySelector(".questions");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <>
      <div className="review-screen">
      <section className="page-head">
        <div className="wrap">
          <h1>{t("rev.title")}</h1>
          <p>
{t("rev.intro")}
          </p>
          <p className="free-note"><b>{t("rev.freeBold")}</b> {t("rev.freeNote")}</p>
        </div>
      </section>

      <section className="wrap wizard" aria-label={t("rev.wizardAria")}>
        <div className="wizard-panel">
          <p className="wizard-label">{t("rev.wizardLabel")}</p>
          <ol className="wizard-steps" style={{ "--wfill": wizardStep === 1 ? "0%" : wizardStep === 2 ? "33.4%" : "66.7%" }}>
            <li className={wizardStep >= 1 ? "on" : ""}>
              <button type="button" onClick={() => scrollToStep(1)}><b>1</b><span className="ws-name">{t("rev.stepPaste")}</span><span className="ws-sub">{t("rev.stepPasteSub")}</span></button>
            </li>
            <li className={wizardStep >= 2 ? "on" : ""}>
              <button type="button" onClick={() => scrollToStep(2)} disabled={!result}><b>2</b><span className="ws-name">{t("nav.review")}</span><span className="ws-sub">{t("rev.stepReviewSub")}</span></button>
            </li>
            <li className={wizardStep >= 3 ? "on" : ""}>
              <button type="button" onClick={() => scrollToStep(3)} disabled={!result}><b>3</b><span className="ws-name">{t("rev.stepSend")}</span><span className="ws-sub">{t("rev.stepSendSub")}</span></button>
            </li>
          </ol>
        </div>
      </section>

      <section className="wrap bench" id="wizard-paste" style={{ paddingTop: 28 }}>
        <div
          className={"card" + (dragging ? " dragging" : "")}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <div className="card-head step-head">
            <h2>
              <svg className="step-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4a3 3 0 0 1 6 0" /><path d="M9 11h6M9 15h4" /></svg>
              {t("rev.step1Head")}
            </h2>
            <span className={"step-pill" + (wizardStep === 1 ? " on" : "")}>{wizardStep === 1 ? t("rev.active") : t("rev.done")}</span>
            <span className="meta">{wordCount ? t("rev.words", { n: wordCount }) : ""}</span>
          </div>
          <div className="card-body">
            <div className="field field-glow">
              <textarea
                id="src"
                value={text + interimSuffix}
                onChange={(e) => {
                  let v = e.target.value;
                  if (voiceInterim && v.endsWith(voiceInterim)) v = v.slice(0, v.length - voiceInterim.length).trimEnd();
                  setText(v); setFileInfo(null);
                }}
                onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); } }}
                aria-label={t("rev.textareaAria")}
                placeholder={t("rev.placeholder")}
              />
              <button
                type="button"
                className={"mic-btn" + (listening ? " listening" : "")}
                onClick={toggleVoice}
                aria-pressed={listening}
                aria-label={listening ? t("rev.voiceStop") : t("rev.voiceStart")}
                title={listening ? t("rev.voiceStop") : t("rev.voiceSpeak")}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8" /></svg>
              </button>
              {scanning && <div className="scan run" aria-hidden="true" />}
              <span className="char-count" aria-hidden="true">{t("rev.characters", { n: shownChars })}</span>
            </div>
            {listening && (
              <p className="voice-status listening" role="status">
                <span className="voice-dot" aria-hidden="true" />
                {t("rev.listening")}
              </p>
            )}
            {voiceError && <p className="voice-status error" role="alert">{voiceError}</p>}

            <div className="ingest">
              <input
                ref={fileRef}
                type="file"
                accept={ACCEPT}
                onChange={(e) => { handleFile(e.target.files && e.target.files[0]); e.target.value = ""; }}
                className="file-input-hidden"
                id="file"
              />
              <label htmlFor="file" className={"btn sm" + (ingesting ? " disabled" : "")} aria-disabled={ingesting}>
                {ingesting ? t("rev.readingFile") : t("rev.attachFile")}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => { handleFile(e.target.files && e.target.files[0]); e.target.value = ""; }}
                className="file-input-hidden"
                id="photo"
              />
              <label htmlFor="photo" className={"btn sm" + (ingesting ? " disabled" : "")} aria-disabled={ingesting}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 15, height: 15 }}><path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" /><circle cx="12" cy="13.5" r="3.5" /></svg>
                {t("rev.photoToBrief")}
              </label>
              <button
                type="button"
                className={"btn sm voice-brief-btn" + (listening ? " listening" : "")}
                onClick={toggleVoice}
                aria-pressed={listening}
                title={t("rev.voiceBriefTitle")}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 15, height: 15 }}><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8" /></svg>
                {listening ? t("rev.listeningTap") : t("rev.voiceBrief")}
              </button>
              <span className="hint-inline">{t("rev.fileHint")}</span>
              {fileInfo && (
                <span className="filechip">
                  {fileInfo.name}
                  {fileInfo.pages ? " · " + t("rev.pages", { n: fileInfo.pages }) : ""}
                  {fileInfo.kind === "image" && fileInfo.confidence ? " · OCR " + Math.round(fileInfo.confidence) + "%" : ""}
                </span>
              )}
            </div>
            {ingestError && <p className="form-error" role="alert">{ingestError}</p>}

            <div className="controls">
              <div>
                <label className="mini" htmlFor="pack">{t("rev.kindOfWork")}</label>
                <select id="pack" value={pack} onChange={(e) => handlePackChange(e.target.value)}>
                  <option value="web">{t("pack.web")}</option>
                  <option value="design">{t("pack.design")}</option>
                  <option value="content">{t("pack.content")}</option>
                  <option value="video">{t("pack.video")}</option>
                  <option value="social">{t("pack.social")}</option>
                </select>
              </div>
              <div>
                <label className="mini" htmlFor="rate">{t("rev.hourlyRate")}</label>
                <div className="rate-wrap">
                  <input id="rate" type="number" min="100" max="20000" step="100" value={rate}
                         onChange={(e) => setRate(Number(e.target.value) || 1200)} />
                  <span className="rate-out">{moneyIn(rate, currency)}</span>
                </div>
              </div>
              <div>
                <label className="mini">{t("rev.currency")}</label>
                <div className="tone" role="group" aria-label={t("rev.currency")}>
                  <button type="button" className={currency === "INR" ? "on" : ""} onClick={() => setCurrency("INR")}>₹ INR</button>
                  <button type="button" className={currency === "USD" ? "on" : ""} onClick={() => setCurrency("USD")}>$ USD</button>
                </div>
                {currency === "USD" && <p className="muted small" style={{ marginTop: 6 }}>{t("rev.usdNote", { rate: USD_RATE })}</p>}
              </div>
              <div className="grow" />
              <button className="btn sm" type="button" onClick={() => { stopVoice(); setText(EXAMPLES[pack]); setFileInfo(null); }}>{t("rev.useExample")}</button>
            </div>
            <div className="wizard-foot">
              <p className="hint"><span>{t("rev.staysInTab")}</span><span>{user && autoSavedAt ? t("rev.autoSaved", { time: autoSavedAt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) }) : t("rev.ctrlEnter")}</span></p>
              <div className="wizard-foot-btns">
                {user && (
                  <button className="btn sm" type="button" onClick={saveDraftNow}>{t("rev.saveDraft")}</button>
                )}
                <button className="btn sm wizard-clear" type="button" onClick={clearInput}>
                  {t("rev.clear")}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" /></svg>
                </button>
                <button className="primary wizard-run" type="button" onClick={run}>{t("rev.run")}</button>
              </div>
            </div>
          </div>
        </div>

        <aside className="card side-note">
          <h3>{t("rev.rules.h")}</h3>
          <ul className="usp-list">
            <li><b>{t("rev.rule1.b")}</b> {t("rev.rule1.p")}</li>
            <li><b>{t("rev.rule2.b")}</b> {t("rev.rule2.p")}</li>
            <li><b>{t("rev.rule3.b")}</b> {t("rev.rule3.p")}</li>
          </ul>
        </aside>
      </section>

      {result && (
        <section className="wrap" id="results" ref={resultsRef}>
          <div className="result-stats" aria-label={t("rev.resultAria")}>
            <div className="stat-ok"><span className="stat-ic"><IconCheck size={20} /></span><b>{confirmedCount}</b><span>{t("status.confirmed").toLowerCase()}</span></div>
            <div className="stat-warn"><span className="stat-ic"><IconHelp size={20} /></span><b>{unclearCount}</b><span>{t("status.unclear").toLowerCase()}</span></div>
            <div className="stat-miss"><span className="stat-ic"><IconX size={20} /></span><b>{missingCount}</b><span>{t("status.missing").toLowerCase()}</span></div>
            <div className="stat-qs"><span className="stat-ic"><IconList size={20} /></span><b>{questions.length}</b><span>{t("qs.title").toLowerCase()}</span></div>
          </div>

          <div className="summary">
            <ClarityRing clarity={clarity} />
            <RiskStrip risk={result.risk} confirmed={result.risk.confirmed} total={result.fields.length} language={result.language} currency={currency} />
          </div>

          <RiskMeter result={result} />

          <div className="export-bar">
            <div className="export-bar-copy">
              <p className="eyebrow">{t("rev.exportEyebrow")}</p>
              <p className="small muted">{t("rev.exportNote")}</p>
            </div>
            <div className="export-bar-btns">
              <button className="primary" type="button" onClick={doPrint}>{t("rev.printPdf")}</button>
              <button type="button" onClick={doCopyBrief}>{t("rev.copyBrief")}</button>
              <button type="button" onClick={doCopyMessage}>{t("rev.copyMessage")}</button>
              {apiOk && <button type="button" onClick={save}>{savedId ? t("rev.updateSaved") : t("rev.saveHistory")}</button>}
            </div>
          </div>

          <Ledger ledger={result.ledger} />

          <div className="card client-summary">
            <div className="card-head">
              <h2><span className="dash-card-head-icon"><IconDoc size={16} /></span>{t("rev.forClient")}</h2>
              <button type="button" onClick={() => copy(clientSummaryText(result, currency, t), "summary")}>{t("rev.copySummary")}</button>
            </div>
            <div className="card-body">
              {summary.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </div>

          <h2 className="results-sec-title">{t("rev.lineByLine")}</h2>

          <div className="detail-tabs" role="tablist" aria-label={t("rev.detailAria")}>
            {[
              { id: "request", label: t("rev.tabRequest"), icon: <IconDoc size={16} /> },
              { id: "draft", label: t("brief.draftTitle"), icon: <IconPencil size={16} /> },
              { id: "review", label: t("nav.review"), icon: <IconLayers size={16} />, count: t("rev.tabConfirmed", { n: confirmedCount }) },
              { id: "questions", label: t("rev.tabQuestions"), icon: <IconList size={16} />, count: String(questions.length) },
              { id: "deliverables", label: t("check.title"), icon: <IconCheck size={16} /> },
              { id: "progress", label: t("rev.tabProgress"), icon: <IconGauge size={16} /> },
              { id: "reply", label: t("rev.tabReply"), icon: <IconMega size={16} />, count: "v" + (current + 1) + " " + t("rev.of") + " " + versions.length }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={detailTab === tab.id}
                className={"detail-tab" + (detailTab === tab.id ? " on" : "")}
                onClick={() => setDetailTab(tab.id)}
              >
                {tab.icon}{tab.label}{tab.count && <span className="tab-count">{tab.count}</span>}
              </button>
            ))}
          </div>

          <div className="detail-panel">
            {detailTab === "request" && <SourcePane text={version.text} fields={result.fields} onFindCard={findCard} />}
            {detailTab === "draft" && (
              <BriefEditor
                fields={result.fields}
                edits={edits}
                pack={pack}
                onEdit={(id, value, original) => {
                  setEdits((prev) => {
                    const next = { ...prev };
                    if (value && value !== original) next[id] = value;
                    else delete next[id];
                    return next;
                  });
                }}
              />
            )}
            {detailTab === "questions" && <Questions questions={questions} tone={tone} onToneChange={setTone} />}
            {detailTab === "review" && <Board fields={result.fields} pack={pack} onFindPhrase={findPhrase} />}
            {detailTab === "deliverables" && <Checklist fields={result.fields} edits={edits} />}
            {detailTab === "progress" && (
              <Progress
                fields={result.fields}
                trail={trail}
                clarity={result.clarity}
                pack={pack}
                onSave={saveProgress}
                saving={false}
                savedAt={savedAt}
                canSave={!!user && apiOk}
                onJump={jumpToField}
              />
            )}
            {detailTab === "reply" && (
              <ReplyLoop
                versions={versions}
                current={current}
                pack={pack}
                onApply={applyReply}
                onSwitch={switchVersion}
              />
            )}
          </div>

          <div className="actions">
            <button className="primary" type="button" onClick={doCopyBrief}>{t("rev.copyBrief")}</button>
            <button type="button" onClick={doCopyMessage}>{t("rev.copyMessage")}</button>
            <button type="button" onClick={() => copy(checklistItems(result.fields, edits, t).map((i) => "[ ] " + i.t).join("\n"), "checklist")}>{t("rev.copyChecklist")}</button>
            <button type="button" onClick={doPrint}>{t("rev.printPdf")}</button>
            <button type="button" onClick={() => copy(shareLink(), "shareLink")}>{t("rev.copyShareLink")}</button>
            {apiOk && (
              <span className="share-expiry">
                <label className="mini" htmlFor="share-expiry">{t("rev.commentExpiry")}</label>
                <select id="share-expiry" value={shareExpiry} onChange={(e) => setShareExpiry(e.target.value)}>
                  <option value="never">{t("rev.never")}</option>
                  <option value="7">{t("rev.after7")}</option>
                  <option value="30">{t("rev.after30")}</option>
                </select>
                <button type="button" onClick={shareBrief}>{t("rev.shareComments")}</button>
              </span>
            )}
            {apiOk && <button type="button" onClick={save}>{savedId ? t("rev.updateSaved") : t("rev.saveHistory")}</button>}
            {savedId && (
              <span className="saved-note">
                {t("rev.savedAs", { title: savedTitle })}{savedAt ? " · " + savedAt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : ""}
              </span>
            )}
          </div>

        </section>
      )}

      {/* The suite tests the engine, not the current analysis, so it stays
          reachable on a fresh Review page too. */}
      <TestSuite rate={rate} />

      {result && (
        <div className="mobile-actions" aria-label={t("rev.quickActions")}>
          <button className="primary" type="button" onClick={run}>{t("rev.reviewAgain")}</button>
          <button type="button" onClick={doCopyBrief}>{t("rev.copyBrief")}</button>
          <button type="button" onClick={doPrint}>{t("rev.printShort")}</button>
        </div>
      )}

      <div className={"toast" + (toast ? " show" : "")} role="status" aria-live="polite">{toast}</div>
      </div>
      {result && <PrintRecord result={result} questions={questions} currency={currency} />}
    </>
  );
}
