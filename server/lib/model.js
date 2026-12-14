/* Hosted model adapter.
 * When the BRIEFREADY_MODEL_URL and BRIEFREADY_MODEL_API_KEY settings
 * are set, this calls an OpenAI compatible chat completions endpoint and
 * returns field proposals in the same shape as the local proposer:
 * { id, value, quote }. The server runs every proposal through
 * Engine.verifyProposal before it can count as verified, so a hosted
 * model is held to the same quote check as the local proposer.
 * No key is bundled in this repository. Without the two settings the
 * adapter reports itself as not configured and the local proposer is
 * what runs. See docs/MODEL-PROPOSER.md.
 */
"use strict";

const Engine = require("../../public/js/engine.js");

function isConfigured() {
  return Boolean(process.env.BRIEFREADY_MODEL_URL && process.env.BRIEFREADY_MODEL_API_KEY);
}

function modelName() {
  return process.env.BRIEFREADY_MODEL_NAME || "hosted model";
}

function fieldIds(packId) {
  const pack = Engine.PACKS[packId] || Engine.PACKS.web;
  return pack.fields.map((f) => f.id);
}

async function propose(text, packId) {
  const url = process.env.BRIEFREADY_MODEL_URL;
  const key = process.env.BRIEFREADY_MODEL_API_KEY;
  const ids = fieldIds(packId);
  const body = {
    model: modelName(),
    messages: [
      { role: "system", content: "You read a client project request and propose brief fields. Reply with JSON only: an array of objects with id, value and quote. Use only these field ids: " + ids.join(", ") + ". The quote must be an exact substring of the request. The value must come from that quote. Leave out any field the request does not state. Never invent a value." },
      { role: "user", content: String(text || "") }
    ],
    response_format: { type: "json_object" },
    temperature: 0
  };
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000)
  });
  if (!res.ok) throw new Error("hosted model returned " + res.status);
  const data = await res.json();
  const content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  if (!content) throw new Error("hosted model returned no text");
  const parsed = JSON.parse(content);
  const list = Array.isArray(parsed) ? parsed : parsed.proposals;
  if (!Array.isArray(list)) throw new Error("hosted model returned no proposals");
  return list
    .filter((p) => p && p.id && p.value && p.quote)
    .map((p) => ({ id: String(p.id), value: String(p.value), quote: String(p.quote), source: "hosted" }));
}

module.exports = { isConfigured, modelName, propose };
