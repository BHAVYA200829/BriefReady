import React from "react";
import { IconPencil } from "./icons.jsx";
import { useLang } from "../context/LangContext.jsx";
import { fieldLabel } from "../lib/fieldText.js";

function lineFor(field, edits, t) {
  const edited = edits[field.id];
  if (edited !== undefined) return { text: edited, tbc: false, edited: true };
  if (field.status === "confirmed") return { text: field.value, tbc: false, edited: false };
  /* Short, scannable labels: the old "To be confirmed." repeated 11 times
     in red made the whole brief unreadable. The full list of open fields
     is still given once, in briefText()'s still-to-confirm section. */
  if (field.status === "unclear") return { text: t("brief.says", { value: field.value }), tbc: true, edited: false };
  return { text: t("brief.notStated"), tbc: true, edited: false };
}

export function briefText(fields, edits, t, pack) {
  const out = [t("brief.title"), ""];
  fields.forEach((f) => {
    out.push(fieldLabel(t, pack, f).toUpperCase());
    out.push(lineFor(f, edits, t).text);
    out.push("");
  });
  const open = fields.filter((f) => f.status !== "confirmed");
  if (open.length) {
    out.push(t("brief.stillConfirm"));
    open.forEach((f) => out.push("- " + fieldLabel(t, pack, f)));
    out.push("");
  }
  out.push(t("brief.footer"));
  return out.join("\n");
}

export default function BriefEditor({ fields, edits, pack, onEdit }) {
  const { t } = useLang();
  const open = fields.filter((f) => f.status !== "confirmed").length;
  return (
    <div className="card">
      <div className="card-head">
        <h2><span className="dash-card-head-icon"><IconPencil size={16} /></span>{t("brief.draftTitle")}</h2>
        <span className="meta">{open ? t("brief.metaOpen", { n: open }) : t("brief.metaAll")}</span>
      </div>
      <div className="card-body">
        {fields.map((f, i) => {
          const line = lineFor(f, edits, t);
          return (
            <div className={"briefrow" + (line.tbc ? " tbc" : "")} key={f.id} style={{ animationDelay: (i * 20) + "ms" }}>
              <span className="k">{fieldLabel(t, pack, f)}</span>
              <div className="vwrap">
                <span
                  className="v"
                  contentEditable
                  suppressContentEditableWarning
                  data-id={f.id}
                  onBlur={(e) => onEdit(f.id, e.currentTarget.textContent.trim(), line.text)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }}
                >
                  {line.text}
                </span>
                {line.edited && <em className="edited">{t("brief.edited")}</em>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
