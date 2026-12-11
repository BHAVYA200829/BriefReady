import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getSettings, saveTemplate, newTemplateId } from "../lib/member.js";

const PACK_LABEL = { web: "Web or app", design: "Design or brand", content: "Content or SEO", video: "Video", social: "Social media" };

function when(iso) {
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return Math.floor(diff / 60) + " min ago";
  if (diff < 86400) return Math.floor(diff / 3600) + " h ago";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function FollowUp({ brief, onSaved }) {
  const [date, setDate] = useState(brief.followUp || "");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");

  async function save() {
    setBusy(true);
    setDone("");
    try {
      const res = await fetch("/api/briefs/" + brief.id, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ followUp: date || null })
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Could not save the date.");
      onSaved(d.brief);
      setDone(date ? "Follow-up set." : "Follow-up cleared.");
      setTimeout(() => setDone(""), 2600);
    } catch (e) {
      setDone(e.message || "Could not save the date.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="history-followup">
      <label className="mini" htmlFor={"fu-" + brief.id}>Follow up on</label>
      <input id={"fu-" + brief.id} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <button className="ghost sm" type="button" onClick={save} disabled={busy}>{busy ? "Saving" : "Set"}</button>
      {done && <span className="small" role="status">{done}</span>}
    </div>
  );
}

export default function History() {
  const { user, loading, apiOk } = useAuth();
  const [briefs, setBriefs] = useState(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!user) return;
    let alive = true;
    fetch("/api/briefs", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((d) => { if (alive) setBriefs(d.briefs || []); })
      .catch(() => { if (alive) setError("Could not load your history."); });
    return () => { alive = false; };
  }, [user]);

  async function remove(id) {
    if (!window.confirm("Delete this brief? This cannot be undone.")) return;
    const res = await fetch("/api/briefs/" + id, { method: "DELETE", credentials: "same-origin" });
    if (res.ok) setBriefs((b) => b.filter((x) => x.id !== id));
  }

  /* A template keeps the brief's pack, rate and tone, plus the questions
     it still asks, so the next similar job starts from real wording. */
  async function saveAsTemplate(b) {
    if (!user) return;
    try {
      const res = await fetch("/api/briefs/" + b.id, { credentials: "same-origin" });
      const d = await res.json();
      if (!res.ok || !d.brief) throw new Error("Could not open that brief.");
      const r = window.BriefEngine.analyse(d.brief.text, d.brief.pack, d.brief.rate);
      const qs = window.BriefEngine.questions(r).map((q) => q.q);
      const s = getSettings(user.id);
      saveTemplate(user.id, {
        id: newTemplateId(),
        name: (b.title || "Untitled brief").slice(0, 60),
        pack: b.pack,
        rate: d.brief.rate || s.rate,
        tone: s.tone,
        questions: qs.slice(0, 12)
      });
      setNote("Saved as a template. Find it under My templates on your dashboard.");
    } catch (e) {
      setNote(e.message || "Could not save the template.");
    }
  }

  if (loading) {
    return <section className="wrap page-head"><h1>One moment</h1></section>;
  }

  if (!apiOk) {
    return (
      <section className="wrap page-head">
        <h1>History needs the BriefReady server</h1>
        <p>This copy is running as a static site, so accounts and saved briefs are switched off. The review page works in full.</p>
        <p style={{ marginTop: 22 }}>
          <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>Review without an account</Link>
        </p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="wrap page-head">
        <h1>Your history needs an account</h1>
        <p>Briefs are kept against your account so you can reopen one a week later. The review page still works without signing in.</p>
        <div className="cta-row">
          <Link className="btn primary" to="/login" style={{ textDecoration: "none" }}>Sign in</Link>
          <Link className="btn" to="/review" style={{ textDecoration: "none" }}>Review without an account</Link>
        </div>
      </section>
    );
  }

  const count = briefs ? briefs.length : null;
  return (
    <>
      <section className="wrap" style={{ paddingTop: 34, paddingBottom: 60 }}>
        <div className="card briefs-hero">
          <div className="briefs-ring" aria-label={count === null ? "Loading saved briefs" : count + " briefs saved"}>
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="none" stroke="var(--accent)" strokeWidth="7" />
            </svg>
            <span className="briefs-ring-num"><b>{count === null ? "…" : count}</b><small>saved</small></span>
          </div>
          <div className="briefs-hero-text">
            <h1>Your briefs</h1>
            <p>
              Signed in as {user.name}. {count === null ? "Loading" : count + " saved"}. Every brief keeps the
              request it came from, so you can reopen it and pick the conversation up where it stopped.
            </p>
            <p style={{ marginTop: 14 }}>
              <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>Review a new request</Link>
            </p>
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}
        {note && <p className="small" role="status">{note}</p>}
        {briefs && briefs.length === 0 && (
          <div className="card briefs-empty">
            <div>
              <h2>Nothing saved yet.</h2>
              <p className="muted">Open a request, press review, then save it. It will appear here as a card, with its date, its clarity and the number of open decisions.</p>
            </div>
            <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>Review your first request</Link>
          </div>
        )}
        <div className="history-grid">
          {(briefs || []).map((b) => (
            <article key={b.id} className="history-card">
              <div className="history-card-top">
                <span className="chipfield">{PACK_LABEL[b.pack] || b.pack}</span>
                <span className="history-date">{when(b.updatedAt)}</span>
              </div>
              <h3>{b.title}</h3>
              <p className="history-meta">{b.words} words</p>
              <div className="history-counts">
                <span><b>{b.confirmed}</b> confirmed</span>
                <span><b>{b.open}</b> open</span>
              </div>
              <FollowUp brief={b} onSaved={(nb) => setBriefs((prev) => prev.map((x) => (x.id === nb.id ? { ...x, followUp: nb.followUp } : x)))} />
              <div className="history-actions">
                <Link className="btn primary sm" to={"/review?id=" + b.id} style={{ textDecoration: "none" }}>Open</Link>
                <button className="ghost sm" type="button" onClick={() => saveAsTemplate(b)}>Save as template</button>
                <button className="ghost sm" type="button" onClick={() => remove(b.id)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
