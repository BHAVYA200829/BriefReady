import React, { useState } from "react";
import { IconGauge } from "./icons.jsx";
import { useLang } from "../context/LangContext.jsx";
import { fieldLabel, localizeDate } from "../lib/fieldText.js";

/* The progress view. Every demand the request makes, where it stands now,
   and the trail of rounds that got it there. Saving is explicit. */
export default function Progress({ fields, trail, clarity, pack, onSave, saving, savedAt, canSave, onJump }) {
  const { t } = useLang();
  const [open, setOpen] = useState(true);
  const settled = fields.filter((f) => f.status === "confirmed").length;
  const unclear = fields.filter((f) => f.status === "unclear").length;
  const missing = fields.filter((f) => f.status === "missing").length;
  const pct = Math.round((settled / fields.length) * 100);
  const closed = trail.reduce((n, x) => n + (x.closed || 0), 0);
  const reopened = trail.reduce((n, x) => n + (x.reopened || 0), 0);

  const dot = { confirmed: "ok", unclear: "warn", missing: "miss" };

  return (
    <section className="card progress">
      <div className="card-head">
        <h2><span className="dash-card-head-icon"><IconGauge size={16} /></span>{t("prog.title")}</h2>
        <span className="meta">
          {savedAt ? t("prog.saved", { at: savedAt }) : canSave ? t("prog.notSaved") : t("prog.onDevice")}
        </span>
      </div>
      <div className="card-body">
        <div className="prog-top">
          <div className="prog-bar" role="img" aria-label={t("prog.barAria", { settled, total: fields.length })}>
            <span style={{ width: pct + "%" }} />
          </div>
          <p className="prog-line">
            <b>{settled}</b> {t("prog.settled")}, <b>{unclear}</b> {t("status.unclear").toLowerCase()}, <b>{missing}</b> {t("status.missing").toLowerCase()}.
            {trail.length > 0 && <> <b>{closed}</b> {t(trail.length === 1 ? "prog.closedRound" : "prog.closedRounds", { n: trail.length })}</>}
            {reopened > 0 && <span className="prog-warn"> {t("prog.reopened", { n: reopened })}</span>}
          </p>
        </div>

        <div className="prog-actions">
          <button className="primary sm" type="button" onClick={onSave} disabled={saving}>
            {saving ? t("prog.saving") : canSave ? t("prog.save") : t("prog.saveDevice")}
          </button>
          <button className="ghost sm" type="button" onClick={() => setOpen((v) => !v)}>
            {open ? t("prog.hideList") : t("prog.showList")}
          </button>
        </div>

        {open && (
          <ul className="prog-list">
            {fields.map((f) => (
              <li key={f.id} className={"prog-item " + dot[f.status]}>
                <span className="prog-dot" aria-hidden="true" />
                <button type="button" className="prog-name" onClick={() => onJump && onJump(f.id)}>
                  {fieldLabel(t, pack, f)}
                </button>
                <span className="prog-val">
                  {f.status === "confirmed" ? f.value : f.status === "unclear" ? t("prog.needsDecision") : t("prog.notInRequest")}
                </span>
                {f.resolved && <span className="prog-date">{localizeDate(t, f.resolved.toText)}</span>}
              </li>
            ))}
          </ul>
        )}

        {trail.length > 0 && (
          <div className="trail">
            <span className="eyebrow">{t("prog.trail")}</span>
            <ol>
              {trail.map((x) => (
                <li key={x.n}>
                  <span className="trail-n">v{x.n}</span>
                  <span className="trail-main">
                    {t("prog.trailClosed", { n: x.closed })}
                    {x.reopened ? ", " + t("prog.trailReopened", { n: x.reopened }) : ""}
                    {x.clarity != null ? ", " + t("prog.trailClarity", { n: x.clarity }) : ""}
                  </span>
                  <span className="trail-when">{x.at}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
