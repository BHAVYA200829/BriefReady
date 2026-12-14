import React from "react";
import { Link } from "react-router-dom";
import { useLang } from "../context/LangContext.jsx";

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="site-foot">
      <div className="wrap foot-grid">
        <div className="foot-brand">
          <p className="foot-name">BriefReady</p>
          <p className="foot-tag">{t("foot.tag")}</p>
          <p className="foot-proof">{t("foot.proof")}</p>
        </div>
        <div className="foot-col">
          <p className="foot-head">{t("foot.product")}</p>
          <Link to="/review">{t("foot.review")}</Link>
          <Link to="/how-it-works">{t("nav.how")}</Link>
          <Link to="/packs">{t("foot.packs")}</Link>
          <Link to="/faq">{t("nav.faq")}</Link>
          <Link to="/history">{t("nav.myBriefs")}</Link>
        </div>
        <div className="foot-col">
          <p className="foot-head">{t("nav.about")}</p>
          <Link to="/about">{t("foot.aboutTool")}</Link>
          <Link to="/privacy">{t("foot.privacy")}</Link>
          <Link to="/terms">{t("foot.terms")}</Link>
        </div>
      </div>
      <div className="wrap foot-row">
        <span>{t("foot.builtBy")}</span>
        <span className="stamp">v2.0.0</span>
      </div>
    </footer>
  );
}
