import React from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useLang, LANGS } from "../context/LangContext.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

export default function Header() {
  const { user, loading, apiOk, logout } = useAuth();
  const { lang, setLang, t } = useLang();
  const navigate = useNavigate();
  return (
    <header className="site-head">
      <div className="wrap head-row">
        <Link className="brand" to="/" aria-label={t("brand.home")}>
          <img src="/assets/logo.png" alt="BriefReady logo" width="42" height="42" className="brand-logo" />
          <span className="brand-text">
            <span className="brand-name">BriefReady</span>
            <span className="brand-tag">{t("brand.tag")}</span>
          </span>
        </Link>
        <nav className="nav">
          <NavLink to="/review">{t("nav.review")}</NavLink>
          <NavLink to="/how-it-works" className="hide-xs">{t("nav.how")}</NavLink>
          <NavLink to="/packs" className="hide-sm">{t("nav.packs")}</NavLink>
          <NavLink to="/faq" className="hide-sm">{t("nav.faq")}</NavLink>
          <NavLink to="/about" className="hide-sm">{t("nav.about")}</NavLink>
          {!loading && user && <NavLink to="/dashboard" className="hide-sm">{t("nav.dashboard")}</NavLink>}
          {!loading && user && <NavLink to="/history" className="hide-sm">{t("nav.myBriefs")}</NavLink>}
          {!loading && user && <span className="nav-user" title={user.email}>{user.name}</span>}
          {!loading && user && <button className="nav-signout" type="button" onClick={() => { logout(); navigate("/"); }}>{t("nav.signOut")}</button>}
          {!loading && apiOk && !user && <NavLink to="/login" className="nav-signin">{t("nav.signIn")}</NavLink>}
          <label className="lang-pick">
            <span className="sr-only">{t("lang.label")}</span>
            <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label={t("lang.label")}>
              {LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </label>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
