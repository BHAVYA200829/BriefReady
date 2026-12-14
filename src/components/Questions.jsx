import React, { useState } from "react";
import { IconList } from "./icons.jsx";
import { useLang } from "../context/LangContext.jsx";
import { whyText } from "../lib/fieldText.js";

/* The message that goes to the client. Formal and WhatsApp follow the
   site language; Hinglish and Hindi are client-facing styles of their
   own and stay as they are. */
export function messageFor(questions, tone, t) {
  const lines = [];
  if (tone === "hindi") {
    lines.push("नमस्ते,", "", "स्कोप और तारीख भेजने से पहले कुछ बातें कन्फर्म कर लेनी हैं:", "");
    questions.forEach((q, i) => lines.push((i + 1) + ". " + q.q));
    lines.push("");
    lines.push("इनके जवाब मिलने पर मैं स्कोप और तारीख एक ही मैसेज में भेज दूंगा।");
    return lines.join("\n");
  }
  if (tone === "hinglish") {
    lines.push("Hi, request mil gaya. Scope aur date bhejne se pehle bas ye confirm kar lo:", "");
    questions.forEach((q, i) => lines.push((i + 1) + ". " + q.q));
    lines.push("");
    lines.push("Ye confirm ho jaye to main scope aur date ek hi message me bhej deta hoon.");
    return lines.join("\n");
  }
  const kind = tone === "whatsapp" ? "whatsapp" : "formal";
  lines.push(t("msg." + kind + ".greet"), "");
  lines.push(t("msg." + kind + ".open"), "");
  questions.forEach((q, i) => lines.push((i + 1) + ". " + q.q));
  lines.push("");
  lines.push(t("msg." + kind + ".close"));
  return lines.join("\n");
}

export default function Questions({ questions, tone: toneProp, onToneChange }) {
  const { t } = useLang();
  const [toneInner, setToneInner] = useState("formal");
  /* Controlled when Review passes a tone (settings set the
     default); otherwise this card keeps its own tone state. */
  const tone = toneProp !== undefined ? toneProp : toneInner;
  const setTone = onToneChange || setToneInner;
  /* Long lists collapse to the top 5 with a toggle, so the card never
     runs the page off the screen. The message preview always has all of them. */
  const [showAll, setShowAll] = useState(false);
  const shown = showAll || questions.length <= 5 ? questions : questions.slice(0, 5);
  return (
    <div className="card">
      <div className="card-head">
        <h2><span className="dash-card-head-icon"><IconList size={16} /></span>{t("qs.title")}</h2>
        <div className="tone" role="group" aria-label={t("qs.toneAria")}>
          {[["formal", t("qs.toneFormal")], ["whatsapp", "WhatsApp"], ["hinglish", "Hinglish"], ["hindi", "हिंदी"]].map(([k, label]) => (
            <button key={k} type="button" className={tone === k ? "on" : ""} onClick={() => setTone(k)}>{label}</button>
          ))}
        </div>
      </div>
      <div className="card-body">
        <ol className="qlist">
          {questions.length === 0 && <li className="empty">{t("qs.empty")}</li>}
          {shown.map((q, i) => (
            <li key={i}>
              <span className="q">{q.q}</span>
              <span className="why">{whyText(t, q)} {t("qs.addsExposure", { h: q.weight })}</span>
            </li>
          ))}
        </ol>
        {questions.length > 5 && (
          <button className="btn sm q-more" type="button" onClick={() => setShowAll((v) => !v)}>
            {showAll ? t("qs.showFewer") : t("qs.showAll", { n: questions.length })}
          </button>
        )}
      </div>
      <div className="card-body" style={{ borderTop: "1px solid var(--line)", background: "var(--panel)" }}>
        <p style={{ fontSize: 11.5, letterSpacing: ".09em", textTransform: "uppercase", color: "var(--ink-3)", marginBottom: 8 }}>
          {t("qs.preview")}
        </p>
        <pre className="mono msg-preview">
          {messageFor(questions, tone, t)}
        </pre>
      </div>
    </div>
  );
}
