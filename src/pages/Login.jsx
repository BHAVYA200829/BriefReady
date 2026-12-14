import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useLang } from "../context/LangContext.jsx";
import lampCss from "../lamp.css?raw";

/* Sign-up / sign-in page IS the lamp page (Lamp_v3_Creature_Lean_on_Card),
   full same: creature, lamp, pull interaction, lean-on-card animation.
   Only the branding changed to BriefReady (name, logo, card wording).
   The old login design is gone completely. The form inside is wired to
   the real BriefReady server auth in public/js/lamp-login.js. */
export default function Login() {
  const { t, dict, enDict } = useLang();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate("/history", { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    const style = document.createElement("style");
    style.id = "lamp-css";
    style.textContent = lampCss;
    document.head.appendChild(style);
    document.body.classList.add("light-off");

    /* The lamp script reads its words from here, so the sign-in card
       follows the site language like every other page. */
    window.__BR_LANG = { dict, enDict };
    const scripts = [];
    let cancelled = false;
    function load(src) {
      return new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = src;
        s.async = false;
        s.onload = resolve;
        s.onerror = () => reject(new Error("Could not load " + src));
        scripts.push(s);
        document.body.appendChild(s);
      });
    }
    load("/js/three-r149.js")
      .then(() => (cancelled ? null : load("/js/lamp-login.js")))
      .catch(() => {
        /* No 3D available: the lamp script's own fallback turns the
           light on after a short delay, so the page stays usable. */
      });

    return () => {
      cancelled = true;
      if (window.__lampDispose) window.__lampDispose();
      style.remove();
      scripts.forEach((s) => s.remove());
      document.body.classList.remove("light-on", "light-off");
    };
  }, [dict, enDict]);

  return (
    <div id="page">
      <div className="topbar">
        <img className="lamp-logo" src="/assets/logo.png" alt="BriefReady logo" />
        <span className="brand">BriefReady</span>
        <span>{t("login.tagline")}</span>
      </div>

      <div className="scene">
        <div className="stage" id="stage">
          <div className="glow"></div>
          <div className="cone"></div>
          <div className="floorline"></div>
          <div className="floor-light"></div>

          <div className="lamp" id="lamp">
            <div className="shade"></div>
            <div className="bulb"></div>
            <div className="pole"></div>
            <div className="base"></div>
          </div>

          <div id="pull" title={t("login.pull")}>
            <svg id="ropeSvg" viewBox="0 0 120 190">
              <path id="ropePath" d="" stroke="#d8c391" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              <circle id="bead" r="7.5" fill="#c99a4a" stroke="#8a6420" strokeWidth="1.4" />
              <rect id="tip" x="-5" y="0" width="10" height="17" rx="4.5" fill="#f2ead8" stroke="#b9ac8e" strokeWidth="1" />
            </svg>
          </div>

          <div id="creatureShadow"></div>
          <div id="gl"></div>
        </div>

        <div className="card" id="card">
          <h1 id="formTitle">{t("login.welcome")}<br /><span className="soft">{t("login.signInTo")}</span></h1>
          <p className="sub" id="formSub">{t("login.sub")}</p>

          <form id="authForm" noValidate>
            <div className="hidden" id="nameWrap">
              <label htmlFor="name">{t("set.yourName")}</label>
              <input id="name" type="text" autoComplete="name" placeholder={t("login.namePh")} />
            </div>
            <div>
              <label htmlFor="email">{t("set.email")}</label>
              <input id="email" type="email" autoComplete="email" placeholder="bhavya@example.com" />
            </div>
            <div>
              <label htmlFor="password">{t("login.password")}</label>
              <input id="password" type="password" autoComplete="current-password" placeholder={t("login.passwordPh")} />
            </div>
            <div className="err" id="formErr"></div>
            <button className="submit" id="submitBtn" type="submit">{t("login.logIn")}</button>
          </form>

          <div className="rowline">{t("login.or")}</div>
          <p className="alt" id="altLine">{t("login.noAccount")} <a id="switchLink">{t("login.createOne")}</a></p>
          <p className="status" id="formStatus"></p>
        </div>
      </div>

      <p className="lamp-hint">{t("login.hint")}</p>

      <p className="lamp-guest">
        <Link to="/review">{t("login.continueGuest")} &rarr;</Link>
      </p>
    </div>
  );
}
