// ============================================================
// Edge Function: hub  (everything the Staff Hub needs)
//
//   POST { action:"login", username, password }  -> Roblox authorize URL
//   GET  ?code&state     (Roblox Redirect URI)   -> back to the site, signed in
//   POST { action:"me", session }                -> this person's own stats
//   POST { action:"staff", ghToken }             -> console: everyone's stats
//   POST { action:"setstats", ghToken, items }   -> console: save stats
//
// Separate from the LMS "auth" and "progress" functions, which stay untouched.
// StaffCodes is only ever READ. Staff stats live in Firestore: hubStaff/{uid}.
// Deploy with "Verify JWT" turned OFF. New secrets: HUB_FRONTEND_URL, HUB_REPO.
// Temporary, optional: HUB_SKIP_ROBLOX = usernames (comma separated) that may log in
// with just their password while Roblox reviews the redirect. Delete it afterwards.
// ============================================================
const env = (k: string) => Deno.env.get(k) || "";
const SUPABASE_URL = env("SUPABASE_URL");
const SERVICE_KEY  = env("SUPABASE_SERVICE_ROLE_KEY");
const CLIENT_ID     = env("ROBLOX_CLIENT_ID");
const CLIENT_SECRET = env("ROBLOX_CLIENT_SECRET");
const APP_SECRET    = env("APP_SECRET");               // same one as the LMS, so TakeOff opens without a second login
const REDIRECT_URI  = `${SUPABASE_URL}/functions/v1/hub`;
const SITE          = env("HUB_FRONTEND_URL").replace(/\/+$/, "");
const REPO          = env("HUB_REPO").trim();          // "owner/repo"; whoever can push there can edit stats
const SKIP_ROBLOX   = env("HUB_SKIP_ROBLOX").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
const PROJECT_ID    = env("FIREBASE_PROJECT_ID");
const CLIENT_EMAIL  = env("FIREBASE_CLIENT_EMAIL");
const PRIVATE_KEY   = env("FIREBASE_PRIVATE_KEY");

const enc = new TextEncoder();
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { ...CORS, "content-type": "application/json" } });
const go = (path: string) => new Response(null, { status: 302, headers: { Location: SITE + path } });

