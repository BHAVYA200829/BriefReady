import React, { useState } from "react";
import { useLang } from "../context/LangContext.jsx";

const TOTAL = window.BriefTests ? window.BriefTests.FIXTURES.length : 44;

export default function TestSuite({ rate }) {
  const { t } = useLang();
  const [result, setResult] = useState(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  function run() {
    setBusy(true);
    setTimeout(() => {
      const r = window.BriefTests.run(window.BriefEngine, rate);
      setResult(r);
      setBusy(false);
      setOpen(true);
    }, 200);
  }

  return (
    <section className="card tests" id="suite">
      <div className="card-head">
        <h2>{t("suite.title")}</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="sm" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? t("suite.hide") : t("suite.show")}
          </button>
          <button className="sm" type="button" onClick={run} disabled={busy}>
            {busy ? t("suite.running") : result ? t("suite.runAgain") : t("suite.run", { total: TOTAL })}
          </button>
        </div>
      </div>
      {open && (
        <div className="card-body">
          {result && (
            <>
            <p className="small muted" style={{ marginBottom: 12 }}>
              {t("suite.coverage", { line: ["web", "design", "content", "video", "social"].map((pk) => pk + " " + result.rows.filter((r) => r.pack === pk).length).join(" · ") })}
            </p>
            <div className="metrics">
              <div className="metric"><b>{result.accuracy}%</b><span>{t("suite.accuracy")}</span></div>
              <div className="metric"><b>{result.spanValidity}%</b><span>{t("suite.quotesFound")}</span></div>
              <div className="metric"><b>{result.falseConfirmed}</b><span>{t("suite.noQuote")}</span></div>
              {result.modelVerified > 0 && (
                <div className="metric"><b>{result.modelVerified}</b><span>{t("suite.modelVerified")}</span></div>
              )}
              <div className="metric"><b>{result.vagueRecall}%</b><span>{t("suite.vague")}</span></div>
              <div className="metric"><b>{t("risk.ofTotal", { n: result.casesPassed, total: result.total })}</b><span>{t("suite.passing")}</span></div>
            </div>
            </>
          )}
          <div className="tablewrap">
            <table>
              <thead>
                <tr><th>{t("suite.case")}</th><th>{t("suite.pack")}</th><th>{t("status.confirmed")}</th><th>{t("suite.open")}</th><th>{t("suite.result")}</th></tr>
              </thead>
              <tbody>
                {(result ? result.rows : []).map((row) => (
                  <tr key={row.id} className={row.ok ? "pass" : "fail"}>
                    <td>{row.id}</td><td>{row.pack}</td><td>{row.confirmed}</td><td>{row.open}</td>
                    <td>{row.ok ? t("suite.pass") : row.failures.join("; ")}</td>
                  </tr>
                ))}
                {!result && (
                  <tr><td colSpan={5} className="muted">{t("suite.pressRun")}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
