/* A small JSON store. One file, atomic writes, no dependencies.
 * Enough for a project of this size, and easy to inspect. */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const DIR = process.env.DATA_DIR || path.join(__dirname, "..", "..", "data");
const FILE = path.join(DIR, "db.json");
const EMPTY = { users: [], sessions: [], briefs: [] };

let db = null;
let writing = false;
let pending = false;

function ensureDir() {
  if (!fs.existsSync(DIR)) fs.mkdirSync(DIR, { recursive: true });
}

function load() {
  if (db) return db;
  ensureDir();
  if (!fs.existsSync(FILE)) {
    db = JSON.parse(JSON.stringify(EMPTY));
    return db;
  }
  try {
    db = JSON.parse(fs.readFileSync(FILE, "utf8"));
    db.users = db.users || [];
    db.sessions = db.sessions || [];
    db.briefs = db.briefs || [];
  } catch (e) {
    db = JSON.parse(JSON.stringify(EMPTY));
  }
  return db;
}

function flush() {
  if (writing) { pending = true; return; }
  writing = true;
  const body = JSON.stringify(load(), null, 2);
  const tmp = FILE + ".tmp";
  try {
    fs.writeFileSync(tmp, body);
    fs.renameSync(tmp, FILE);
  } catch (e) {
    console.error("store: write failed");
  }
  writing = false;
  if (pending) { pending = false; flush(); }
}

function id() { return crypto.randomBytes(12).toString("hex"); }
function now() { return new Date().toISOString(); }

/* users */
function createUser({ email, name, salt, hash }) {
  const d = load();
  const user = { id: id(), email: email.toLowerCase(), name, salt, hash, createdAt: now() };
  d.users.push(user);
  flush();
  return user;
}
function findUserByEmail(email) {
  return load().users.find((u) => u.email === String(email).toLowerCase()) || null;
}
function findUserById(uid) {
  return load().users.find((u) => u.id === uid) || null;
}

/* sessions */
const SESSION_DAYS = 14;
function createSession(userId) {
  const d = load();
  const token = crypto.randomBytes(24).toString("hex");
  const expiresAt = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  d.sessions.push({ token, userId, expiresAt });
  d.sessions = d.sessions.filter((s) => s.expiresAt > Date.now());
  flush();
  return { token, expiresAt };
}
function getSession(token) {
  if (!token) return null;
  const s = load().sessions.find((x) => x.token === token);
  if (!s || s.expiresAt < Date.now()) return null;
  return s;
}
function deleteSession(token) {
  const d = load();
  d.sessions = d.sessions.filter((s) => s.token !== token);
  flush();
}

/* briefs */
function listBriefs(userId) {
  return load().briefs
    .filter((b) => b.userId === userId)
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
    .map((b) => ({
      id: b.id, title: b.title, pack: b.pack, rate: b.rate,
      createdAt: b.createdAt, updatedAt: b.updatedAt,
      confirmed: b.confirmed, open: b.open, words: b.words,
      clarity: typeof b.clarity === "number" ? b.clarity : null,
      versions: typeof b.versions === "number" ? b.versions : 1,
      followUp: b.followUp || null
    }));
}
function getBrief(userId, briefId) {
  const b = load().briefs.find((x) => x.id === briefId && x.userId === userId);
  return b || null;
}
function saveBrief(userId, payload) {
  const d = load();
  const existing = payload.id ? d.briefs.find((x) => x.id === payload.id && x.userId === userId) : null;
  if (existing) {
    Object.assign(existing, {
      title: payload.title, text: payload.text, pack: payload.pack,
      rate: payload.rate, edits: payload.edits || {}, updatedAt: now(),
      confirmed: payload.confirmed, open: payload.open, words: payload.words,
      clarity: payload.clarity, versions: payload.versions,
      trail: payload.trail || existing.trail || [],
      followUp: payload.followUp !== undefined ? payload.followUp : (existing.followUp || null)
    });
    flush();
    return existing;
  }
  const brief = {
    id: id(), userId,
    title: payload.title, text: payload.text, pack: payload.pack, rate: payload.rate,
    edits: payload.edits || {}, confirmed: payload.confirmed, open: payload.open,
    words: payload.words, clarity: payload.clarity, versions: payload.versions,
    trail: payload.trail || [],
    followUp: payload.followUp || null,
    createdAt: now(), updatedAt: now()
  };
  d.briefs.push(brief);
  flush();
  return brief;
}
/* A follow-up date is a nudge, not new activity: it changes no other
   field and does not move updatedAt, so activity stats stay honest. */