// ---------- signing ----------
function b64url(b: Uint8Array): string {
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function unb64(s: string): string {
  s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "=";
  return new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
}
const hmacKey = (k: string) => crypto.subtle.importKey("raw", enc.encode(k), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
async function hmac(data: string, k = APP_SECRET): Promise<string> {
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", await hmacKey(k), enc.encode(data))));
}
async function seal(obj: unknown, k = APP_SECRET): Promise<string> {
  const p = b64url(enc.encode(JSON.stringify(obj))); return `${p}.${await hmac(p, k)}`;
}
// Password-only sessions use their own key, so the LMS never accepts one.
const SKIP_KEY = APP_SECRET + ":hub-password-only";
// deno-lint-ignore no-explicit-any
async function openSession(token: string): Promise<any | null> {
  const s = await open(token); if (s) return s;
  const t = await open(token, SKIP_KEY);
  return t && t.pwOnly && SKIP_ROBLOX.includes(String(t.un).toLowerCase()) ? t : null;   // ends as soon as the secret is removed
}
// deno-lint-ignore no-explicit-any
async function open(token: string, k = APP_SECRET): Promise<any | null> {
  const [p, sig] = String(token || "").split(".");
  if (!p || !sig || (await hmac(p, k)) !== sig) return null;
  try { return JSON.parse(unb64(p)); } catch { return null; }
}

// Public display name + headshot. If Roblox is slow or down, login still works with the username.
async function robloxProfile(uid: string): Promise<{ name: string; pic: string }> {
  const get = (u: string) => fetch(u, { signal: AbortSignal.timeout(4000) }).then((r) => r.ok ? r.json() : {}).catch(() => ({}));
  const [u, t] = await Promise.all([
    get(`https://users.roblox.com/v1/users/${encodeURIComponent(uid)}`),
    get(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${encodeURIComponent(uid)}&size=150x150&format=Png&isCircular=false`),
  ]);
  return { name: String(u.displayName || ""), pic: String(t.data?.[0]?.imageUrl || "") };
}

// ---------- login, step 1: username + password ----------
async function login(username: unknown, password: unknown): Promise<Response> {
  if (!username || !password) return json({ error: "Missing credentials" }, 400);
  const url = `${SUPABASE_URL}/rest/v1/StaffCodes?Username=eq.${encodeURIComponent(String(username))}&select=UserID,Username,Password`;
  const rows = await fetch(url, { headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` } })
    .then((r) => r.json()).catch(() => []);
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row || String(row.Password) !== String(password)) return json({ error: "Invalid username or password." }, 401);

  if (SKIP_ROBLOX.includes(String(row.Username).toLowerCase())) {
    const who = await robloxProfile(String(row.UserID));
    return json({ session: await seal({ uid: String(row.UserID), un: row.Username, nick: who.name || row.Username, pic: who.pic, pwOnly: 1, exp: Date.now() + 1000 * 60 * 60 * 8 }, SKIP_KEY) });
  }

  const a = new URL("https://apis.roblox.com/oauth/v1/authorize");
  a.searchParams.set("client_id", CLIENT_ID);
  a.searchParams.set("redirect_uri", REDIRECT_URI);
  a.searchParams.set("scope", "openid profile");
  a.searchParams.set("response_type", "code");
  a.searchParams.set("state", await seal({ hub: 1, u: row.Username, id: String(row.UserID), exp: Date.now() + 120_000 }));
  a.searchParams.set("nonce", crypto.randomUUID());
  return json({ robloxAuthUrl: a.toString() });
}

// ---------- login, step 2: back from Roblox ----------
async function callback(req: Request): Promise<Response> {
  const q = new URL(req.url).searchParams;
  const code = q.get("code"), state = q.get("state");
  if (!code || !state) return go("/index.html?error=auth");
  const d = await open(state);
  if (!d || d.hub !== 1) return go("/index.html?error=state");
  if (Date.now() > d.exp) return go("/index.html?state=expired");

  const tok = await fetch("https://apis.roblox.com/oauth/v1/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "authorization_code", code, client_id: CLIENT_ID, client_secret: CLIENT_SECRET }),
  }).then((r) => r.json()).catch(() => ({}));
  if (!tok.access_token) return go("/index.html?error=token");
  const info = await fetch("https://apis.roblox.com/oauth/v1/userinfo", { headers: { Authorization: `Bearer ${tok.access_token}` } })
    .then((r) => r.json()).catch(() => ({}));
  const sub = String(info.sub || "");
  if (!sub || sub !== String(d.id)) return go("/index.html?error=mismatch");

  const session = await seal({ uid: sub, un: d.u, nick: info.name || info.nickname || d.u, pic: info.picture || "", exp: Date.now() + 1000 * 60 * 60 * 8 });
  return go(`/home.html#session=${session}`);
}

// ---------- Firestore ----------
let tokCache = { value: "", exp: 0 };
async function googleToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (tokCache.value && now < tokCache.exp - 60) return tokCache.value;
  const body = PRIVATE_KEY.replace(/\\[rn]/g, "").replace(/-----(BEGIN|END) [^-]+-----/g, "").replace(/[^A-Za-z0-9+/=]/g, "");
  const key = await crypto.subtle.importKey("pkcs8", Uint8Array.from(atob(body), (c) => c.charCodeAt(0)),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const part = (o: unknown) => b64url(enc.encode(JSON.stringify(o)));
  const input = part({ alg: "RS256", typ: "JWT" }) + "." + part({
    iss: CLIENT_EMAIL, scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600,
  });
  const sig = b64url(new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc.encode(input))));
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${input}.${sig}` }),
  }).then((x) => x.json());
  if (!r.access_token) throw new Error("Firebase sign-in failed");
  tokCache = { value: r.access_token, exp: now + (r.expires_in || 3600) };
  return tokCache.value;
}
const COLL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/hubStaff`;
// "profile" and "stats" are separate fields, so a login can never overwrite stats someone is saving.
// deno-lint-ignore no-explicit-any
const field = (doc: any, k: string) => { try { return JSON.parse(doc?.fields?.[k]?.stringValue || "null"); } catch { return null; } };
async function put(uid: string, k: "profile" | "stats", value: unknown) {
  const r = await fetch(`${COLL}/${uid}?updateMask.fieldPaths=${k}`, {
    method: "PATCH", headers: { Authorization: `Bearer ${await googleToken()}`, "content-type": "application/json" },
    body: JSON.stringify({ fields: { [k]: { stringValue: JSON.stringify(value) } } }),
  });
  if (!r.ok) throw new Error(`Firebase save failed (${r.status})`);
  return await r.json();
}

