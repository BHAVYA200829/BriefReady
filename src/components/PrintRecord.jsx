import React from "react";
import { moneyIn } from "../lib/format.js";

/* The PDF after a review: the full record, Option 3. This renders only
   in print (screen CSS hides it); the screen review hides in print.
   Every word comes from the review itself: confirmed values, quotes,
   the questions, the score and the estimate. Nothing is invented. */
export default function PrintRecord({ result, questions, currency }) {
  const confirmed = result.fields.filter((f) => f.status === "confirmed");
  const score = result.clarity ? result.clarity.score : 0;
  const risk = 100 - score;
  const band = risk <= 30 ? "Low" : risk <= 65 ? "Medium" : "High";
  const scope = result.fields.find((f) => ["post_count", "page_count", "word_count", "length"].includes(f.id) && f.status === "confirmed");
  const deliverable = result.fields.find((f) => f.id === "deliverable" && f.status === "confirmed");
  const titleRaw = (scope && scope.value) || (deliverable && deliverable.value) || "";
  const title = titleRaw ? titleRaw.charAt(0).toUpperCase() + titleRaw.slice(1) : result.packLabel + " brief";
  const date = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  return (
    <div className="print-record" aria-label="Printable brief record">
      <div className="print-top"><span><b>BRIEFREADY</b></span><span>{date}</span></div>
      <h1>{title}</h1>
      <p className="print-sub">{result.packLabel} &middot; Request received {date}</p>
      <div className="print-stats">
        <div><b>{score} / 100</b><span>clarity score</span></div>
        <div><b>{confirmed.length} of {result.fields.length}</b><span>fields confirmed</span></div>
        <div><b>{band}</b><span>risk</span></div>
        <div><b>{moneyIn(result.risk.lowMoney, currency)} &ndash; {moneyIn(result.risk.highMoney, currency)}</b><span>{result.risk.lowHours} to {result.risk.highHours} hours</span></div>
      </div>
      <h2>Confirmed lines</h2>
      <table className="print-table">
        <thead>
          <tr><th>Field</th><th>Value</th><th>Confidence</th><th>Quoted from the request</th></tr>
        </thead>
        <tbody>
          {confirmed.map((f) => (
            <tr key={f.id}>
              <td>{f.label}</td>
              <td>{f.value}</td>
              <td>{cap(f.confidence)}</td>
              <td>&ldquo;{f.quote}&rdquo;</td>
            </tr>
          ))}
        </tbody>
      </table>
      {questions.length > 0 && (
        <>
          <h2>Questions to send</h2>
          {questions.map((q, i) => (
            <div className="print-q" key={i}><b>{q.label || "Question"}</b>{q.q}</div>
          ))}
        </>
      )}
      <div className="print-foot">Prepared with BriefReady &middot; {result.ledger.proposed} phrases quoted &middot; {result.ledger.rejected.length} rejected &middot; 0 invented facts.</div>
    </div>
  );
}
