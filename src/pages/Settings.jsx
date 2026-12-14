import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getSettings, saveSettings } from "../lib/member.js";
import { useLang } from "../context/LangContext.jsx";

function initials(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
}

export default function Settings() {
  const { t } = useLang();
  const { user, loading, apiOk } = useAuth();
  const [rate, setRate] = useState(1200);
  const [tone, setTone] = useState("formal");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    if (!user) return;
    const s = getSettings(user.id);
    setRate(s.rate);
    setTone(s.tone);
  }, [user]);

  function save(e) {
    e.preventDefault();
    if (!user) return;
    saveSettings(user.id, { rate: Number(rate) > 0 ? Number(rate) : 1200, tone });
    setSaved(t("set.saved"));
  }

  if (loading) {
    return <section className="wrap page-head"><h1>{t("set.oneMoment")}</h1></section>;
  }
  if (!apiOk) {
    return (
      <section className="wrap page-head">
        <h1>{t("set.needServer")}</h1>
        <p>{t("set.staticNote")}</p>
        <p style={{ marginTop: 22 }}><Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>{t("set.reviewNoAccount")}</Link></p>
      </section>
    );
  }
  if (!user) {
    return (
      <section className="wrap page-head">
        <h1>{t("set.needAccount")}</h1>
        <p>{t("set.accountNote")}</p>
        <div className="cta-row">
          <Link className="btn primary" to="/login" style={{ textDecoration: "none" }}>{t("nav.signIn")}</Link>
          <Link className="btn" to="/review" style={{ textDecoration: "none" }}>{t("set.reviewNoAccount")}</Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>{t("set.title")}</h1>
          <p>{t("set.sub")}</p>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 60 }}>
        <div className="card settings-profile">
          <span className="settings-avatar" aria-hidden="true">{initials(user.name)}</span>
          <div className="settings-profile-text">
            <p className="settings-profile-name">{user.name}</p>
            <p className="muted small">{user.email}</p>
          </div>
          <Link className="btn" to="/dashboard" style={{ textDecoration: "none" }}>{t("set.backDashboard")}</Link>
        </div>

        <div className="card dash-card" style={{ marginTop: 18 }}>
          <div className="card-body">
            <form onSubmit={save} className="settings-form">
              <div className="settings-grid">
                <div>
                  <label className="mini" htmlFor="set-name">{t("set.yourName")}</label>
                  <input id="set-name" type="text" value={user.name} readOnly aria-readonly="true" />
                  <p className="muted small" style={{ marginTop: 6 }}>{t("set.nameNote")}</p>
                </div>
                <div>
                  <label className="mini" htmlFor="set-email">{t("set.email")}</label>
                  <input id="set-email" type="email" value={user.email} readOnly aria-readonly="true" />
                </div>
                <div>
                  <label className="mini" htmlFor="set-rate">{t("rev.hourlyRate")}</label>
                  <input id="set-rate" type="number" min="100" max="20000" step="100" value={rate} onChange={(e) => setRate(Number(e.target.value) || 1200)} />
                  <p className="muted small" style={{ marginTop: 6 }}>{t("set.rateNote")}</p>
                </div>
                <div>
                  <label className="mini">{t("set.defaultTone")}</label>
                  <div className="tone" role="group" aria-label={t("set.defaultTone")}>
                    {[["formal", t("qs.toneFormal")], ["whatsapp", "WhatsApp"], ["hinglish", "Hinglish"], ["hindi", "हिंदी"]].map(([k, label]) => (
                      <button key={k} type="button" className={tone === k ? "on" : ""} onClick={() => setTone(k)}>{label}</button>
                    ))}
                  </div>
                  <p className="muted small" style={{ marginTop: 6 }}>{t("set.toneNote")}</p>
                </div>
              </div>
              <button className="btn primary settings-save" type="submit">{t("set.save")}</button>
              {saved && <p className="small" role="status">{saved}</p>}
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
