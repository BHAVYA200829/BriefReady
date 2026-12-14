import React from "react";
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal.jsx";
import { useLang } from "../context/LangContext.jsx";

/* Glowing navy and blue cards with icons, in the same style as the
   How it works page. Every word comes from the locale dictionaries. */
const I = ({ d, children }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children || <path d={d} />}</svg>
);
const MsgIcon = () => <I><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1L3 20l1-5.3A8.5 8.5 0 1 1 21 11.5Z" /></I>;
const GuessIcon = () => <I><circle cx="12" cy="12" r="9" /><path d="M9.6 9.6a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1.1.9-1.1 1.8" /><circle cx="12" cy="17" r=".4" fill="currentColor" /></I>;
const BillIcon = () => <I><path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21V3Z" /><path d="M9 8h6M9 12h6" /></I>;
const PasteIcon = () => <I><rect x="6" y="4" width="12" height="17" rx="2" /><path d="M9 4a3 3 0 0 1 6 0" /><path d="M9 11h6M9 15h4" /></I>;
const SplitIcon = () => <I><rect x="3" y="5" width="7.5" height="14" rx="1.5" /><rect x="13.5" y="5" width="7.5" height="14" rx="1.5" /></I>;
const SendIcon = () => <I><path d="M21 3 3 10.5l7 2.5 2.5 7L21 3Z" /><path d="M21 3 10 13" /></I>;
const QuoteIcon = () => <I><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" /><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" /></I>;
const RupeeIcon = () => <I><path d="M6 4h12M6 8.5h12M6 4c6.5 0 8.5 2 8.5 4.5S12.5 13 8.5 13H6l8.5 8" /></I>;
const LangIcon = () => <I><path d="M4 6h8M8 4v2c0 4-2 7-4.5 8.5M5 9c1.5 2.5 4 5.5 7 6.5" /><path d="M13 20l4.5-10L22 20" /><path d="M14.8 16.5h5.4" /></I>;
const ShieldXIcon = () => <I><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3Z" /><path d="M9.5 9.5l5 5M14.5 9.5l-5 5" /></I>;
const GaugeIcon = () => <I><path d="M20 15a8 8 0 1 0-16 0" /><path d="M12 15l3.5-3.5" /><path d="M3.5 19h17" /></I>;
const MonitorIcon = () => <I><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></I>;
const PenIcon = () => <I><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z" /></I>;
const DocIcon = () => <I><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z" /><path d="M14 3v6h6" /><path d="M9 13h6M9 17h6" /></I>;
const VideoIcon = () => <I><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M10 9.5l5 2.5-5 2.5V9.5Z" /></I>;
const SocialIcon = () => <I><circle cx="6" cy="12" r="2.6" /><circle cx="18" cy="6" r="2.6" /><circle cx="18" cy="18" r="2.6" /><path d="M8.3 10.8l7.4-3.6M8.3 13.2l7.4 3.6" /></I>;

const STEPS = [
  { tag: "01", k: "home.step1", ic: <PasteIcon /> },
  { tag: "02", k: "home.step2", ic: <SplitIcon /> },
  { tag: "03", k: "home.step3", ic: <SendIcon /> }
];

const WHY = [
  { k: "home.why1", ic: <MsgIcon /> },
  { k: "home.why2", ic: <GuessIcon /> },
  { k: "home.why3", ic: <BillIcon /> }
];

