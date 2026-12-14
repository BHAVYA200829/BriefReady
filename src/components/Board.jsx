import React from "react";
import { pulse } from "../lib/text.js";
import { IconLayers } from "./icons.jsx";
import { useLang } from "../context/LangContext.jsx";
import { fieldLabel, blocksText, readingText, localizeDate } from "../lib/fieldText.js";

const COLS = [
  { k: "confirmed", cls: "ok" },
  { k: "unclear", cls: "warn" },
  { k: "missing", cls: "miss" }
];

export default function Board({ fields, pack, onFindPhrase }) {
  const { t } = useLang();
  return (
    <div className="card">
      <div className="card-head">
        <h2><span className="dash-card-head-icon"><IconLayers size={16} /></span>{t("board.title")}</h2>
        <span className="meta">{t("board.meta")}</span>
      </div>
      <div className="card-body">
        <div className="board">
          {COLS.map((c, ci) => {
            const items = fields
              .filter((f) => f.status === c.k)
              .sort((a, b) => (b.high - b.low) - (a.high - a.low));
            return (
              <div className="col" key={c.k}>
                <div className={"colhead " + c.cls}><span>{t("status." + c.k)}</span><b>{items.length}</b></div>
                <div className="colnote">{t("board.note." + c.k)}</div>
                {items.length === 0 && <p className="empty">{t("board.empty")}</p>}
                {items.map((f, i) => (
                  <article
                    key={f.id}
                    id={"f-" + f.id}
                    data-field={f.id}
                    role="button"
                    aria-label={t("board.findAria", { label: fieldLabel(t, pack, f) })}
                    className={"item " + c.cls}
                    style={{ animationDelay: (ci * 60 + i * 28) + "ms" }}
                    tabIndex={0}
                    onClick={() => (onFindPhrase ? onFindPhrase(f.id) : pulse(f.id))}
                    onKeyDown={(e) => { if (e.key === "Enter") (onFindPhrase ? onFindPhrase(f.id) : pulse(f.id)); }}
                  >
                    <h4>{fieldLabel(t, pack, f)}</h4>
                    {c.k === "confirmed" && (
                      <>
                        <p className="val">{f.value}<span className="tag-ok">{t("board.verified")}</span>{f.confidence && <span className={"tag-conf " + f.confidence} title={t("conf." + f.confidence + "Title")}>{t("conf." + f.confidence)}</span>}</p>
                        <p className="quote">{'"' + f.quote + '"'}</p>
                      </>
                    )}
                    {f.resolved && (
                      <p className="resolved">
                        {f.resolved.kind === "date" ? t("board.resolvesTo") + " " : t("board.range") + " "}
                        <b>{localizeDate(t, f.resolved.toText)}</b>
                        {f.resolved.kind !== "date" && f.resolved.fromText !== f.resolved.toText ? " (" + t("board.from") + " " + localizeDate(t, f.resolved.fromText) + ")" : ""}
                      </p>
                    )}
                    {c.k === "unclear" && (
                      <>
                        <p className="val">{f.value}</p>
                        <p className="quote">{'"' + f.quote + '"'}</p>
                        {f.blocks && <p className="meta">{t("board.blocks", { blocks: blocksText(t, f.blocks) })}</p>}
                        {f.readings && (
                          <ul className="readings">
                            {f.readings.slice(0, 3).map((r, k) => (
                              <li key={k}><span>{readingText(t, r.t)}</span><b>{t("board.hoursRange", { low: r.low, high: r.high })}</b></li>
                            ))}
                          </ul>
                        )}
                      </>
                    )}
                    {c.k === "missing" && (
                      <>
                        <p className="val muted">{t("board.notStated")}</p>
                        {f.blocks && <p className="meta">{t("board.blocks", { blocks: blocksText(t, f.blocks) })}</p>}
                      </>
                    )}
                    {c.k !== "confirmed" && f.high > f.low && (
                      <p className="spread">{t("board.exposure", { h: f.high - f.low })}</p>
                    )}
                  </article>
                ))}
              </div>
            );
          })}
        </div>
        <p className="conf-legend">{t("board.legend")}</p>
      </div>
    </div>
  );
}
