import React, { useState } from "react";
import { IconGauge } from "./icons.jsx";

/* The progress view. Every demand the request makes, where it stands now,
   and the trail of rounds that got it there. Saving is explicit. */
export default function Progress({ fields, trail, clarity, onSave, saving, savedAt, canSave, onJump }) {
  const [open, setOpen] = useState(true);
  const settled = fields.filter((f) => f.status === "confirmed").length;
  const unclear = fields.filter((f) => f.status === "unclear").length;
  const missing = fields.filter((f) => f.status === "missing").length;
  const pct = Math.round((settled / fields.length) * 100);
  const closed = trail.reduce((n, t) => n + (t.closed || 0), 0);
  const reopened = trail.reduce((n, t) => n + (t.reopened || 0), 0);

  const dot = { confirmed: "ok", unclear: "warn", missing: "miss" };

  return (
    <section className="card progress">
      <div className="card-head">
        <h2><span className="dash-card-head-icon"><IconGauge size={16} /></span>Your progress</h2>
        <span className="meta">
          {savedAt ? "Saved " + savedAt : canSave ? "Not saved yet" : "Kept on this device"}
        </span>
      </div>
      <div className="card-body">
        <div className="prog-top">
          <div className="prog-bar" role="img" aria-label={settled + " of " + fields.length + " settled"}>
            <span style={{ width: pct + "%" }} />
          </div>
          <p className="prog-line">
            <b>{settled}</b> settled, <b>{unclear}</b> unclear, <b>{missing}</b> missing.
            {trail.length > 0 && <> <b>{closed}</b> closed over {trail.length} {trail.length === 1 ? "round" : "rounds"}.</>}
            {reopened > 0 && <span className="prog-warn"> {reopened} reopened.</span>}
          </p>
        </div>

        <div className="prog-actions">
          <button className="primary sm" type="button" onClick={onSave} disabled={saving}>
            {saving ? "Saving" : canSave ? "Save progress" : "Save on this device"}
          </button>
          <button className="ghost sm" type="button" onClick={() => setOpen((v) => !v)}>
            {open ? "Hide the list" : "Show the list"}
          </button>
        </div>

        {open && (
          <ul className="prog-list">
            {fields.map((f) => (
              <li key={f.id} className={"prog-item " + dot[f.status]}>
                <span className="prog-dot" aria-hidden="true" />
                <button type="button" className="prog-name" onClick={() => onJump && onJump(f.id)}>
                  {f.label}
                </button>
                <span className="prog-val">
                  {f.status === "confirmed" ? f.value : f.status === "unclear" ? "needs a decision" : "not in the request"}
                </span>
                {f.resolved && <span className="prog-date">{f.resolved.toText}</span>}
              </li>
            ))}
          </ul>
        )}

        {trail.length > 0 && (
          <div className="trail">
            <span className="eyebrow">Reply trail</span>
            <ol>
              {trail.map((t) => (
                <li key={t.n}>
                  <span className="trail-n">v{t.n}</span>
                  <span className="trail-main">
                    {t.closed} closed
                    {t.reopened ? ", " + t.reopened + " reopened" : ""}
                    {t.clarity != null ? ", clarity " + t.clarity : ""}
                  </span>
                  <span className="trail-when">{t.at}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
