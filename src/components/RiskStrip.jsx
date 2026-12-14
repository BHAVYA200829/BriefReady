import React from "react";
import { moneyIn, USD_RATE } from "../lib/format.js";
import { useLang } from "../context/LangContext.jsx";

export default function RiskStrip({ risk, confirmed, total, language, currency }) {
  const { t } = useLang();
  /* Exposure is a number the user may act on, so it is shown exactly as
     computed, at once. The old count-up animation made the same input
     read 280 h, then 246 h, then 228 h while it was still animating. */
  const hoursHigh = risk.highHours;
  const hoursLow = risk.lowHours;
  const openCount = risk.openCount;
  const confirmedCount = confirmed;
  const pct = risk.highHours ? Math.max(6, Math.min(100, (risk.lowHours / risk.highHours) * 100)) : 4;
  return (
    <section className="risk" aria-label={t("risk.aria")}>
      <div>
        <p className="eyebrow" style={{ marginBottom: 8 }}>{t("risk.eyebrow")}</p>
        <p className="big">{moneyIn(risk.lowMoney, currency)} {t("risk.to")} {moneyIn(risk.highMoney, currency)}</p>
        <p className="sub">
          {t("risk.sub", { low: hoursLow, high: hoursHigh, rate: moneyIn(risk.rate, currency) })}
          {currency === "USD" ? " ($1 = ₹" + USD_RATE + ", " + t("risk.approx") + ")" : ""}
        </p>
        <div className="riskbar"><i style={{ width: pct + "%" }} /></div>
        <div className="risk-legend"><span>{t("risk.cheapest")}</span><span>{t("risk.priciest")}</span></div>
      </div>
      <div className="risk-right">
        <div className="stat"><b>{openCount}</b><span>{t("risk.open")}</span></div>
        <div className="stat"><b>{t("risk.ofTotal", { n: confirmedCount, total })}</b><span>{t("risk.confirmedLines")}</span></div>
        {language && (
          <div className="stat">
            <b className="lang-name">{t("langName." + language.code)}</b>
            <span>{t("risk.readFrom")}</span>
          </div>
        )}
      </div>
    </section>
  );
}
