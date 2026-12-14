import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useLang } from "../context/LangContext.jsx";

/* Read-only demo overview: aggregate counts only. No names, emails or
   request text are shown here, and nothing can be changed from this page. */
export default function Admin() {
  const { t, lang } = useLang();
  const { apiOk } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!apiOk) return;
    fetch("/api/admin/overview", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(t("admin.loadFail")))))
      .then((d) => setData(d))
      .catch((e) => setError(e.message || t("admin.loadFail")));
  }, [apiOk]);

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>{t("admin.title")}</h1>
          <p>
{t("admin.sub")}
          </p>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 60 }}>
        {!apiOk && (
          <div className="notice">
{t("admin.staticNote")} (<code>npm start</code>) {t("admin.staticNote2")}
          </div>
        )}
        {apiOk && error && <p className="form-error" role="alert">{error}</p>}
        {apiOk && !data && !error && <p className="muted">{t("admin.loading")}</p>}
        {apiOk && data && (
          <>
            <div className="metrics">
              <div className="metric"><b>{data.users}</b><span>{t("admin.accounts")}</span></div>
              <div className="metric"><b>{data.briefs}</b><span>{t("admin.savedBriefs")}</span></div>
              <div className="metric"><b>{data.recent.length}</b><span>{t("admin.recentListed")}</span></div>
              <div className="metric"><b>{data.packs ? Object.keys(data.packs).length : 5}</b><span>{t("admin.packs")}</span></div>
            </div>
            <div className="card" style={{ marginTop: 18 }}>
              <div className="card-head"><h2>{t("admin.recent")}</h2><span className="meta">{t("admin.titlesOnly")}</span></div>
              <div className="tablewrap" style={{ border: 0, maxHeight: "none" }}>
                <table>
                  <thead>
                    <tr><th>{t("admin.brief")}</th><th>{t("suite.pack")}</th><th>{t("status.confirmed")}</th><th>{t("suite.open")}</th><th>{t("admin.updated")}</th></tr>
                  </thead>
                  <tbody>
                    {data.recent.length === 0 && (
                      <tr><td colSpan={5} className="muted">{t("admin.none")}</td></tr>
                    )}
                    {data.recent.map((b) => (
                      <tr key={b.id}>
                        <td>{b.title}</td>
                        <td>{t("pack." + b.pack)}</td>
                        <td>{b.confirmed}</td>
                        <td>{b.open}</td>
                        <td>{new Date(b.updatedAt).toLocaleDateString({ en: "en-IN", hi: "hi-IN", mr: "mr-IN", bn: "bn-IN", gu: "gu-IN" }[lang] || "en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="muted small" style={{ marginTop: 14 }}>
              {t("admin.foot")}
            </p>
          </>
        )}
        <p style={{ marginTop: 26 }}><Link to="/review">{t("admin.openReview")}</Link></p>
      </section>
    </>
  );
}
