import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getTemplates } from "../lib/member.js";
import { useAuth } from "../context/AuthContext.jsx";

const PACK_LABEL = { web: "Web or app", design: "Design or brand", content: "Content or SEO", video: "Video", social: "Social media" };

/* Starter templates: a vague request, the way a client actually writes
   it. Use template fills it into Review and runs it, so the brief
   starts from something real instead of a blank box. */
const STARTERS = [
  {
    id: "cafe-website", pack: "web", title: "Cafe website",
    desc: "A 5-page website for a cafe, with a menu, photos and a booking form.",
    tags: ["5 pages", "Menu", "Booking form"],
    text: "Hi, need a website for our cafe. Should look warm and welcoming. We need a menu page, photos of the place, and a booking form. Budget around 50,000. Need it live before we open next month. We will send the photos and menu."
  },
  {
    id: "portfolio", pack: "web", title: "Portfolio website",
    desc: "A one-page portfolio for a photographer, with a gallery and a contact form.",
    tags: ["1 page", "Gallery", "Contact form"],
    text: "Need a one-page portfolio website for my photography. Should look clean and minimal. Need a gallery, an about section and a contact form. Budget 25,000. Need it in 3 weeks. I will send the photos."
  },
  {
    id: "logo-brand", pack: "design", title: "Logo and brand kit",
    desc: "A logo with colours and fonts for a new bakery.",
    tags: ["Logo", "Colours", "Fonts"],
    text: "Need a logo and brand identity for our bakery. Should look warm and handmade. We will send photos of the shop. Two rounds of changes are fine. Budget around 35,000. Need it before we open in March."
  },
  {
    id: "blog-posts", pack: "content", title: "Blog articles",
    desc: "Four blog posts, about 1000 words each, in a friendly tone.",
    tags: ["4 posts", "1000 words", "Friendly tone"],
    text: "Need 4 blog posts, about 1000 words each, for our website. Friendly tone. We will send the topic notes. Please share your rate."
  },
  {
    id: "launch-video", pack: "video", title: "Launch video",
    desc: "A 30 second launch video for a skincare brand, for Instagram and YouTube.",
    tags: ["30 seconds", "9:16 and 1:1", "Product shots"],
    text: "Need a 30 second launch video for our skincare brand, for Instagram and YouTube. We will send the product shots. Need 9:16 and 1:1 versions. One round of edits. Budget 45000. Need it before the launch next month."
  },
  {
    id: "linkedin-posts", pack: "social", title: "LinkedIn posts",
    desc: "Eight LinkedIn posts for a coaching business, in a professional tone.",
    tags: ["8 posts", "Professional tone", "Two a week"],
    text: "Need 8 LinkedIn posts for our coaching business, professional tone. We will send the topic list. Budget 20,000. Need two posts a week."
  }
];

export default function Templates() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const mine = useMemo(() => (user ? getTemplates(user.id) : []), [user]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return STARTERS;
    return STARTERS.filter((t) => (t.title + " " + t.desc + " " + (PACK_LABEL[t.pack] || t.pack) + " " + t.tags.join(" ")).toLowerCase().includes(q));
  }, [query]);

  function useStarter(t) {
    navigate("/review", { state: { text: t.text, pack: t.pack } });
  }

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Brief templates</h1>
          <p>Start from a request the way clients actually write it, instead of a blank box.</p>
        </div>
      </section>

      <section className="wrap" aria-label="Brief templates">
        {user && mine.length > 0 && (
          <>
            <h2 className="tpl-sec">Your templates</h2>
            <div className="tpl-grid">
              {mine.map((t) => (
                <article className="tpl-card" key={t.id}>
                  <span className="tpl-pack">{PACK_LABEL[t.pack] || t.pack}</span>
                  <h3>{t.name}</h3>
                  <p>Saved from one of your briefs{t.tone ? ", " + t.tone + " tone" : ""}.</p>
                  <div className="tpl-tags">
                    {(t.questions || []).slice(0, 4).map((q, i) => <span className="tpl-tag" key={i}>{q}</span>)}
                    {(!t.questions || !t.questions.length) && <span className="tpl-tag">No open questions</span>}
                  </div>
                  <div className="btn-row">
                    <button type="button" onClick={() => navigate("/review", { state: { pack: t.pack } })}>Start a brief</button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
        {user && mine.length === 0 && (
          <p className="muted small" style={{ marginTop: 18 }}>No saved templates yet. Save a brief as a template from Your briefs and it will show up here.</p>
        )}
        {!user && (
          <p className="muted small" style={{ marginTop: 18 }}><Link to="/login">Sign in</Link> to see the templates you saved.</p>
        )}

        <h2 className="tpl-sec">Starter templates</h2>
        <div className="tpl-search">
          <label className="sr-only" htmlFor="tpl-search">Search templates</label>
          <input id="tpl-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search templates" autoComplete="off" />
        </div>
        <div className="tpl-grid">
          {shown.map((t) => (
            <article className="tpl-card" key={t.id}>
              <span className="tpl-pack">{PACK_LABEL[t.pack] || t.pack}</span>
              <h3>{t.title}</h3>
              <p>{t.desc}</p>
              <div className="tpl-tags">
                {t.tags.map((tag) => <span className="tpl-tag" key={tag}>{tag}</span>)}
              </div>
              <div className="btn-row">
                <button className="primary" type="button" onClick={() => useStarter(t)}>Use template</button>
              </div>
            </article>
          ))}
        </div>
        {shown.length === 0 && <p className="muted" style={{ marginTop: 16 }}>Nothing matches that search. Try another word, like website, logo or video.</p>}
      </section>
    </>
  );
}