function setFollowUp(userId, briefId, date) {
  const d = load();
  const b = d.briefs.find((x) => x.id === briefId && x.userId === userId);
  if (!b) return null;
  b.followUp = date || null;
  flush();
  return b;
}
function deleteBrief(userId, briefId) {
  const d = load();
  const before = d.briefs.length;
  d.briefs = d.briefs.filter((b) => !(b.id === briefId && b.userId === userId));
  const removed = d.briefs.length < before;
  if (removed) flush();
  return removed;
}

/* Admin demo overview: aggregate counts only. No user rows, no emails,
   no request text, only brief titles, packs and counts. */
function overview() {
  const d = load();
  const recent = d.briefs
    .slice()
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
    .slice(0, 10)
    .map((b) => ({
      id: b.id, title: b.title, pack: b.pack,
      confirmed: b.confirmed, open: b.open, words: b.words,
      updatedAt: b.updatedAt
    }));
  return { users: d.users.length, briefs: d.briefs.length, recent };
}


/* ---------------------------------------------------------------- sharing
 * A share is a read-only snapshot plus two small tables: comments on a
 * field, and an owner on an open decision. Readers need no account. */

function createShare(userId, briefId, expiresInDays) {
  const d = load();
  const brief = d.briefs.find((b) => b.id === briefId && b.userId === userId);
  if (!brief) return null;
  d.shares = d.shares || [];
  const expiresAt = expiresInDays
    ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000).toISOString()
    : null;
  const existing = d.shares.find((x) => x.briefId === briefId && x.userId === userId);
  if (existing) {
    existing.expiresAt = expiresAt;
    flush();
    return existing;
  }
  const share = { token: crypto.randomBytes(9).toString("base64url"), briefId, userId, createdAt: now(), expiresAt };
  d.shares.push(share);
  flush();
  return share;
}

function shareExpired(share) {
  return !!share.expiresAt && new Date(share.expiresAt).getTime() < Date.now();
}
function shareActive(token) {
  const d = load();
  const share = (d.shares || []).find((x) => x.token === token);
  return !!share && !shareExpired(share);
}

function getShare(token) {
  const d = load();
  const share = (d.shares || []).find((x) => x.token === token);
  if (!share) return null;
  if (shareExpired(share)) return { expired: true, share };
  const brief = d.briefs.find((b) => b.id === share.briefId);
  if (!brief) return null;
  return {
    share,
    brief: { title: brief.title, text: brief.text, pack: brief.pack, rate: brief.rate, clarity: brief.clarity },
    comments: (d.comments || []).filter((c) => c.token === token),
    owners: (d.owners || []).filter((o) => o.token === token)
  };
}

function addComment(token, fieldId, text, name) {
  const d = load();
  if (!shareActive(token)) return null;
  d.comments = d.comments || [];
  const comment = {
    id: id(), token, fieldId: String(fieldId || "brief").slice(0, 60),
    text: String(text || "").slice(0, 600),
    name: String(name || "A colleague").slice(0, 40),
    at: now()
  };
  d.comments.push(comment);
  flush();
  return comment;
}

function setOwner(token, fieldId, owner) {
  const d = load();
  if (!shareActive(token)) return null;
  d.owners = d.owners || [];
  const clean = String(owner || "").slice(0, 40);
  d.owners = d.owners.filter((o) => !(o.token === token && o.fieldId === fieldId));
  if (clean) d.owners.push({ token, fieldId, owner: clean, at: now() });
  flush();
  return { fieldId, owner: clean };
}

module.exports = {
  createUser, findUserByEmail, findUserById,
  createSession, getSession, deleteSession,
  listBriefs, getBrief, saveBrief, deleteBrief, setFollowUp,
  createShare, getShare, addComment, setOwner,
  overview,
  SESSION_DAYS
};
