import React from "react";
import { pulse } from "../lib/text.js";
import { IconLayers } from "./icons.jsx";

const COLS = [
  { k: "confirmed", head: "Confirmed", note: "quote checked against your text", cls: "ok" },
  { k: "unclear", head: "Unclear", note: "the wording hides a decision", cls: "warn" },
  { k: "missing", head: "Missing", note: "the request is silent", cls: "miss" }
];

export default function Board({ fields, onFindPhrase }) {
  return (
    <div className="card">
      <div className="card-head">
        <h2><span className="dash-card-head-icon"><IconLayers size={16} /></span>Review</h2>
        <span className="meta">Click any card to find its phrase</span>
      </div>
      <div className="card-body">
        <div className="board">
          {COLS.map((c, ci) => {
            const items = fields
              .filter((f) => f.status === c.k)
              .sort((a, b) => (b.high - b.low) - (a.high - a.low));
            return (
              <div className="col" key={c.k}>
                <div className={"colhead " + c.cls}><span>{c.head}</span><b>{items.length}</b></div>
                <div className="colnote">{c.note}</div>
                {items.length === 0 && <p className="empty">Nothing here.</p>}
                {items.map((f, i) => (
                  <article
                    key={f.id}
                    id={"f-" + f.id}
                    data-field={f.id}
                    role="button"
                    aria-label={"Find " + f.label + " in the original request"}
                    className={"item " + c.cls}
                    style={{ animationDelay: (ci * 60 + i * 28) + "ms" }}
                    tabIndex={0}
                    onClick={() => (onFindPhrase ? onFindPhrase(f.id) : pulse(f.id))}
                    onKeyDown={(e) => { if (e.key === "Enter") (onFindPhrase ? onFindPhrase(f.id) : pulse(f.id)); }}
                  >
                    <h4>{f.label}</h4>
                    {c.k === "confirmed" && (
                      <>
                        <p className="val">{f.value}<span className="tag-ok">verified</span>{f.confidence && <span className={"tag-conf " + f.confidence} title={f.confidence === "high" ? "Stated as a number or date in the request" : f.confidence === "medium" ? "Stated in plain words in the request" : "Inferred by the second pass, check it before you send"}>{f.confidence}</span>}</p>
                        <p className="quote">{'"' + f.quote + '"'}</p>
                      </>
                    )}
                    {f.resolved && (
                      <p className="resolved">
                        {f.resolved.kind === "date" ? "Resolves to " : "Range "}
                        <b>{f.resolved.toText}</b>
                        {f.resolved.kind !== "date" && f.resolved.fromText !== f.resolved.toText ? " (from " + f.resolved.fromText + ")" : ""}
                      </p>
                    )}
                    {c.k === "unclear" && (
                      <>
                        <p className="val">{f.value}</p>
                        <p className="quote">{'"' + f.quote + '"'}</p>
                        {f.blocks && <p className="meta">Blocks {f.blocks}</p>}
                        {f.readings && (
                          <ul className="readings">
                            {f.readings.slice(0, 3).map((r, k) => (
                              <li key={k}><span>{r.t}</span><b>{r.low} to {r.high} h</b></li>
                            ))}
                          </ul>
                        )}
                      </>
                    )}
                    {c.k === "missing" && (
                      <>
                        <p className="val muted">Not stated</p>
                        {f.blocks && <p className="meta">Blocks {f.blocks}</p>}
                      </>
                    )}
                    {c.k !== "confirmed" && f.high > f.low && (
                      <p className="spread">{f.high - f.low} h of exposure</p>
                    )}
                  </article>
                ))}
              </div>
            );
          })}
        </div>
        <p className="conf-legend">Confidence: high means a number or date stated in the request, medium means plain words, low means the second pass inferred it, so check that line before you send.</p>
      </div>
    </div>
  );
}
