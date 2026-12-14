import React, { useState } from "react";
import { IconMega } from "./icons.jsx";
import { useLang } from "../context/LangContext.jsx";
import { fieldLabel } from "../lib/fieldText.js";

/* Paste the client's answer. Fields move up, each citing the reply. */
export default function ReplyLoop({ versions, current, pack, onApply, onSwitch }) {
  const { t } = useLang();
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  /* The diff belongs to the version being viewed, not always the latest:
     viewing v1 must not show v2's "now confirmed" list. */
  const shown = versions[current] || null;
  const last = shown;
  const labelOf = (d) => fieldLabel(t, pack, { id: d.id, label: d.label });

  function apply() {
    if (!reply.trim()) return;
    setBusy(true);
    setTimeout(() => {
      onApply(reply.trim());
      setReply("");
      setBusy(false);
    }, 300);
  }

  return (
    <section className="card replyloop">
      <div className="card-head">
        <h2><span className="dash-card-head-icon"><IconMega size={16} /></span>{t("reply.title")}</h2>
        <span className="meta">{t("reply.versionOf", { n: current + 1, total: versions.length })}</span>
      </div>
      <div className="card-body">
        <p className="small muted" style={{ marginBottom: 10 }}>
          {t("reply.intro")}
        </p>
        <textarea
          className="reply-input"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder={t("reply.placeholder")}
        />
        <div className="row-actions">
          <button className="primary sm" type="button" onClick={apply} disabled={busy}>
            {busy ? t("reply.reading") : t("reply.update", { n: versions.length + 1 })}
          </button>
          {versions.length > 1 && (
            <div className="versions">
              {versions.map((v, i) => (
                <button
                  key={v.id}
                  type="button"
                  className={"vchip" + (i === current ? " on" : "")}
                  onClick={() => onSwitch(i)}
                >
                  v{i + 1}
                </button>
              ))}
            </div>
          )}
        </div>

        {last && last.diff && (
          <div className="diff-progress" aria-label={t("reply.progressAria")}>
            <div className="diff-bar"><i style={{ width: (shown.result ? Math.round((shown.result.clarity.confirmed / Math.max(1, shown.result.clarity.total)) * 100) : 0) + "%" }} /></div>
            <span className="small muted">{shown.result ? t("reply.confirmedAfter", { n: shown.result.clarity.confirmed, total: shown.result.clarity.total }) : ""}</span>
          </div>
        )}
        {last && last.diff && (
          <div className="diff">
            <div className="diff-now">
              <span className="eyebrow">{t("reply.nowConfirmed", { n: last.diff.resolved.length, total: shown.result ? shown.result.clarity.confirmed : 0 })}</span>
              {last.diff.resolved.length === 0 && <p className="small muted">{t("reply.nothingNew")}</p>}
              {last.diff.resolved.map((d) => (
                <p className="small" key={d.id}>
                  <b>{labelOf(d)}</b>
                  {d.value ? " · " + d.value : ""}
                  {d.quote ? <em className="cite">“{d.quote}”</em> : null}
                </p>
              ))}
            </div>
            {last.diff.changed && last.diff.changed.length > 0 && (
              <div className="diff-changed">
                <span className="eyebrow">{t("reply.changed", { n: last.diff.changed.length })}</span>
                {last.diff.changed.map((d) => (
                  <p className="small" key={d.id}>
                    <b>{labelOf(d)}</b>
                    {d.from ? " · " + t("reply.was", { v: d.from }) : ""}
                    {d.to ? ", " + t("reply.now", { v: d.to }) : ""}
                  </p>
                ))}
              </div>
            )}
            {last.diff.reopened && last.diff.reopened.length > 0 && (
              <div className="diff-broken">
                <span className="eyebrow">{t("reply.newlyBroken", { n: last.diff.reopened.length })}</span>
                {last.diff.reopened.map((d) => (
                  <p className="small" key={d.id}>
                    <b>{labelOf(d)}</b>
                    {d.was ? " · " + t("reply.was", { v: d.was }) : ""}
                    {d.now ? ", " + t("reply.now", { v: d.now }) : ""}
                  </p>
                ))}
              </div>
            )}
            <div className="diff-still">
              <span className="eyebrow">{t("reply.stillOpen", { n: last.diff.still.length })}</span>
              {last.diff.still.length === 0 && <p className="small muted">{t("reply.none")}</p>}
              {last.diff.still.map((d) => (
                <p className="small" key={d.id}>{labelOf(d)}</p>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
