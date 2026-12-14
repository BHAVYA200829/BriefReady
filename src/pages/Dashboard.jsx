import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { messageFor } from "../components/Questions.jsx";
import { IconDoc, IconGauge, IconLayers, IconList, IconMega, IconPencil, IconUsers } from "../components/icons.jsx";
import { buildZip, downloadBlob } from "../lib/zip.js";
import {
  getSettings, getDrafts, deleteDraft, getClientNames, setClientName,
  getMarkedReplied, markReplied
} from "../lib/member.js";
import { useLang } from "../context/LangContext.jsx";

const LOCALES = { en: "en-IN", hi: "hi-IN", mr: "mr-IN", bn: "bn-IN", gu: "gu-IN" };

function when(iso, t, lang) {
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return t("hist.justNow");
  if (diff < 3600) return t("hist.minAgo", { n: Math.floor(diff / 60) });
  if (diff < 86400) return t("hist.hAgo", { n: Math.floor(diff / 3600) });
  return d.toLocaleDateString(LOCALES[lang] || "en-IN", { day: "numeric", month: "short", year: "numeric" });
}
function daysAgo(iso) {
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000));
}
function followUpLabel(iso, t) {
  const d = new Date(iso + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  if (diff < 0) return t(diff === -1 ? "dash.overdue1" : "dash.overdue", { n: -diff });
  if (diff === 0) return t("dash.today");
  if (diff === 1) return t("dash.tomorrow");
  return t("dash.inDays", { n: diff });
}
function clarityOf(b) {
  if (typeof b.clarity === "number") return b.clarity;
  const total = (b.confirmed || 0) + (b.open || 0);
  return total ? Math.round((100 * (b.confirmed || 0)) / total) : null;
}
function clarityWord(c, t) {
  if (c === null || c === undefined) return "";
  if (c >= 80) return t("dash.clarityGreat");
  if (c >= 60) return t("dash.clarityGood");
  if (c >= 40) return t("dash.clarityFair");
  return t("band.low");
}
function initials(name) {
  if (!name || name === "Not named yet") return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
}
function briefMarkdown(b, t, lang) {
  const lines = [];
  lines.push("# " + b.title, "");
  lines.push(t("suite.pack") + ": " + t("pack." + b.pack) + "  ");
  lines.push(t("dash.savedAt") + ": " + new Date(b.updatedAt).toLocaleString(LOCALES[lang] || "en-IN") + "  ");
  lines.push(t("status.confirmed") + ": " + b.confirmed + "  " + t("suite.open") + ": " + b.open + "  " + t("dash.wordsLabel") + ": " + b.words, "");
  lines.push("## " + t("rev.tabRequest"), "");
  lines.push(b.text || "");
  return lines.join("\n");
}
function safeName(title, i) {
  const base = (title || "brief").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "brief";
  return String(i + 1).padStart(2, "0") + "-" + base + ".md";
}

export default function Dashboard() {
  const { t, lang } = useLang();
  const { user, loading, apiOk } = useAuth();
  const navigate = useNavigate();
  const [briefs, setBriefs] = useState(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState([]);
  const [clientNames, setClientNames] = useState({});
  const [replied, setReplied] = useState([]);
  const [exporting, setExporting] = useState(false);

  const uid = user ? user.id : null;

  useEffect(() => {
    if (!user) return;
    let alive = true;
    fetch("/api/briefs", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((d) => { if (alive) setBriefs(d.briefs || []); })
      .catch(() => { if (alive) setError(t("dash.loadFail")); });
    setDrafts(getDrafts(user.id));
    setClientNames(getClientNames(user.id));
    setReplied(getMarkedReplied(user.id));
    return () => { alive = false; };
  }, [user]);

  function say(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }

  const stats = useMemo(() => {
    if (!briefs) return null;
    const withClarity = briefs.map(clarityOf).filter((c) => typeof c === "number");
    return {
      total: briefs.length,
      avgClarity: withClarity.length ? Math.round(withClarity.reduce((a, c) => a + c, 0) / withClarity.length) : null,
      v2: briefs.filter((b) => (b.versions || 1) > 1).length,
      open: briefs.reduce((a, b) => a + (b.open || 0), 0)
    };
  }, [briefs]);

  const reminders = useMemo(() => {
    if (!briefs) return [];
    return briefs.filter((b) => (b.open || 0) > 0 && (b.versions || 1) <= 1 && !replied.includes(b.id));
  }, [briefs, replied]);

  /* Follow-ups the user set on Your briefs, earliest first. Marking one
     replied takes it off the list, the same as an open-decision reminder. */
  const followUps = useMemo(() => {
    if (!briefs) return [];
    return briefs
      .filter((b) => b.followUp && !replied.includes(b.id))
      .sort((a, b) => (a.followUp < b.followUp ? -1 : 1));
  }, [briefs, replied]);

  const activity = useMemo(() => {
    if (!briefs) return null;
    const days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
      const count = briefs.filter((b) => {
        const t = new Date(b.updatedAt).getTime();
        return t >= d.getTime() && t < next.getTime();
      }).length;
      days.push({ label: d.toLocaleDateString(LOCALES[lang] || "en-IN", { weekday: "short" }), count, today: i === 0 });
    }
    return { days, touched: days.reduce((a, d) => a + d.count, 0), max: Math.max(1, ...days.map((d) => d.count)) };
  }, [briefs, lang]);

  const statExtra = useMemo(() => {
    if (!briefs) return null;
    const weekAgo = Date.now() - 7 * 86400000;
    return {
      thisWeek: briefs.filter((b) => new Date(b.updatedAt).getTime() >= weekAgo).length,
      v2ThisWeek: briefs.filter((b) => (b.versions || 1) > 1 && new Date(b.updatedAt).getTime() >= weekAgo).length,
      attention: reminders.length
    };
  }, [briefs, reminders]);

  const clients = useMemo(() => {
    if (!briefs) return [];
    const groups = {};
    briefs.forEach((b) => {
      const name = clientNames[b.id] || "Not named yet";
      if (!groups[name]) groups[name] = [];
      groups[name].push(b);
    });
    const q = search.trim().toLowerCase();
    return Object.keys(groups).sort().map((name) => ({
      name,
      briefs: groups[name].filter((b) => !q || name.toLowerCase().includes(q) || (b.title || "").toLowerCase().includes(q))
    })).filter((g) => g.briefs.length > 0);
  }, [briefs, clientNames, search]);

  function copy(text, label) {
    const done = () => say(t("rev.copied", { label }));
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(() => say(t("rev.copyManual")));
    } else done();
  }

  async function copyFollowUp(b) {
    try {
      const res = await fetch("/api/briefs/" + b.id, { credentials: "same-origin" });
      const d = await res.json();
      if (!res.ok || !d.brief) throw new Error(t("dash.openFail"));
      const r = window.BriefEngine.analyse(d.brief.text, d.brief.pack, d.brief.rate);
      const tone = getSettings(uid).tone;
      const qLang = tone === "hindi" ? "hi" : lang;
      const qs = window.BriefEngine.questions({ ...r, language: { code: qLang, label: qLang } });
      const msg = messageFor(qs, tone, t);
      const head = t("dash.followHead", { title: d.brief.title });
      copy(head + "\n\n" + msg, t("dash.followUpLabel"));
    } catch (e) {
      say(e.message || t("dash.followFail"));
    }
  }

  function markAsReplied(b) {
    markReplied(uid, b.id);
    setReplied((prev) => [...prev, b.id]);
    say(t("dash.markedReplied"));
  }

  function openDraft(d) {
    try { sessionStorage.setItem("br-apply-draft", JSON.stringify(d)); } catch (e) {}
    navigate("/review");
  }
  function removeDraft(id) {
    deleteDraft(uid, id);
    setDrafts(getDrafts(uid));
  }
  function renameClient(briefId, name) {
    setClientName(uid, briefId, name);
    setClientNames(getClientNames(uid));
  }

  async function fetchAllBriefs() {
    const out = [];
    for (const b of briefs || []) {
      const res = await fetch("/api/briefs/" + b.id, { credentials: "same-origin" });
      const d = await res.json();
      if (res.ok && d.brief) out.push(d.brief);
    }
    return out;
  }

  async function exportPdf() {
    if (!briefs || !briefs.length) return;
    setExporting(true);
    try {
      const full = await fetchAllBriefs();
      const w = window.open("", "_blank");
      if (!w) { say(t("dash.allowPopups")); return; }
      const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const body = full.map((b) => (
        "<section style=\"page-break-after: always;\"><h1>" + esc(b.title) + "</h1>" +
        "<p>" + esc(t("pack." + b.pack)) + " · " + b.confirmed + " " + t("status.confirmed").toLowerCase() + " · " + b.open + " " + t("hist.open") + " · " +
        new Date(b.updatedAt).toLocaleDateString(LOCALES[lang] || "en-IN") + "</p>" +
        "<h2>" + t("rev.tabRequest") + "</h2><pre style=\"white-space: pre-wrap; font-family: inherit;\">" + esc(b.text) + "</pre></section>"
      )).join("");
      w.document.write("<!doctype html><html><head><title>" + t("dash.pdfTitle") + "</title><style>body{font-family: system-ui, sans-serif; color: #111;} h1{font-size: 20px;} h2{font-size: 14px; margin-top: 24px;}</style></head><body>" + body + "</body></html>");
      w.document.close();
      w.focus();
      setTimeout(() => { try { w.print(); } catch (e) {} }, 400);
      say(t("dash.printOpened"));
    } finally {
      setExporting(false);
    }
  }

  async function exportZip() {
    if (!briefs || !briefs.length) return;
    setExporting(true);
    try {
      const full = await fetchAllBriefs();
      const files = full.map((b, i) => ({ name: safeName(b.title, i), content: briefMarkdown(b, t, lang) }));
      downloadBlob(buildZip(files), "briefready-briefs.zip");
      say(t("dash.zipDone", { n: files.length }));
    } catch (e) {
      say(t("dash.zipFail"));
    } finally {
      setExporting(false);
    }
  }

  if (loading) {
    return <section className="wrap page-head"><h1>{t("set.oneMoment")}</h1></section>;
  }
  if (!apiOk) {
    return (
      <section className="wrap page-head">
        <h1>{t("dash.needServer")}</h1>
        <p>{t("set.staticNote")}</p>
        <p style={{ marginTop: 22 }}><Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>{t("set.reviewNoAccount")}</Link></p>
      </section>
    );
  }
  if (!user) {
    return (
      <section className="wrap page-head">
        <h1>{t("dash.needAccount")}</h1>
        <p>{t("dash.accountNote")}</p>
        <div className="cta-row">
          <Link className="btn primary" to="/login" style={{ textDecoration: "none" }}>{t("nav.signIn")}</Link>
          <Link className="btn" to="/review" style={{ textDecoration: "none" }}>{t("set.reviewNoAccount")}</Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>{t("nav.dashboard")}</h1>
          <p>{t("dash.signedIn", { name: user.name })}</p>
          <div className="cta-row">
            <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>{t("hist.newRequest")}</Link>
            <Link className="btn" to="/history" style={{ textDecoration: "none" }}>{t("nav.myBriefs")}</Link>
            <Link className="btn" to="/settings" style={{ textDecoration: "none" }}>{t("set.title")}</Link>
          </div>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 60 }}>
        {error && <p className="form-error">{error}</p>}

        <div className="dash-stats" aria-label={t("dash.numbersAria")}>
          <div className="dash-stat">
            <span className="dash-stat-icon"><IconDoc size={22} /></span>
            <b>{stats ? stats.total : "…"}</b>
            <span className="dash-stat-label">{t("dash.statBriefs")}</span>
            <span className="dash-stat-sub">{statExtra ? (statExtra.thisWeek > 0 ? "↑ " + t("dash.thisWeek", { n: statExtra.thisWeek }) : t("dash.noBriefsYet")) : ""}</span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat-icon"><IconGauge size={22} /></span>
            <b>{stats && stats.avgClarity !== null ? stats.avgClarity : "-"}</b>
            <span className="dash-stat-label">{t("dash.statClarity")}</span>
            {stats && stats.avgClarity !== null && (
              <span className="dash-clarity-bar"><i style={{ width: stats.avgClarity + "%" }} /></span>
            )}
            <span className="dash-stat-sub">{stats && stats.avgClarity !== null ? clarityWord(stats.avgClarity, t) + " · " + t("dash.target") : t("dash.saveToSee")}</span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat-icon"><IconLayers size={22} /></span>
            <b>{stats ? stats.v2 : "…"}</b>
            <span className="dash-stat-label">{t("dash.statV2")}</span>
            <span className="dash-stat-sub">{statExtra ? (statExtra.v2ThisWeek > 0 ? "↑ " + t("dash.sinceLastWeek", { n: statExtra.v2ThisWeek }) : t("dash.noneYet")) : ""}</span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat-icon"><IconList size={22} /></span>
            <b>{stats ? stats.open : "…"}</b>
            <span className="dash-stat-label">{t("dash.statOpen")}</span>
            <span className="dash-stat-sub">{statExtra ? (statExtra.attention > 0 ? t("dash.attention", { n: statExtra.attention }) : t("dash.nothingWaiting")) : ""}</span>
          </div>
        </div>

        <section className="dash-activity" aria-label={t("dash.activity")}>
          <div className="dash-activity-head">
            <h2>{t("dash.activity")}</h2>
            <span className="meta">{activity ? (activity.touched > 0 ? t("dash.touched", { n: activity.touched }) : t("dash.noActivity")) : ""}</span>
          </div>
          {activity && (
            <div className="dash-activity-bars">
              {activity.days.map((d) => (
                <div key={d.label + (d.today ? "-today" : "")} className="act-col" title={t("dash.actTitle", { n: d.count, day: d.label })}>
                  <span className="act-count">{d.count > 0 ? d.count : ""}</span>
                  <span className={"act-bar" + (d.count === 0 ? " zero" : "")} style={{ height: Math.max(4, Math.round((d.count / activity.max) * 44)) + "px" }} />
                  <span className="act-day">{d.today ? t("dash.todayCap") : d.label}</span>
                </div>
              ))}
            </div>
          )}
          {activity && activity.touched === 0 && <p className="muted small" style={{ marginTop: 8 }}>{t("dash.activityEmpty")}</p>}
        </section>

        <div className="dash-grid">
          <section className="card dash-card" aria-label={t("dash.reminders")}>
            <div className="card-head"><h2><span className="dash-card-head-icon"><IconMega size={19} /></span>{t("dash.reminders")}</h2><span className="meta">{(reminders.length + followUps.length) ? t("dash.waiting", { n: reminders.length + followUps.length }) : ""}</span></div>
            <div className="card-body">
              {reminders.length === 0 && followUps.length === 0 && <p className="muted">{t("dash.remindersEmpty")}</p>}
              {followUps.map((b) => (
                <div key={"fu-" + b.id} className="dash-row">
                  <div className="dash-row-main">
                    <span className="dash-avatar" aria-hidden="true">{initials(clientNames[b.id])}</span>
                    <div>
                      <p className="dash-row-title">{b.title}</p>
                      <p className="muted small">{t("dash.followUpWhen", { when: followUpLabel(b.followUp, t) })} · {new Date(b.followUp + "T00:00:00").toLocaleDateString(LOCALES[lang] || "en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                    </div>
                  </div>
                  <div className="dash-row-btns">
                    <button className="btn sm primary" type="button" onClick={() => copyFollowUp(b)}>{t("dash.reply")}</button>
                    <Link className="btn sm" to={"/review?id=" + b.id} style={{ textDecoration: "none" }}>{t("hist.openBtn")}</Link>
                    <button className="ghost sm" type="button" onClick={() => markAsReplied(b)}>{t("dash.markReplied")}</button>
                  </div>
                </div>
              ))}
              {reminders.map((b) => (
                <div key={b.id} className="dash-row">
                  <div className="dash-row-main">
                    <span className="dash-avatar" aria-hidden="true">{initials(clientNames[b.id])}</span>
                    <div>
                      <p className="dash-row-title">{b.title}</p>
                      <p className="muted small">{t("dash.openWaiting", { open: b.open, when: daysAgo(b.updatedAt) === 0 ? t("dash.sinceToday") : t("dash.daysCount", { n: daysAgo(b.updatedAt) }) })}</p>
                    </div>
                  </div>
                  <div className="dash-row-btns">
                    <button className="btn sm primary" type="button" onClick={() => copyFollowUp(b)}>{t("dash.reply")}</button>
                    <Link className="btn sm" to={"/review?id=" + b.id} style={{ textDecoration: "none" }}>{t("hist.openBtn")}</Link>
                    <button className="ghost sm" type="button" onClick={() => markAsReplied(b)}>{t("dash.markReplied")}</button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card dash-card" aria-label={t("dash.drafts")}>
            <div className="card-head"><h2><span className="dash-card-head-icon"><IconPencil size={19} /></span>{t("dash.drafts")}</h2><span className="meta">{drafts.length ? t("hist.countSaved", { n: drafts.length }) : ""}</span></div>
            <div className="card-body">
              {drafts.length === 0 && <p className="muted">{t("dash.draftsEmpty")}</p>}
              {drafts.map((d) => (
                <div key={d.id} className="dash-row">
                  <div>
                    <p className="dash-row-title">{(d.text || "").split("\n")[0].slice(0, 80) || t("dash.untitledDraft")}</p>
                    <p className="muted small">{t("pack." + d.pack)} · {t("dash.savedWhen", { when: when(d.updatedAt, t, lang) })}</p>
                  </div>
                  <div className="dash-row-btns">
                    <button className="btn sm primary" type="button" onClick={() => openDraft(d)}>{t("dash.continueEditing")}</button>
                    <button className="ghost sm" type="button" onClick={() => removeDraft(d.id)}>{t("hist.delete")}</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="card dash-card" aria-label={t("dash.clients")} style={{ marginTop: 18 }}>
          <div className="card-head"><h2><span className="dash-card-head-icon"><IconUsers size={19} /></span>{t("dash.clients")}</h2><span className="meta">{briefs ? t("dash.briefsCount", { n: briefs.length }) : ""}</span></div>
          <div className="card-body">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("dash.searchPh")}
              aria-label={t("dash.searchAria")}
              className="dash-search"
            />
            {briefs && briefs.length === 0 && <p className="muted">{t("dash.clientsEmpty")}</p>}
            {clients.map((g) => (
              <div key={g.name} className="client-group">
                <h3><span className="dash-avatar" aria-hidden="true">{initials(g.name)}</span>{g.name === "Not named yet" ? t("dash.notNamed") : g.name} <span className="muted">· {t("dash.briefsCount", { n: g.briefs.length })} · {t("dash.lastActivity", { when: when(Math.max(...g.briefs.map((b) => new Date(b.updatedAt).getTime())), t, lang) })}</span></h3>
                {g.briefs.map((b) => (
                  <div key={b.id} className="dash-row">
                    <div>
                      <p className="dash-row-title">{b.title}</p>
                      <p className="muted small">{t("pack." + b.pack)} · {when(b.updatedAt, t, lang)}{clarityOf(b) !== null ? " · " + t("dash.clarityN", { n: clarityOf(b) }) : ""} · {t("rev.tabConfirmed", { n: b.confirmed })} · {b.open} {t("hist.open")}</p>
                    </div>
                    <div className="dash-row-btns">
                      <input
                        type="text"
                        aria-label={t("dash.clientNameFor", { title: b.title })}
                        placeholder={t("dash.nameClient")}
                        defaultValue={clientNames[b.id] || ""}
                        onBlur={(e) => renameClient(b.id, e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); }}
                        className="client-name-input"
                      />
                      <Link className="btn sm" to={"/review?id=" + b.id} style={{ textDecoration: "none" }}>{t("hist.openBtn")}</Link>
                    </div>
                  </div>
                ))}
              </div>
            ))}
            {briefs && briefs.length > 0 && clients.length === 0 && <p className="muted">{t("dash.noMatch")}</p>}
          </div>
        </section>

        <section className="card dash-card" aria-label={t("dash.exportAll")} style={{ marginTop: 18 }}>
          <div className="card-head"><h2><span className="dash-card-head-icon"><IconDoc size={19} /></span>{t("dash.exportAll")}</h2></div>
          <div className="card-body">
            <p className="muted">{t("dash.exportNote")}</p>
            <div className="cta-row" style={{ marginTop: 12 }}>
              <button className="btn primary" type="button" disabled={!briefs || !briefs.length || exporting} onClick={exportPdf}>{t("dash.downloadPdf")}</button>
              <button className="btn" type="button" disabled={!briefs || !briefs.length || exporting} onClick={exportZip}>{t("dash.downloadZip")}</button>
              {briefs && briefs.length === 0 && <span className="muted small">{t("dash.saveFirst")}</span>}
            </div>
          </div>
        </section>
      </section>

      <div className={"toast" + (toast ? " show" : "")} role="status" aria-live="polite">{toast}</div>
    </>
  );
}