export default function Home() {
  const { t } = useLang();
  const total = window.BriefTests ? window.BriefTests.FIXTURES.length : 44;

  return (
    <>
      <section className="wrap hero">
        <div className="hero-copy">
          <p className="eyebrow">{t("home.eyebrow")}</p>
          <h1>{t("home.title")}</h1>
          <p className="lead">
{t("home.lead")}
          </p>
          <div className="cta-row">
            <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>{t("foot.review")}</Link>
            <Link className="btn" to="/how-it-works" style={{ textDecoration: "none" }}>{t("nav.how")}</Link>
            <span className="free-pill">{t("home.freePill")}</span>
            <span className="cta-note">{t("home.ctaNote")}</span>
          </div>
          <div className="hero-meta">
            <span><b>0</b> {t("home.meta.invented")}</span>
            <span><b>3</b> {t("home.meta.langsRead")}</span>
            <span><b>5</b> {t("home.meta.packs")}</span>
            <span><b>{total}</b> {t("home.meta.cases")}</span>
          </div>
        </div>
        <aside className="hero-rail" aria-label={t("home.rail.aria")}>
          <p className="label"><span className="live-badge">{t("home.rail.live")}</span> {t("home.rail.label")}</p>
          <p className="said">&ldquo;Build a modern website quickly. We need it live ASAP, budget is flexible.&rdquo;</p>
          <div className="rail-nums">
            <span><b>1</b> {t("home.rail.confirmed")}</span>
            <span><b>3</b> {t("home.rail.unclear")}</span>
            <span><b>8</b> {t("home.rail.missing")}</span>
            <span><b>8</b> {t("home.rail.questions")}</span>
          </div>
          <Link className="btn primary sm" to="/review?example=web" style={{ textDecoration: "none" }}>{t("home.rail.run")} &rarr;</Link>
          <Link to="/review" className="rail-alt">{t("home.rail.try")} &rarr;</Link>
        </aside>
      </section>

      <section className="section">
        <Reveal className="wrap">
          <div className="section-head">
            <h2>{t("home.why.h")}</h2>
            <p>
{t("home.why.p")}
            </p>
          </div>
          <div className="steps">
            {WHY.map(({ k, ic }, i) => (
              <div className="step" key={k}>
                <div className="step-top"><span className="tag">{String(i + 1).padStart(2, "0")}</span><span className="step-ic">{ic}</span></div>
                <h3>{t(k + ".h")}</h3>
                <p>{t(k + ".p")}</p>
              </div>
            ))}
          </div>
          <p className="why-close">
{t("home.whyClose")}
          </p>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="wrap">
          <div className="section-head">
            <h2>{t("home.ex.h")}</h2>
            <p>{t("home.ex.p")}</p>
          </div>
          <div className="example-strip">
            <div>
              <p className="label">{t("home.ex.request")}</p>
              <p className="said">Build a modern website quickly. We need it live ASAP, budget is flexible.</p>
            </div>
            <div className="arrow" aria-hidden="true">
              <svg width="34" height="14" viewBox="0 0 34 14" fill="none">
                <path d="M0 7h31M25 1.5 31.5 7 25 12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <p className="label">{t("home.ex.back")}</p>
              <p className="out">
{t("home.ex.out")}
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="section usp-section">
        <Reveal className="wrap">
          <div className="section-head">
            <h2>{t("home.usp.h")}</h2>
            <p>{t("home.usp.p")}</p>
          </div>
          <div className="grid-3">
            <div className="tile usp">
              <span className="tile-ic"><QuoteIcon /></span>
              <span className="num">01</span>
              <h3>{t("home.usp1.h")}</h3>
              <p>
{t("home.usp1.p")}
              </p>
            </div>
            <div className="tile usp">
              <span className="tile-ic"><RupeeIcon /></span>
              <span className="num">02</span>
              <h3>{t("home.usp2.h")}</h3>
              <p>
{t("home.usp2.p")}
              </p>
            </div>
            <div className="tile usp">
              <span className="tile-ic"><LangIcon /></span>
              <span className="num">03</span>
              <h3>{t("home.usp3.h")}</h3>
              <p>
{t("home.usp3.p")}
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="wrap">
          <div className="section-head">
            <h2>{t("home.steps.h")}</h2>
            <p>{t("home.steps.p")}</p>
          </div>
          <div className="steps">
            {STEPS.map((s) => (
              <div className="step" key={s.tag}>
                <div className="step-top"><span className="tag">{s.tag}</span><span className="step-ic">{s.ic}</span></div>
                <h3>{t(s.k + ".h")}</h3>
                <p>{t(s.k + ".p")}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="wrap">
          <div className="section-head">
            <h2>{t("home.trust.h")}</h2>
            <p>
{t("home.trust.p")}
            </p>
          </div>
          <div className="grid-3">
            <div className="tile"><span className="tile-ic"><QuoteIcon /></span><span className="num">01</span><h3>{t("home.trust1.h")}</h3><p>{t("home.trust1.p")}</p></div>
            <div className="tile"><span className="tile-ic"><ShieldXIcon /></span><span className="num">02</span><h3>{t("home.trust2.h")}</h3><p>{t("home.trust2.p")}</p></div>
            <div className="tile"><span className="tile-ic"><GaugeIcon /></span><span className="num">03</span><h3>{t("home.trust3.h")}</h3><p>{t("home.trust3.p", { total })}</p></div>
          </div>
          <div className="cta-row">
            <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>{t("home.rail.try")}</Link>
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="wrap">
          <div className="section-head">
            <h2>{t("home.packs.h")}</h2>
            <p>{t("home.packs.p")}</p>
          </div>
          <div className="grid-5">
            <Link className="tile" to="/review?pack=web" style={{ textDecoration: "none" }}><span className="tile-ic"><MonitorIcon /></span><h3>{t("pack.web")}</h3><p>{t("home.pack.web")}</p><p className="tile-link">{t("home.pack.try")} &rarr;</p></Link>
            <Link className="tile" to="/review?pack=design" style={{ textDecoration: "none" }}><span className="tile-ic"><PenIcon /></span><h3>{t("pack.design")}</h3><p>{t("home.pack.design")}</p><p className="tile-link">{t("home.pack.try")} &rarr;</p></Link>
            <Link className="tile" to="/review?pack=content" style={{ textDecoration: "none" }}><span className="tile-ic"><DocIcon /></span><h3>{t("pack.content")}</h3><p>{t("home.pack.content")}</p><p className="tile-link">{t("home.pack.try")} &rarr;</p></Link>
            <Link className="tile" to="/review?pack=video" style={{ textDecoration: "none" }}><span className="tile-ic"><VideoIcon /></span><h3>{t("pack.video")}</h3><p>{t("home.pack.video")}</p><p className="tile-link">{t("home.pack.try")} &rarr;</p></Link>
            <Link className="tile" to="/review?pack=social" style={{ textDecoration: "none" }}><span className="tile-ic"><SocialIcon /></span><h3>{t("pack.social")}</h3><p>{t("home.pack.social")}</p><p className="tile-link">{t("home.pack.try")} &rarr;</p></Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
