import React, { createContext, useContext, useEffect, useState } from "react";
import en from "../lib/locales/en.js";
import hi from "../lib/locales/hi.js";
import mr from "../lib/locales/mr.js";
import bn from "../lib/locales/bn.js";
import gu from "../lib/locales/gu.js";

/* The whole site in five languages. Picking one puts every page, the
   review results, the FAQ answers and the PDF in that language. Quotes
   from the client's own request stay verbatim in every language, that
   is the product's promise. */
export const LANGS = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "mr", label: "मराठी" },
  { code: "bn", label: "বাংলা" },
  { code: "gu", label: "ગુજરાતી" }
];

const DICTS = { en, hi, mr, bn, gu };
const KEY = "br-lang";
const Ctx = createContext({ lang: "en", setLang: () => {}, t: (k) => k });

function firstLang() {
  try {
    const saved = localStorage.getItem(KEY);
    if (DICTS[saved]) return saved;
  } catch (e) { /* private mode */ }
  return "en";
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(firstLang);

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
    try { localStorage.setItem(KEY, lang); } catch (e) { /* ignore */ }
  }, [lang]);

  const t = (key, vars) => {
    let s = (DICTS[lang] && DICTS[lang][key]) || en[key] || key;
    if (vars) {
      for (const k in vars) s = s.split("{" + k + "}").join(String(vars[k]));
    }
    return s;
  };

  return <Ctx.Provider value={{ lang, setLang, t, dict: DICTS[lang] || en, enDict: en }}>{children}</Ctx.Provider>;
}

export function useLang() { return useContext(Ctx); }
