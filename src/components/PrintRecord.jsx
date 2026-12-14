import React from "react";
import { moneyIn } from "../lib/format.js";
import { useLang } from "../context/LangContext.jsx";
import { fieldLabel } from "../lib/fieldText.js";

const LOCALES = { en: "en-IN", hi: "hi-IN", mr: "mr-IN", bn: "bn-IN", gu: "gu-IN" };

/* The PDF after a review: the full record, Option 3. This renders only
   in print (screen CSS hides it); the screen review hides in print.
   Every word comes from the review itself: confirmed values, quotes,
   the questions, the score and the estimate. Nothing is invented.
   Labels follow the site language, quotes stay verbatim. */
export default function PrintRecord({ result, questions, currency }) {
  const { t, lang } = useLang();
  const confirmed = result.fields.filter((f) => f.status === "confirmed");
  const score = result.clarity ? result.clarity.score : 0;
  const risk = 100 - score;
  const bandKey = risk <= 30 ? "band.low" : risk <= 65 ? "band.medium" : "band.high";
  const scope = result.fields.find((f) => ["post_count", "page_count", "word_count", "length"].includes(f.id) && f.status === "confirmed");
  const deliverable = result.fields.find((f) => f.id === "deliverable" && f.status === "confirmed");
  const titleRaw = (scope && scope.value) || (deliverable && deliverable.value) || "";
  const title = titleRaw ? titleRaw.charAt(0).toUpperCase() + titleRaw.slice(1) : t("print.briefTitle", { pack: t("pack." + result.pack) });
  const date = new Date().toLocaleDateString(LOCALES[lang] || "en-IN", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="print-record" aria-label={t("print.aria")}>
      <div className="print-top"><span><b>BRIEFREADY</b></span><span>{date}</span></div>
      <h1>{title}</h1>
      <p className="print-sub">{t("pack." + result.pack)} &middot; {t("print.received", { date })}</p>
      <div className="print-stats">
        <div><b>{score} / 100</b><span>{t("clarity.title").toLowerCase()}</span></div>
        <div><b>{t("risk.ofTotal", { n: confirmed.length, total: result.fields.length })}</b><span>{t("print.fieldsConfirmed")}</span></div>
        <div><b>{t(bandKey)}</b><span>{t("print.risk")}</span></div>
        <div><b>{moneyIn(result.risk.lowMoney, currency)} &ndash; {moneyIn(result.risk.highMoney, currency)}</b><span>{t("print.hours", { low: result.risk.lowHours, high: result.risk.highHours })}</span></div>
      </div>
      <h2>{t("print.confirmedLines")}</h2>
      <table className="print-table">
        <thead>
          <tr><th>{t("print.field")}</th><th>{t("print.value")}</th><th>{t("print.confidence")}</th><th>{t("print.quoted")}</th></tr>
        </thead>
        <tbody>
          {confirmed.map((f) => (
            <tr key={f.id}>
              <td>{fieldLabel(t, result.pack, f)}</td>
              <td>{f.value}</td>
              <td>{f.confidence ? t("conf." + f.confidence) : ""}</td>
              <td>&ldquo;{f.quote}&rdquo;</td>
            </tr>
          ))}
        </tbody>
      </table>
      {questions.length > 0 && (
        <>
          <h2>{t("qs.title")}</h2>
          {questions.map((q, i) => (
            <div className="print-q" key={i}><b>{q.field ? fieldLabel(t, result.pack, { id: q.field, label: q.label }) : t("print.question")}</b>{q.q}</div>
          ))}
        </>
      )}
      <div className="print-foot">{t("print.foot", { proposed: result.ledger.proposed, rejected: result.ledger.rejected.length })}</div>
    </div>
  );
}
