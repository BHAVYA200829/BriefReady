import React from "react";
import { useLang } from "../context/LangContext.jsx";

export default function Terms() {
  const { t } = useLang();
  return (
    <section className="wrap prose">
      <h1 style={{ fontSize: 34 }}>{t("terms.title")}</h1>
      <p className="updated">{t("terms.updated")}</p>

      <p>{t("terms.intro")}</p>

      <h2>{t("terms.s1.h")}</h2>
      <p>{t("terms.s1.p")}</p>

      <h2>{t("terms.s2.h")}</h2>
      <ul>
        <li>{t("terms.s2.li1")}</li>
        <li>{t("terms.s2.li2")}</li>
        <li>{t("terms.s2.li3")}</li>
        <li>{t("terms.s2.li4")}</li>
      </ul>

      <h2>{t("terms.s3.h")}</h2>
      <p>{t("terms.s3.p")}</p>

      <h2>{t("terms.s4.h")}</h2>
      <p>{t("terms.s4.p")}</p>
      <p>{t("terms.s4.p2")}</p>

      <h2>{t("terms.s5.h")}</h2>
      <p>{t("terms.s5.p")}</p>

      <h2>{t("terms.s6.h")}</h2>
      <p>{t("terms.s6.p")}</p>

      <h2>{t("terms.s7.h")}</h2>
      <p>{t("terms.s7.p")}</p>

      <h2>{t("terms.s8.h")}</h2>
      <p>{t("terms.s8.p")}</p>

      <h2>{t("terms.s9.h")}</h2>
      <p>{t("terms.s9.p")}</p>
    </section>
  );
}
