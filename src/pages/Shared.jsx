import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useLang } from "../context/LangContext.jsx";
import { fieldLabel, localizeDate } from "../lib/fieldText.js";

/* A read-only view of one brief, with a comment thread per field and an
   owner on each open decision. No account needed to read. */
export default function Shared() {
  const { t } = useLang();
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [errorTitle, setErrorTitle] = useState("");
  const [name, setName] = useState("");
  const [draft, setDraft] = useState({});
  const [busy, setBusy] = useState("");

  async function load() {
    const res = await fetch("/api/share/" + token);
    if (!res.ok) {
      if (res.status === 410) {
        setErrorTitle(t("err.linkExpired"));
        setError(t("shared.askOwner"));
      } else {
        setError(t("err.linkInactive"));
      }
      return;
    }
    setData(await res.json());
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [token]);

  const result = useMemo(() => {
    if (!data || !window.BriefEngine) return null;
    return window.BriefEngine.analyse(data.brief.text, data.brief.pack, data.brief.rate);
  }, [data]);

  async function comment(fieldId) {
    const text = (draft[fieldId] || "").trim();
    if (!text) return;
    setBusy(fieldId);
    await fetch("/api/share/" + token + "/comment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fieldId, text, name: name || t("shared.colleague") })
    });
    setDraft((d) => ({ ...d, [fieldId]: "" }));
    setBusy("");
    load();
  }

  async function claim(fieldId, owner) {
    await fetch("/api/share/" + token + "/owner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fieldId, owner })
    });
    load();
  }

  if (error) {
    return (
      <section className="wrap page-head">
        <h1>{errorTitle || t("shared.notActive")}</h1>
        <p>{error}</p>
        <Link className="btn" to="/" style={{ textDecoration: "none" }}>{t("shared.back")}</Link>
      </section>
    );
  }
  if (!data || !result) return <section className="wrap page-head"><h1>{t("shared.opening")}</h1></section>;

  const byField = (id) => data.comments.filter((c) => c.fieldId === id);
  const ownerOf = (id) => (data.owners.find((o) => o.fieldId === id) || {}).owner || "";

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="eyebrow">{t("shared.eyebrow")}</p>
          <h1>{data.brief.title}</h1>
          <p>
{t("shared.sub", { score: result.clarity.score, open: result.risk.openCount })}
          </p>
          <div className="cta-row">
            <input className="share-name" placeholder={t("set.yourName")} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 60 }}>
        {result.fields.map((f) => (
          <article className="card share-field" key={f.id}>
            <div className="card-head">
              <h2>{fieldLabel(t, data.brief.pack, f)}</h2>
              <span className={"tag " + f.status}>{t("status." + f.status)}</span>
            </div>
            <div className="card-body">
              <p className="share-val">
                {f.status === "confirmed" ? f.value : f.status === "unclear" ? t("prog.needsDecision") : t("prog.notInRequest")}
                {f.quote && <em className="cite">“{f.quote}”</em>}
                {f.resolved && <span className="resolved">{localizeDate(t, f.resolved.toText)}</span>}
              </p>

              <div className="share-row">
                <span className="eyebrow">{t("shared.owner")}</span>
                <input
                  className="owner-input"
                  placeholder={t("shared.nobody")}
                  defaultValue={ownerOf(f.id)}
                  onBlur={(e) => claim(f.id, e.target.value)}
                />
              </div>

              {byField(f.id).length > 0 && (
                <ul className="comments">
                  {byField(f.id).map((c) => (
                    <li key={c.id}><b>{c.name}</b> {c.text}</li>
                  ))}
                </ul>
              )}

              <div className="share-row">
                <input
                  className="comment-input"
                  placeholder={t("shared.addNote")}
                  value={draft[f.id] || ""}
                  onChange={(e) => setDraft((d) => ({ ...d, [f.id]: e.target.value }))}
                  onKeyDown={(e) => { if (e.key === "Enter") comment(f.id); }}
                />
                <button className="sm" type="button" onClick={() => comment(f.id)} disabled={busy === f.id}>
                  {busy === f.id ? t("shared.adding") : t("shared.comment")}
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
