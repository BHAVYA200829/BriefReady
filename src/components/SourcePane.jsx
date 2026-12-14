import React, { useEffect, useRef } from "react";
import { esc } from "../lib/text.js";
import { IconDoc } from "./icons.jsx";
import { useLang } from "../context/LangContext.jsx";

export default function SourcePane({ text, fields, onFindCard }) {
  const { t } = useLang();
  const paneRef = useRef(null);
  const findCardRef = useRef(onFindCard);
  findCardRef.current = onFindCard;
  /* Phrase -> card: clicking a highlighted phrase finds its board card. */
  useEffect(() => {
    const el = paneRef.current;
    if (!el) return;
    function onClick(e) {
      const mark = e.target.closest ? e.target.closest("mark[data-field]") : null;
      if (!mark) return;
      const fieldId = mark.getAttribute("data-field");
      const card = document.querySelector('article[data-field="' + fieldId + '"]');
      if (!card) {
        if (findCardRef.current) findCardRef.current(fieldId);
        return;
      }
      card.scrollIntoView({ block: "center", behavior: "smooth" });
      card.classList.add("flash");
      setTimeout(() => card.classList.remove("flash"), 1400);
    }
    el.addEventListener("click", onClick);
    return () => el.removeEventListener("click", onClick);
  }, []);
  const spans = [];
  fields.forEach((f) => {
    if (f.start !== null && f.start !== undefined) spans.push({ s: f.start, e: f.end, id: f.id });
  });
  spans.sort((a, b) => a.s - b.s);

  let html = "";
  let cursor = 0;
  spans.forEach((sp) => {
    if (sp.s < cursor) return;
    html += esc(text.slice(cursor, sp.s));
    html += '<mark data-field="' + sp.id + '">' + esc(text.slice(sp.s, sp.e)) + "</mark>";
    cursor = sp.e;
  });
  html += esc(text.slice(cursor));

  return (
    <div className="card">
      <div className="card-head">
        <h2><span className="dash-card-head-icon"><IconDoc size={16} /></span>{t("source.title")}</h2>
        <span className="meta">{t("source.meta", { n: spans.length })}</span>
      </div>
      <div className="card-body" ref={paneRef}>
        <div id="source" dangerouslySetInnerHTML={{ __html: html || '<span class="muted">' + t("source.empty") + "</span>" }} />
      </div>
    </div>
  );
}
