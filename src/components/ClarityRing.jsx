import React from "react";
import { useLang } from "../context/LangContext.jsx";

/* A ring that fills as the request gets settled.
 * Drawn with strokes only, so it stays crisp and needs no library. */
export default function ClarityRing({ clarity }) {
  const { t } = useLang();
  const score = clarity.score;
  const R = 52;
  const C = 2 * Math.PI * R;
  const dash = (C * score) / 100;
  const band = clarity.band;

  return (
    <div className={"clarity " + band}>
      <div className="clarity-ring">
        <svg viewBox="0 0 140 140" role="img" aria-label={t("clarity.aria", { score })}>
          <circle cx="70" cy="74" r={R} fill="none" stroke="var(--line)" strokeWidth="9" opacity=".55" />
          <circle cx="70" cy="70" r={R} fill="none" stroke="var(--line)" strokeWidth="9" />
          <circle
            cx="70" cy="70" r={R} fill="none"
            stroke="var(--accent)" strokeWidth="9"
            strokeDasharray={dash + " " + C}
            transform="rotate(-90 70 70)"
            className="clarity-arc"
          />
          <circle cx="70" cy="70" r={R - 13} fill="none" stroke="var(--line)" strokeWidth="1" strokeDasharray="2 5" />
        </svg>
        <div className="clarity-num">
          <b>{score}</b>
          <span>{t("clarity.of100")}</span>
        </div>
      </div>
      <div className="clarity-text">
        <span className="eyebrow">{t("clarity.title")}</span>
        <p className="clarity-head">
          {band === "ready" ? t("clarity.ready") : band === "close" ? t("clarity.close") : t("clarity.thin")}
        </p>
        <p className="small muted">
          {t("clarity.sub", { confirmed: clarity.confirmed, total: clarity.total })}
        </p>
      </div>
    </div>
  );
}
