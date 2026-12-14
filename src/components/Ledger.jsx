import React, { useState } from "react";
import { useLang } from "../context/LangContext.jsx";

export default function Ledger({ ledger }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="ledger">
        <span className="dot" aria-hidden="true" />
        <span><b>{ledger.proposed}</b> {ledger.proposed === 1 ? t("ledger.phrase") : t("ledger.phrases")}</span>
        <span className="sep">|</span>
        <span><b>{ledger.fields}</b> {t("ledger.fields")}</span>
        <span className="sep">|</span>
        <span><b>{ledger.verified}</b> {t("ledger.verified")}</span>
        <span className="sep">|</span>
        <span><b>{ledger.rejected.length}</b> {t("ledger.rejected")}</span>
        <button className="ghost sm" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          {t("ledger.whatRejected")}
        </button>
      </div>
      {ledger.modelProposed > 0 && (
        <p className="small muted" style={{ marginTop: 6 }}>
          {t("ledger.model", {
            proposed: ledger.modelProposed,
            verified: ledger.modelVerified,
            rejected: ledger.modelRejected ? ledger.modelRejected.length : 0
          })}
        </p>
      )}
      {open && (
        <div className="card" style={{ marginBottom: 22 }}>
          <div className="card-body">
            {ledger.rejected.length === 0 ? (
              <p className="muted small">{t("ledger.none")}</p>
            ) : (
              ledger.rejected.map((r, i) => (
                <div className="reject" key={i}>
                  <code>{r.quote}</code>
                  <span>{r.reason}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </>
  );
}
