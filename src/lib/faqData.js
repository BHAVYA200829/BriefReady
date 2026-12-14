/* The FAQ: 24 questions in six groups. The words live in the locale
   dictionaries (faq.q.<id>.q, .a, .keys, .phrases) so every language
   answers in proper sentences, and the ask box matches keywords in
   the language on screen plus English. */
export const FAQ_CATS = ["start", "review", "share", "lang", "account", "privacy"];

export const FAQ_ITEMS = [
  { id: "what", cat: "start", related: ["how", "free"] },
  { id: "how", cat: "start", related: ["packs", "clarity"] },
  { id: "packs", cat: "start", related: ["how", "languages"] },
  { id: "free", cat: "start", related: ["signin", "stored"] },
  { id: "clarity", cat: "review", related: ["confidence", "second"] },
  { id: "confidence", cat: "review", related: ["clarity", "wrong"] },
  { id: "second", cat: "review", related: ["ai", "confidence"] },
  { id: "summary", cat: "review", related: ["pdf", "edit"] },
  { id: "edit", cat: "review", related: ["summary", "reply"] },
  { id: "reply", cat: "review", related: ["followup", "edit"] },
  { id: "pdf", cat: "review", related: ["summary", "share"] },
  { id: "voice", cat: "review", related: ["how", "phone"] },
  { id: "share", cat: "share", related: ["followup", "stored"] },
  { id: "followup", cat: "share", related: ["reply", "share"] },
  { id: "currency", cat: "share", related: ["free", "summary"] },
  { id: "languages", cat: "lang", related: ["hindi", "paper"] },
  { id: "hindi", cat: "lang", related: ["languages", "voice"] },
  { id: "paper", cat: "lang", related: ["languages", "phone"] },
  { id: "phone", cat: "lang", related: ["voice", "signin"] },
  { id: "signin", cat: "account", related: ["save", "free"] },
  { id: "save", cat: "account", related: ["signin", "stored"] },
  { id: "stored", cat: "privacy", related: ["ai", "share"] },
  { id: "ai", cat: "privacy", related: ["second", "stored"] },
  { id: "wrong", cat: "privacy", related: ["confidence", "edit"] }
];
