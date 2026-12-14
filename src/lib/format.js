export function money(n) {
  if (!isFinite(n)) return "\u20B90";
  if (n >= 100000) {
    const lakh = n / 100000;
    return "\u20B9" + (Number.isInteger(lakh) ? lakh : lakh.toFixed(1)) + " lakh";
  }
  return "\u20B9" + Math.round(n).toLocaleString("en-IN");
}

/* Display-only conversion for foreign clients. The engine always computes
   in rupees; dollars are shown at a fixed $1 = ₹92 and labelled
   approximate wherever they appear, so no one mistakes them for a quote. */
export const USD_RATE = 92;
export function moneyUsd(n) {
  if (!isFinite(n)) return "$0";
  const d = n / USD_RATE;
  if (d >= 100) return "$" + Math.round(d).toLocaleString("en-US");
  return "$" + d.toFixed(2);
}
export function moneyIn(n, currency) {
  return currency === "USD" ? moneyUsd(n) : money(n);
}

const BRANDS = {
  wordpress: "WordPress", shopify: "Shopify", wix: "Wix", squarespace: "Squarespace",
  webflow: "Webflow", react: "React", laravel: "Laravel", php: "PHP", flutter: "Flutter",
  android: "Android", ios: "iOS", html: "HTML", razorpay: "Razorpay"
};

export function titleCase(s) {
  const k = String(s).toLowerCase().trim();
  if (BRANDS[k]) return BRANDS[k];
  return String(s).replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase());
}

export function engine() {
  if (!window.BriefEngine) throw new Error("Engine did not load");
  return window.BriefEngine;
}

export function tests() {
  return window.BriefTests;
}
