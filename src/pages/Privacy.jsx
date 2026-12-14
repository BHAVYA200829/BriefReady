import React from "react";
import { useLang } from "../context/LangContext.jsx";

export default function Privacy() {
  const { t } = useLang();
  return (
    <section className="wrap prose">
      <h1 style={{ fontSize: 34 }}>{t("priv.title")}</h1>
      <p className="updated">{t("priv.updated")}</p>

      <p>{t("priv.intro")}</p>

      <h2>{t("priv.s1.h")}</h2>
      <p>{t("priv.s1.p")}</p>

      <h2>{t("priv.s2.h")}</h2>
      <p>{t("priv.s2.p")}</p>
      <p>{t("priv.s2.p2")}</p>

      <h2>{t("priv.s3.h")}</h2>
      <ul>
        <li>{t("priv.s3.li1")}</li>
        <li>{t("priv.s3.li2")}</li>
        <li>{t("priv.s3.li3")}</li>
        <li>{t("priv.s3.li4")}</li>
      </ul>

      <h2>{t("priv.s4.h")}</h2>
      <p>{t("priv.s4.p")}</p>

      <h2>{t("priv.s5.h")}</h2>
      <p>{t("priv.s5.p")}</p>

      <h2>{t("priv.s6.h")}</h2>
      <p>{t("priv.s6.p")}</p>

      <h2>{t("priv.s7.h")}</h2>
      <p>{t("priv.s7.p")}</p>

      <h2>{t("priv.s8.h")}</h2>
      <p>{t("priv.s8.p")}</p>

      <h2>{t("priv.s9.h")}</h2>
      <p>{t("priv.s9.p")}</p>
    </section>
  );
}
