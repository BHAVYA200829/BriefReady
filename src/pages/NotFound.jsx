import React from "react";
import { Link } from "react-router-dom";
import { useLang } from "../context/LangContext.jsx";

export default function NotFound() {
  const { t } = useLang();
  return (
    <section className="wrap page-head">
      <h1>{t("nf.title")}</h1>
      <p>{t("nf.body")}</p>
      <p style={{ marginTop: 22, display: "flex", gap: 10, flexWrap: "wrap" }}>
        <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>{t("nf.review")}</Link>
        <Link className="btn" to="/" style={{ textDecoration: "none" }}>{t("nf.back")}</Link>
      </p>
    </section>
  );
}