// ---------- console access: must be able to push to HUB_REPO ----------
async function adminError(token: unknown): Promise<string> {
  if (!/^[\w.-]+\/[\w.-]+$/.test(REPO)) return "HUB_REPO is not set in Supabase";
  if (!token) return "Add your GitHub token in Publishing & Settings";
  const r = await fetch(`https://api.github.com/repos/${REPO}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "staff-hub" },
  }).catch(() => null);
  if (!r) return "Could not reach GitHub";
  if (!r.ok) return `GitHub refused that token (${r.status})`;
  const p = (await r.json()).permissions || {};
  return p.push || p.admin || p.maintain ? "" : "That GitHub account can't edit this site";
}
const num = (v: unknown) => { if (v === "" || v == null) return ""; const n = Number(v); return Number.isFinite(n) && n >= 0 && n < 1e6 ? n : ""; };

// ---------- router ----------
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    if (req.method === "GET") return await callback(req);
    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
    const b = await req.json().catch(() => ({}));

    if (b.action === "login") return await login(b.username, b.password);

    if (b.action === "me") {
      const s = await openSession(b.session);
      if (!s || !/^\d{1,20}$/.test(String(s.uid)) || Date.now() > s.exp) return json({ ok: false, error: "session" }, 401);
      const doc = await put(String(s.uid), "profile", { name: s.nick || s.un || "", username: s.un || "", seen: Date.now() });
      return json({ ok: true, stats: field(doc, "stats") });
    }

    if (b.action === "staff" || b.action === "setstats") {
      const err = await adminError(b.ghToken);
      if (err) return json({ ok: false, error: err }, 401);

      if (b.action === "setstats") {
        const items = (Array.isArray(b.items) ? b.items : []).slice(0, 300);
        for (const i of items) {
          const uid = String(i.uid || "");
          if (!/^\d{1,20}$/.test(uid)) return json({ ok: false, error: "A Roblox user ID must be a number" }, 400);
          await put(uid, "stats", { shiftsDone: num(i.shiftsDone), shiftsAssigned: num(i.shiftsAssigned), hours: num(i.hours), hoursTarget: num(i.hoursTarget), updated: Date.now() });
        }
        return json({ ok: true });
      }

      const staff = []; let page = "";
      for (let n = 0; n < 50; n++) {
        const r = await fetch(`${COLL}?pageSize=300${page ? "&pageToken=" + encodeURIComponent(page) : ""}`, { headers: { Authorization: `Bearer ${await googleToken()}` } });
        if (!r.ok) throw new Error(`Firebase read failed (${r.status})`);
        const j = await r.json();
        for (const d of j.documents || []) staff.push({ uid: String(d.name).split("/").pop(), ...(field(d, "profile") || {}), stats: field(d, "stats") });
        page = j.nextPageToken || ""; if (!page) break;
      }
      return json({ ok: true, staff });
    }
    return json({ ok: false, error: "Unknown action" }, 400);
  } catch (e) {
    console.error(e);
    return req.method === "GET" ? go("/index.html?error=token") : json({ ok: false, error: e instanceof Error ? e.message : "Server error" }, 500);
  }
});
