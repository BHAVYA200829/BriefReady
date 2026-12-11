import React, { useEffect, useRef, useState } from "react";
import { moneyIn, USD_RATE } from "../lib/format.js";
import { getSettings } from "../lib/member.js";
import { useAuth } from "../context/AuthContext.jsx";

/* Hours times your hourly rate, with an optional revision buffer.
   Defaults match the worked example: 40 hours at 1,200 an hour,
   a 10 percent buffer, and a total of 52,800. */
const BUFFER_RATE = 0.1;

export default function Calculator() {
  const { user } = useAuth();
  const [hours, setHours] = useState(40);
  const [rate, setRate] = useState(1200);
  const [bufferOn, setBufferOn] = useState(true);
  const [currency, setCurrency] = useState("INR");
  const [toast, setToast] = useState("");
  const rateFromSettings = useRef(false);
  const toastTimer = useRef(null);

  useEffect(() => {
    if (user && !rateFromSettings.current) {
      rateFromSettings.current = true;
      setRate(getSettings(user.id).rate);
    }
  }, [user]);

  const h = Math.max(0, Number(hours) || 0);
  const r = Math.max(0, Number(rate) || 0);
  const subtotal = h * r;
  const buffer = bufferOn ? Math.round(subtotal * BUFFER_RATE) : 0;
  const total = subtotal + buffer;

  function say(msg) {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2200);
  }

  function copyQuote() {
    const line = "Quote: " + h + " hours at " + moneyIn(r, currency) + " per hour = " + moneyIn(total, currency) +
      (bufferOn ? " (includes 10% revision buffer)" : "");
    const done = () => say("Quote copied");
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(line).then(done, () => say("Copy did not work, select the total instead."));
    } else {
      say("Copy did not work in this browser, select the total instead.");
    }
  }

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Rate calculator</h1>
          <p>Hours times your hourly rate, with a revision buffer if you want one. The number is yours to quote.</p>
        </div>
      </section>

      <section className="wrap calc" aria-label="Rate calculator">
        <div className="calc-card">
          <p className="calc-kicker">Your numbers</p>
          <div className="calc-field">
            <label htmlFor="calc-hours">Hours</label>
            <input id="calc-hours" type="number" min="0" step="1" value={hours} onChange={(e) => setHours(e.target.value)} />
          </div>
          <div className="calc-field">
            <label htmlFor="calc-rate">Your hourly rate</label>
            <input id="calc-rate" type="number" min="0" step="1" value={rate} onChange={(e) => setRate(e.target.value)} />
          </div>
          <label className="calc-check" htmlFor="calc-buffer">
            <input id="calc-buffer" type="checkbox" checked={bufferOn} onChange={(e) => setBufferOn(e.target.checked)} />
            Add revision buffer (10%)
          </label>
          <div className="tone" role="group" aria-label="Currency">
            <button type="button" className={currency === "INR" ? "on" : ""} onClick={() => setCurrency("INR")}>&#8377; INR</button>
            <button type="button" className={currency === "USD" ? "on" : ""} onClick={() => setCurrency("USD")}>$ USD</button>
          </div>
        </div>

        <div className="calc-card" aria-live="polite">
          <p className="calc-kicker">Your quote</p>
          <div className="calc-row"><span>Hours</span><span>{h}</span></div>
          <div className="calc-row"><span>Rate</span><span>{moneyIn(r, currency)} per hour</span></div>
          <div className="calc-row"><span>Subtotal</span><span>{moneyIn(subtotal, currency)}</span></div>
          {bufferOn && <div className="calc-row"><span>Buffer (10%)</span><span>{moneyIn(buffer, currency)}</span></div>}
          <div className="calc-row total"><span>Total</span><span>{moneyIn(total, currency)}</span></div>
          <div style={{ marginTop: 14 }}>
            <button className="primary calc-copy" type="button" onClick={copyQuote}>Copy quote</button>
          </div>
          {currency === "USD" && <p className="calc-note">At $1 = &#8377;{USD_RATE}, approximate.</p>}
        </div>
      </section>

      <div className={"toast" + (toast ? " show" : "")} role="status" aria-live="polite">{toast}</div>
    </>
  );
}
