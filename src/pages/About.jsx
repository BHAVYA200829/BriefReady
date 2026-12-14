import React from "react";
import { Link } from "react-router-dom";
import { useLang } from "../context/LangContext.jsx";

/* The About page says what Round 3 actually shipped, nothing more.
   Glowing cards with icons, same navy and blue style as How it works. */
const ICONS = [
  <svg key="a" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" /></svg>,
  <svg key="b" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 14a8 8 0 1 1 16 0" /><path d="M12 14l4-4" /><path d="M2.5 20h19" /></svg>,
  <svg key="c" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3.5h8L19 8v12.5H6z" /><path d="M14 3.5V8h5" /><path d="M9 13h6M9 16.5h4" /></svg>,
  <svg key="d" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v11M7.5 10.5 12 15l4.5-4.5" /><path d="M4 17v3.5h16V17" /></svg>,
  <svg key="e" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10v4h3l7 5V5l-7 5H4Z" /><path d="M17.5 9a4.5 4.5 0 0 1 0 6" /></svg>,
  <svg key="f" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>
];

export default function About() {
  const { t } = useLang();
  const cards = [1, 2, 3, 4, 5, 6];
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>{t("about.title")}</h1>
          <p>{t("about.intro")}</p>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 60 }}>
        <article className="how-card about-wide">
          <span className="how-ic" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 3v5h-5" /><path d="M4 12a8 8 0 1 0 2.3 5.6" /><path d="M4 21v-5h5" /></svg>
          </span>
          <h2>{t("about.changed.h")}</h2>
          <p>{t("about.changed.p")}</p>
        </article>

        <div className="how-grid" style={{ marginTop: 18 }}>
          {cards.map((n, i) => (
            <article className="how-card" key={n}>
              <span className="stage-num" aria-hidden="true">{"0" + n}</span>
              <span className="how-ic" aria-hidden="true">{ICONS[i]}</span>
              <h3>{t("about.c" + n + ".h")}</h3>
              <p>{t("about.c" + n + ".p")}</p>
            </article>
          ))}
        </div>

        <article className="how-card about-wide">
          <span className="how-ic" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3Z" /><path d="M9 12l2 2 4-4" /></svg>
          </span>
          <h2>{t("about.check.h")}</h2>
          <p>{t("about.check.p")}</p>
        </article>

        <p className="how-cta">
          <Link className="btn primary how-cta-btn" to="/review" style={{ textDecoration: "none" }}>{t("about.cta")}</Link>
        </p>
      </section>
    </>
  );
}
