import React from "react";
import { useLang } from "../context/LangContext.jsx";

/* How risky is this brief, from the numbers the engine already computed.
 * The meter position is 100 minus the clarity score, and the band comes
 * from that same number. The drivers are shown beside it, so the meter
 * never asks to be trusted on its own. */
export default function RiskMeter({ result }) {
  const { t } = useLang();
  const missing = result.fields.filter((f) => f.status === "missing").length;
  const unclear = result.fields.filter((f) => f.status === "unclear").length;
  const hours = result.risk.highHours;
  const risk = 100 - result.clarity.score;
  const bandKey = risk <= 30 ? "band.low" : risk <= 65 ? "band.medium" : "band.high";
  const cls = risk <= 30 ? "low" : risk <= 65 ? "med" : "high";
  const pos = Math.max(1, Math.min(99, risk));
  return (
    <section className={"risk-meter " + cls} aria-label={t("meter.aria")}>
      <div className="risk-meter-head">
        <p className="eyebrow">{t("meter.aria")}</p>
        <p className="risk-level">{t("meter.level", { band: t(bandKey) })}</p>
      </div>
      <div className="risk-track" role="img" aria-label={t("meter.trackAria", { risk, band: t(bandKey) })}>
        <i className="risk-zone low" aria-hidden="true" />
        <i className="risk-zone med" aria-hidden="true" />
        <i className="risk-zone high" aria-hidden="true" />
        <b className="risk-marker" style={{ left: pos + "%" }} aria-hidden="true" />
      </div>
      <div className="risk-labels" aria-hidden="true"><span>{t("band.low")}</span><span>{t("band.medium")}</span><span>{t("band.high")}</span></div>
      <p className="small muted">
        {t("meter.drivers", { missing, unclear, hours })}
      </p>
    </section>
  );
}
