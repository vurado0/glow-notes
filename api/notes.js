// Vercel Function: speichert alle Notizen als ein JSON-Dokument in Upstash Redis.
// Env-Variablen:
//   NOTES_PASSWORD                        – eigenes Passwort, muss der Client im Header X-Notes-Key mitschicken
//   KV_REST_API_URL / KV_REST_API_TOKEN   – werden automatisch gesetzt, wenn du Upstash Redis
//   (oder UPSTASH_REDIS_REST_URL/_TOKEN)    im Vercel-Dashboard unter "Storage" verbindest
import { createHash, timingSafeEqual } from 'node:crypto';

const DB_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const DB_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const PASS = process.env.NOTES_PASSWORD;
const KEY = 'glow-notes:v1';
const CATS = ['tree', 'hash', 'heap', 'stack', 'queue', 'list', 'graph', 'sort', 'misc'];
const TOMBSTONE_DAYS = 90;

async function redis(cmd) {
  const r = await fetch(DB_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${DB_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).result;
}

const sha = (s) => createHash('sha256').update(String(s)).digest();
const safeEq = (a, b) => timingSafeEqual(sha(a), sha(b));
const stamp = (n) => n.u || n.ts || 0;

function cleanNote(n) {
  if (!n || typeof n.id !== 'string' || typeof n.b !== 'string') return null;
  const c = {
    id: n.id.slice(0, 64),
    t: String(n.t || '').slice(0, 300),
    b: n.b.slice(0, 50000),
    c: CATS.includes(n.c) ? n.c : 'misc',
    pin: !!n.pin,
    ts: +n.ts || Date.now(),
    u: +n.u || +n.ts || Date.now(),
    seen: Math.max(0, +n.seen || 0),
    known: Math.max(0, +n.known || 0),
  };
  if (n.s) c.s = 1;
  return c;
}

function clean(d) {
  const notes = Array.isArray(d?.notes) ? d.notes.slice(0, 5000).map(cleanNote).filter(Boolean) : [];
  const del = {};
  if (d && typeof d.del === 'object' && d.del) {
    for (const [k, v] of Object.entries(d.del).slice(0, 20000)) if (+v) del[String(k).slice(0, 64)] = +v;
  }
  return { notes, del };
}

// Pro Notiz gewinnt die neuere Version (u = zuletzt geändert); Löschungen sind Tombstones.
function merge(a, b) {
  const del = { ...a.del };
  for (const [k, v] of Object.entries(b.del)) if (!(del[k] >= v)) del[k] = v;
  const m = new Map();
  for (const n of [...a.notes, ...b.notes]) {
    const o = m.get(n.id);
    if (!o || stamp(n) > stamp(o)) m.set(n.id, n);
  }
  const notes = [...m.values()].filter((n) => !(del[n.id] >= stamp(n)));
  const cut = Date.now() - TOMBSTONE_DAYS * 864e5;
  for (const k of Object.keys(del)) if (del[k] < cut) delete del[k];
  return { notes, del };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!PASS) return res.status(503).json({ error: 'NOTES_PASSWORD ist in Vercel nicht gesetzt' });
  if (!DB_URL || !DB_TOKEN) return res.status(503).json({ error: 'Kein Upstash Redis mit dem Projekt verbunden' });
  if (!safeEq(req.headers['x-notes-key'] || '', PASS)) return res.status(401).json({ error: 'Falsches Passwort' });

  try {
    const raw = await redis(['GET', KEY]);
    const current = clean(raw ? JSON.parse(raw) : {});

    if (req.method === 'GET') return res.status(200).json(current);

    if (req.method === 'PUT' || req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body;
      const merged = merge(current, clean(body));
      await redis(['SET', KEY, JSON.stringify(merged)]);
      return res.status(200).json(merged);
    }

    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ error: 'Methode nicht erlaubt' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Speicherfehler' });
  }
}
