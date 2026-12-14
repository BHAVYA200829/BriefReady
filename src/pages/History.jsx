import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useLang } from "../context/LangContext.jsx";
import { serverError } from "../lib/serverError.js";

const LOCALES = { en: "en-IN", hi: "hi-IN", mr: "mr-IN", bn: "bn-IN", gu: "gu-IN" };

function when(iso, t, lang) {
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return t("hist.justNow");
  if (diff < 3600) return t("hist.minAgo", { n: Math.floor(diff / 60) });
  if (diff < 86400) return t("hist.hAgo", { n: Math.floor(diff / 3600) });
  return d.toLocaleDateString(LOCALES[lang] || "en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function FollowUp({ brief, onSaved }) {
  const { t } = useLang();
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
      if (!res.ok) throw new Error(serverError(t, d.error) || t("hist.dateFail"));
      onSaved(d.brief);
      setDone(date ? t("hist.followSet") : t("hist.followCleared"));
      setTimeout(() => setDone(""), 2600);
    } catch (e) {
      setDone(e.message || t("hist.dateFail"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="history-followup">
      <label className="mini" htmlFor={"fu-" + brief.id}>{t("hist.followUpOn")}</label>
      <input id={"fu-" + brief.id} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <button className="ghost sm" type="button" onClick={save} disabled={busy}>{busy ? t("prog.saving") : t("hist.set")}</button>
      {done && <span className="small" role="status">{done}</span>}
    </div>
  );
}

export default function History() {
  const { t, lang } = useLang();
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
      .catch(() => { if (alive) setError(t("hist.loadFail")); });
    return () => { alive = false; };
  }, [user]);

  async function remove(id) {
    if (!window.confirm(t("hist.deleteConfirm"))) return;
    const res = await fetch("/api/briefs/" + id, { method: "DELETE", credentials: "same-origin" });
    if (res.ok) setBriefs((b) => b.filter((x) => x.id !== id));
  }


  if (loading) {
    return <section className="wrap page-head"><h1>{t("set.oneMoment")}</h1></section>;
  }

  if (!apiOk) {
    return (
      <section className="wrap page-head">
        <h1>{t("hist.needServer")}</h1>
        <p>{t("hist.staticNote")}</p>
        <p style={{ marginTop: 22 }}>
          <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>{t("set.reviewNoAccount")}</Link>
        </p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="wrap page-head">
        <h1>{t("hist.needAccount")}</h1>
        <p>{t("hist.accountNote")}</p>
        <div className="cta-row">
          <Link className="btn primary" to="/login" style={{ textDecoration: "none" }}>{t("nav.signIn")}</Link>
          <Link className="btn" to="/review" style={{ textDecoration: "none" }}>{t("set.reviewNoAccount")}</Link>
        </div>
      </section>
    );
  }

  const count = briefs ? briefs.length : null;
  return (
    <>
      <section className="wrap" style={{ paddingTop: 34, paddingBottom: 60 }}>
        <div className="card briefs-hero">
          <div className="briefs-ring" aria-label={count === null ? t("hist.loadingAria") : t("hist.savedAria", { n: count })}>
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="none" stroke="var(--accent)" strokeWidth="7" />
            </svg>
            <span className="briefs-ring-num"><b>{count === null ? "…" : count}</b><small>{t("hist.saved")}</small></span>
          </div>
          <div className="briefs-hero-text">
            <h1>{t("hist.title")}</h1>
            <p>
{t("hist.hero", { name: user.name, count: count === null ? t("hist.loading") : t("hist.countSaved", { n: count }) })}
            </p>
            <p style={{ marginTop: 14 }}>
              <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>{t("hist.newRequest")}</Link>
            </p>
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}
        {note && <p className="small" role="status">{note}</p>}
        {briefs && briefs.length === 0 && (
          <div className="card briefs-empty">
            <div>
              <h2>{t("hist.emptyH")}</h2>
              <p className="muted">{t("hist.emptyP")}</p>
            </div>
            <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>{t("hist.firstRequest")}</Link>
          </div>
        )}
        <div className="history-grid">
          {(briefs || []).map((b) => (
            <article key={b.id} className="history-card">
              <div className="history-card-top">
                <span className="chipfield">{t("pack." + b.pack)}</span>
                <span className="history-date">{when(b.updatedAt, t, lang)}</span>
              </div>
              <h3>{b.title}</h3>
              <p className="history-meta">{t("rev.words", { n: b.words })}</p>
              <div className="history-counts">
                <span><b>{b.confirmed}</b> {t("status.confirmed").toLowerCase()}</span>
                <span><b>{b.open}</b> {t("hist.open")}</span>
              </div>
              <FollowUp brief={b} onSaved={(nb) => setBriefs((prev) => prev.map((x) => (x.id === nb.id ? { ...x, followUp: nb.followUp } : x)))} />
              <div className="history-actions">
                <Link className="btn primary sm" to={"/review?id=" + b.id} style={{ textDecoration: "none" }}>{t("hist.openBtn")}</Link>
                <button className="ghost sm" type="button" onClick={() => remove(b.id)}>{t("hist.delete")}</button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
