/* Staff Hub shared code: session, header, content loading. Each page calls Hub.start(tab, render). */
const Hub = (() => {
  const API = "https://mhnzmjprbktbijjrwfnj.supabase.co/functions/v1/hub";
  const LOGIN = "index.html";
  const TABS = [["home","Home","home.html"],["work","My Work","my-work.html"],["takeoff","TakeOff",""],["news","News","news.html"],["airline","Our Airline","our-airline.html"],["travel","Travel","travel.html"]];
  const AIRPORTS = { ORD:["Chicago",41.98,-87.90], DEN:["Denver",39.86,-104.67], IAH:["Houston",29.98,-95.34], EWR:["Newark",40.69,-74.17], IAD:["Washington",38.95,-77.46], SFO:["San Francisco",37.62,-122.38], LAX:["Los Angeles",33.94,-118.41] };
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const store = { get(k, d){ try{ const v = JSON.parse(localStorage.getItem("hub_" + k)); return v ?? d; }catch(e){ return d; } }, set(k, v){ try{ localStorage.setItem("hub_" + k, JSON.stringify(v)); }catch(e){} } };

  const svg = (vb, body, cls = "") => `<svg class="${cls}" viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const ICON = {
    home: svg("0 0 27 25", `<path d="M13.5 1 1 12.2l1.7 1.9L13.5 4.6l10.8 9.5 1.7-1.9-4-3.6V2.8h-3.4v2.8z" fill="currentColor" stroke="none"/><path d="M4.7 14.5 13.5 6.8l8.8 7.7V24h-6.4v-6.6h-4.8V24H4.7z" fill="currentColor" stroke="none"/>`),
    search: svg("0 0 24 24", `<circle cx="10.5" cy="10.5" r="8"/><path d="m16.5 16.5 6 6"/>`),
    bell: svg("0 0 24 26", `<path d="M12 1.5a2 2 0 0 0-2 2v.6C6.600 5 4.500 7.900 4.500 11.500v6L2 20.500v1h20v-1l-2.500-3v-6C19.500 7.900 17.400 5 14 4.100v-.6a2 2 0 0 0-2-2zM9 23a3 3 0 0 0 6 0z" fill="currentColor" stroke="none"/>`, "bell"),
    caret: svg("0 0 17 9", `<path d="M0 0h17L8.500 9z" fill="currentColor" stroke="none"/>`, "caret"),
    x: svg("0 0 24 24", `<circle cx="12" cy="12" r="10.500" stroke-width="1.800"/><path d="m8 8 8 8M16 8l-8 8" stroke-width="1.800"/>`, "x"),
    person: svg("0 0 32 32", `<circle cx="16" cy="12" r="6.500" fill="#9a9a9a" stroke="none"/><path d="M3.500 30c0-7.500 5.500-10.500 12.500-10.500S28.500 22.500 28.500 30z" fill="#9a9a9a" stroke="none"/>`),
    heart: svg("0 0 24 24", `<path d="M12 22S1.500 15 1.500 8.300C1.500 4.800 4.100 2.500 7 2.500c2.200 0 4 1.200 5 3 1-1.800 2.800-3 5-3 2.900 0 5.500 2.300 5.500 5.800C22.500 15 12 22 12 22z" fill="currentColor" stroke="none"/>`),
    apps: svg("0 0 24 24", [1,9.5,18].map(y => [1,9.5,18].map(x => `<rect x="${x}" y="${y}" width="5.500" height="5.500" fill="currentColor" stroke="none"/>`).join("")).join("")),
    mark: svg("0 0 24 28", `<path d="M4 2h16v23.500l-8-8-8 8z" stroke-linejoin="miter" stroke-width="2"/>`),
    right: svg("0 0 24 24", `<path d="m8 3 9 9-9 9" stroke-width="3"/>`), left: svg("0 0 24 24", `<path d="m16 3-9 9 9 9" stroke-width="3"/>`),
    up: svg("0 0 32 18", `<path d="m3 15.500 13-13 13 13" stroke-width="3.400"/>`), down: svg("0 0 32 18", `<path d="m3 2.500 13 13 13-13" stroke-width="3.400"/>`),
    info: svg("0 0 24 24", `<circle cx="12" cy="12" r="10.500" stroke-width="1.900"/><path d="M12 11v6.500" stroke-width="2.300"/><circle cx="12" cy="7" r="1.500" fill="currentColor" stroke="none"/>`),
    infoFill: svg("0 0 24 24", `<circle cx="12" cy="12" r="12" fill="#fff" stroke="none"/><path d="M12 11v6.500" stroke="#000" stroke-width="2.300"/><circle cx="12" cy="7" r="1.500" fill="#000" stroke="none"/>`),
    plane: svg("0 0 28 28", `<path d="M27 14c0-1.300-1.700-2-3.500-2h-6L10.500 1.500H7.800L11 12H5.500L3 8.800H1L2.300 14 1 19.200h2L5.500 16H11L7.800 26.500h2.700L17.500 16h6c1.800 0 3.500-.7 3.500-2z" fill="currentColor" stroke="none"/>`),
    cap: svg("0 0 24 24", `<path d="M12 4 1 9.500 12 15l11-5.500z"/><path d="M5.500 12v5c2 2 4 3 6.500 3s4.500-1 6.500-3v-5"/>`),
    gear: svg("0 0 24 24", `<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>`),
    sun: svg("0 0 32 32", `<circle cx="16" cy="16" r="6.500" fill="currentColor" stroke="none"/><path d="M16 2v4M16 26v4M2 16h4M26 16h4M6 6l3 3M23 23l3 3M26 6l-3 3M9 23l-3 3"/>`, "wx"),
    moon: svg("0 0 32 32", `<path d="M25 20A11 11 0 0 1 12 6a11 11 0 1 0 13 14z" fill="currentColor" stroke="none"/>`, "wx"),
    partly: svg("0 0 32 32", `<path d="M19 2v3.500M9.500 5l2 2.800M28.500 5l-2 2.800M31 14h-2.800" stroke-width="1.800"/><circle cx="19.500" cy="13" r="6" fill="currentColor" stroke="#000" stroke-width="1.500"/><path d="M8 29a6.500 6.500 0 0 1-.5-13 8 8 0 0 1 14.800 2A5.600 5.600 0 0 1 22 29z" fill="currentColor" stroke="#000" stroke-width="1.500"/>`, "wx"),
    cloud: svg("0 0 32 32", `<path d="M8.500 26a6.500 6.500 0 0 1-.5-13 9 9 0 0 1 17 2.500A5.300 5.300 0 0 1 24.500 26z" fill="currentColor" stroke="none"/>`, "wx"),
    rain: svg("0 0 32 32", `<path d="M8.500 20a6 6 0 0 1-.5-12 8.500 8.500 0 0 1 16.500 2.300A5 5 0 0 1 24 20z" fill="currentColor" stroke="none"/><path d="m10 24-1.500 4M17 24l-1.500 4M24 24l-1.500 4"/>`, "wx"),
    snow: svg("0 0 32 32", `<path d="M8.500 20a6 6 0 0 1-.5-12 8.500 8.500 0 0 1 16.500 2.300A5 5 0 0 1 24 20z" fill="currentColor" stroke="none"/><path d="M10 25h.01M17 25h.01M24 25h.01M13.500 29h.01M20.500 29h.01" stroke-width="3"/>`, "wx"),
  };

  /* ---------- session ---------- */
  const isPreview = new URLSearchParams(location.search).has("preview") && !!localStorage.getItem("hub_preview");
  let session = "", pwOnly = false, me = { name:"", pic:"" };
  function readSession(){
    const m = location.hash.match(/session=([^&]+)/);
    if (m){ sessionStorage.setItem("hub_session", m[1]); history.replaceState(null, "", location.pathname + location.search); }
    session = sessionStorage.getItem("hub_session") || "";
    try{
      const p = session.split(".")[0].replace(/-/g,"+").replace(/_/g,"/");
      const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(p), c => c.charCodeAt(0))));
      if (Date.now() > d.exp) throw 0;
      pwOnly = !!d.pwOnly;
      me = { name: d.nick || d.un || "", user: d.un || "", pic: /^https:\/\/[a-z0-9.-]+\.rbxcdn\.com\//.test(d.pic || "") ? d.pic : "" };
      return true;
    }catch(e){
      const had = !!session; session = ""; sessionStorage.removeItem("hub_session");
      if (isPreview){ me = { name:"Preview", pic:"" }; return true; }
      location.replace(LOGIN + (had ? "?state=expired" : "")); return false;
    }
  }
  const api = body => fetch(API, { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ session, ...body }) }).then(r => r.json());

  /* ---------- content ---------- */
  async function loadContent(){
    if (isPreview) return JSON.parse(localStorage.getItem("hub_preview"));
    const r = await fetch("content.json", { cache:"no-store" }); if (!r.ok) throw new Error("content"); return r.json();
  }
  const newsOf = c => (c.news || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  function fmtDate(s){
    const d = new Date(s); if (isNaN(d)) return "";
    const h = d.getHours(), m = String(d.getMinutes()).padStart(2, "0");
    return `${d.toLocaleString("en-US", { month:"long" })} ${d.getDate()}, ${d.getFullYear()} at ${h % 12 || 12}:${m} ${h < 12 ? "am" : "pm"}`;
  }
  const keep = isPreview ? "preview=1" : "";
  const href = (page, q = "") => { const s = [q, keep].filter(Boolean).join("&"); return page + (s ? "?" + s : ""); };
  const postUrl = n => href("news.html", "id=" + encodeURIComponent(n.id));
  const picture = n => n.image ? `<img src="${esc(n.image)}" alt="${esc(n.alt || "")}">` : `<div class="ph">${ICON.plane}</div>`;

  /* ---------- favorites ---------- */
  const favs = () => store.get("favorites", []);
  function toggleFav(id){ const f = favs(); store.set("favorites", f.includes(id) ? f.filter(x => x !== id) : [...f, id]); drawFavs(); }

  /* ---------- header ---------- */
  let content = { news:[] };
  function drawHeader(tab){
    const el = document.createElement("header"); el.className = "hd";
    el.innerHTML = `
      <div class="wrap hd-top">
        <a class="hd-logo" href="${href("home.html")}" aria-label="Home"><img src="assets/img/logo-header.png" alt="United"></a>
        <div class="hd-util">
          <div><button class="hd-btn" data-pop="wx" aria-label="Weather"><span id="wxIcon">${ICON.partly}</span><span id="wxText"></span>${ICON.caret}</button>
            <div class="pop" id="pop-wx"><h4>Weather</h4>${Object.keys(AIRPORTS).map(k => `<button class="opt" data-air="${k}"><b>${k}</b>${AIRPORTS[k][0]}</button>`).join("")}</div></div>
          <div><button class="hd-btn" data-pop="bell" aria-label="Notifications">${ICON.bell}<i class="dot" id="bellDot" style="right:-.15rem;top:-.1rem" hidden></i></button><div class="pop" id="pop-bell" style="min-width:18rem"></div></div>
          <div><button class="hd-btn me-btn" data-pop="me" aria-label="Your Menu"><span class="avatar">${me.pic ? `<img src="${esc(me.pic)}" alt="">` : ICON.person}</span><span class="me-name">${esc(me.name)}</span>${ICON.caret}</button>
            <div class="pop" id="pop-me"><div class="who">${esc(me.name)}${me.user ? `<small>@${esc(me.user)}</small>` : ""}</div><a href="admin.html">${ICON.gear}Console</a></div></div>
          <div><button class="hd-btn" id="logout">Log Out ${ICON.x}</button></div>
        </div>
      </div>
      <div class="hd-line"></div>
      <div class="wrap nav">
        <nav class="tabs" aria-label="Main">${TABS.map(([k, label, url]) => `<a data-tab="${k}" class="${k === "home" ? "home " : ""}${k === tab ? "on" : ""}" ${k === tab ? 'aria-current="page"' : ""} ${k === "takeoff" ? 'target="_blank" rel="noopener"' : ""} href="${url ? href(url) : "#"}" ${k === "home" ? 'aria-label="Home"' : ""}>${k === "home" ? ICON.home : label}</a>`).join("")}</nav>
        <div class="nav-r">
          <div class="search">${ICON.search}<input id="q" type="text" placeholder="Search" aria-label="Search" autocomplete="off"><div class="pop" id="pop-search"></div></div>
          <div class="pop-host"><button class="hd-btn" data-pop="fav" aria-label="Favorites"><span style="position:relative">${ICON.heart}<i class="dot" id="favDot" style="right:-.15rem;top:-.1rem" hidden></i></span><span class="cap">Favorites</span></button><div class="pop" id="pop-fav" style="min-width:18rem"></div></div>
          <div class="pop-host"><button class="hd-btn" data-pop="apps" aria-label="Apps">${ICON.apps}<span class="cap">Apps</span></button>
            <div class="pop" id="pop-apps"><div class="apps-grid"><a data-takeoff target="_blank" rel="noopener" href="#">${ICON.cap}TakeOff</a><a href="admin.html">${ICON.gear}Console</a></div></div></div>
        </div>
      </div>`;
    document.body.prepend(el);
    const closeAll = ex => document.querySelectorAll(".pop.open").forEach(p => p !== ex && p.classList.remove("open"));
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-pop]");
      if (b){ const p = $("#pop-" + b.dataset.pop); closeAll(p); p.classList.toggle("open");
        if (b.dataset.pop === "bell" && newsOf(content)[0]){ store.set("seen", newsOf(content)[0].date); $("#bellDot").hidden = true; } return; }
      if (!e.target.closest(".pop") && !e.target.closest(".search")) closeAll();
      const a = e.target.closest("[data-air]"); if (a){ store.set("airport", a.dataset.air); closeAll(); weather(); }
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });
    $("#logout").onclick = () => { sessionStorage.removeItem("hub_session"); location.replace(LOGIN); };
    $("#q").oninput = e => search(e.target.value); $("#q").onfocus = e => { closeAll(); search(e.target.value); };
    weather(); tips();
  }
  function search(q){
    const p = $("#pop-search"); q = q.trim().toLowerCase(); if (!q){ p.classList.remove("open"); return; }
    const tabs = TABS.filter(t => t[1].toLowerCase().includes(q));
    const posts = newsOf(content).filter(n => (n.title + " " + n.body).toLowerCase().includes(q)).slice(0, 6);
    p.innerHTML = tabs.map(t => t[0] === "takeoff" ? `<a target="_blank" rel="noopener" href="${esc(takeoffUrl())}">TakeOff</a>` : `<a href="${href(t[2])}">${t[1]}</a>`).join("") + posts.map(n => `<a href="${postUrl(n)}"><span>${esc(n.title)}<small>${fmtDate(n.date)}</small></span></a>`).join("") || `<div class="none">No Results</div>`;
    p.classList.add("open");
  }
  function drawFavs(){
    const list = newsOf(content).filter(n => favs().includes(n.id));
    $("#favDot").hidden = !list.length;
    $("#pop-fav").innerHTML = `<h4>Favorites</h4>` + (list.map(n => `<a href="${postUrl(n)}"><span>${esc(n.title)}<small>${fmtDate(n.date)}</small></span></a>`).join("") || `<div class="none">Use the bookmark on a news post to save it here.</div>`);
  }
  /* The LMS accepts the same signed session, so staff don't log in twice. */
  function takeoffUrl(){ const u = (content.links && content.links.takeoff) || ""; return /^https:\/\//.test(u) ? u + (session && !pwOnly ? "#session=" + session : "") : "#"; }
  function fillHeader(){
    const t = content.theme || {}; if (t.logoHeader) $(".hd-logo img").src = t.logoHeader;
    document.querySelectorAll('[data-tab="takeoff"],[data-takeoff]').forEach(a => a.href = takeoffUrl());
    const n = newsOf(content).slice(0, 4);
    $("#pop-bell").innerHTML = `<h4>Latest News</h4>` + (n.map(x => `<a href="${postUrl(x)}"><span>${esc(x.title)}<small>${fmtDate(x.date)}</small></span></a>`).join("") || `<div class="none">Nothing New Yet</div>`);
    $("#bellDot").hidden = !(n[0] && n[0].date > store.get("seen", "")); drawFavs();
    const c = $("#copyright"); if (c) c.textContent = t.copyright || "";
  }

  /* ---------- live weather (Open-Meteo, no key needed) ---------- */
  async function weather(){
    let k = store.get("airport", "ORD"); if (!AIRPORTS[k]) k = "ORD";
    document.querySelectorAll("[data-air]").forEach(b => b.classList.toggle("on", b.dataset.air === k));
    const show = w => { $("#wxText").textContent = (w ? Math.round(w.t) + "° " : "") + k;
      const c = w ? w.c : 2; $("#wxIcon").innerHTML = c <= 1 ? (w.day ? ICON.sun : ICON.moon) : c === 2 ? ICON.partly : c <= 48 ? ICON.cloud : (c >= 71 && c <= 77) || c === 85 || c === 86 ? ICON.snow : ICON.rain; };
    const cached = store.get("wx_" + k, null); if (cached && Date.now() - cached.at < 9e5) return show(cached);
    show(null);
    try{
      const j = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${AIRPORTS[k][1]}&longitude=${AIRPORTS[k][2]}&current=temperature_2m,weather_code,is_day&temperature_unit=fahrenheit`).then(r => r.json());
      const w = { t:j.current.temperature_2m, c:j.current.weather_code, day:j.current.is_day, at:Date.now() };
      if (typeof w.t !== "number") return; store.set("wx_" + k, w); if (store.get("airport", "ORD") === k) show(w);
    }catch(e){}
  }

  /* ---------- themed tooltips: any element with data-tip ---------- */
  function tips(){
    const t = document.createElement("div"); t.id = "tip"; t.setAttribute("role", "tooltip"); document.body.append(t);
    const on = e => { const h = e.target.closest && e.target.closest("[data-tip]"); if (!h){ t.classList.remove("open"); return; }
      t.textContent = h.dataset.tip; const r = h.getBoundingClientRect();
      t.style.left = Math.max(8, Math.min(innerWidth - t.offsetWidth - 8, r.left + r.width / 2 - t.offsetWidth / 2)) + "px"; t.style.top = r.bottom + 8 + "px"; t.classList.add("open"); };
    document.addEventListener("mouseover", on); document.addEventListener("focusin", on); addEventListener("scroll", () => t.classList.remove("open"), { passive:true });
  }

  /* a photo that isn't live yet (or was deleted) falls back to the plane tile */
  document.addEventListener("error", e => { if (e.target.matches && e.target.matches("main img")) e.target.outerHTML = `<div class="ph">${ICON.plane}</div>`; }, true);

  async function start(tab, render){
    if (!readSession()) return;
    drawHeader(tab);
    try{ content = await loadContent(); }catch(e){ const m = $("main"); m.innerHTML = `<div class="wrap"><div class="empty">Couldn't load the page. Please refresh.</div></div>`; return; }
    fillHeader(); if (render) render(content);
  }
  return { start, api, esc, ICON, newsOf, fmtDate, postUrl, href, picture, favs, toggleFav, $, get session(){ return session; } };
})();
