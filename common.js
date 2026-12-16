/* World Pokémon Card Atlas: shared helpers, header, footer, cards and the detail window */
(function () {
  "use strict";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const hue = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
  // kind -> [short name, icon, colour, group]
  const KINDS = {
    grass: ["Grass Pokémon cards", "🌿", "#4ade80", "Pokémon"], fire: ["Fire Pokémon cards", "🔥", "#f97316", "Pokémon"], water: ["Water Pokémon cards", "💧", "#38bdf8", "Pokémon"], lightning: ["Lightning Pokémon cards", "⚡", "#facc15", "Pokémon"],
    psychic: ["Psychic Pokémon cards", "🔮", "#c084fc", "Pokémon"], fighting: ["Fighting Pokémon cards", "👊", "#d97706", "Pokémon"], darkness: ["Darkness Pokémon cards", "🌑", "#64748b", "Pokémon"], metal: ["Metal Pokémon cards", "⚙️", "#94a3b8", "Pokémon"],
    dragon: ["Dragon Pokémon cards", "🐉", "#c9a227", "Pokémon"], fairy: ["Fairy Pokémon cards", "🧚", "#f472b6", "Pokémon"], colorless: ["Colorless Pokémon cards", "⭐", "#e5e7eb", "Pokémon"],
    trainer: ["Trainer cards", "🧢", "#60a5fa", "Trainers"], energy: ["Energy cards", "✨", "#fde047", "Trainers"],
    set: ["Sets and expansions", "📦", "#f43f5e", "Collection"], species: ["The Pokémon", "📕", "#ef4444", "Collection"], artist: ["Card artists", "🎨", "#a78bfa", "Collection"]
  };
  const GROUPS = ["Pokémon", "Trainers", "Collection"];
  const GICON = { "Pokémon": "🎴", Trainers: "🧢", Collection: "📦" };
  const GNAME = { "Pokémon": "Pokémon cards of every type", Trainers: "Trainer and Energy cards", Collection: "Sets, the Pokémon and the card artists" };
  const CARDK = ["grass", "fire", "water", "lightning", "psychic", "fighting", "darkness", "metal", "dragon", "fairy", "colorless"];
  const NUM = { set: ["Cards", " cards"], species: ["Cards", " cards"], artist: ["Cards drawn", " cards"] }; CARDK.forEach(k => NUM[k] = ["HP", " HP"]);
  const fieldName = k => ["trainer", "energy"].includes(k) ? "Card type" : CARDK.includes(k) ? "Series" : "";  const numTxt = (k, v) => NUM[k] ? (v < 20 && v % 1 ? (+v).toFixed(1) : Math.round(v).toLocaleString("en")) + NUM[k][1] : "";
  const flag = cc => /^[A-Z]{2}$/.test(cc || "") ? String.fromCodePoint(...[...cc].map(ch => 127397 + ch.charCodeAt(0))) : "";
  const commons = (f, w) => /^https?:\/\//.test(f) ? f : "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(String(f).replace(/^~/, "")) + "?width=" + (w || 360);
  const fmtN = n => n >= 1e9 ? (n / 1e9).toFixed(1).replace(/\.0$/, "") + " billion" : n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + " million" : n >= 1e3 ? Math.round(n / 1e3) + " thousand" : String(n);
  const yearTxt = y => y < 0 ? -y + " BC" : String(y);
  // "list of ..." values (from "part of") are Wikipedia lists, not real fields: hide them
  const clean = s => (s || "").split("|").filter(v => v && !/^list of /i.test(v)).join("|");
  const first = s => clean(s).split("|")[0];
  // many animals only have their Latin name as a label: show the English Wikipedia title instead (Balaenoptera musculus -> Blue whale)
  const nm = x => (x[4] && (/^[A-Z][a-z]+ [a-z]+$/.test(x[0]) || /^[A-Z][a-z]+(idae|inae|aceae|oideae|ales|oidea|formes|phyta|mycetes|opsida)$/.test(x[0])) && x[4] !== x[0]) ? x[4].replace(/ \([^)]*\)$/, "") : x[0];
  // item: [name, qid, year, picture, enwiki, languages, extra (formula / atomic number / code), number (speakers), country or region, field, field1, field2, ...]
  const isMath = s => typeof s === "string" && s.startsWith("<math");
  // formulas are already cleaned to maths tags when the data is built; this makes sure nothing else gets in
  function mathHtml(s, block) {
    if (!isMath(s)) return "";
    const ok = /^(math|mrow|mi|mn|mo|msup|msub|msubsup|mfrac|msqrt|mroot|mstyle|mtext|mspace|mover|munder|munderover|mtable|mtr|mtd|mpadded|mphantom|menclose|mfenced)$/i;
    const clean = s.replace(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g, (m, c, n, a, sc) => ok.test(n) ? `<${c}${n.toLowerCase()}${!c && /mathvariant="[a-z-]+"/.test(a) ? " " + a.match(/mathvariant="[a-z-]+"/)[0] : ""}${sc}>` : "");
    return block ? clean.replace(/^<math/, '<math display="block"') : clean;
  }
  const wikiUrl = x => x[4] ? "https://en.wikipedia.org/wiki/" + encodeURIComponent(x[4].replace(/ /g, "_")) : "https://www.wikidata.org/wiki/Q" + x[1];
  function links(k, x) {
    const g = (KINDS[k] || [])[3], q = encodeURIComponent(x[0]);
    const L = x[4] ? [[wikiUrl(x), "📖 " + (k === "species" ? "Wikipedia" : "Wikipedia: " + x[4])]] : []; if (k === "species") L.push(["https://www.wikidata.org/wiki/Q" + x[1], "🗂️ Wikidata"]);
    // buildings carry their coordinates ("Point(longitude latitude)") in the extra slot
    const pt = /^Point\(([-\d.]+) ([-\d.]+)\)/.exec(x[6] || "");
    if (pt) { L.push(["https://www.google.com/maps/search/?api=1&query=" + pt[2] + "," + pt[1], "📍 Google Maps"]); L.push(["https://www.openstreetmap.org/?mlat=" + pt[2] + "&mlon=" + pt[1] + "#map=17/" + pt[2] + "/" + pt[1], "🗺️ OpenStreetMap"]); L.push(["map.html?q=" + x[1], "🌍 On our map"]); }
    const cardK = !["set", "species", "artist"].includes(k), cno = String(x[6] || "").split("-").pop();
    if (cardK || k === "species") L.push(["https://www.pokemon.com/us/pokemon-tcg/pokemon-cards?cardName=" + q, "🎴 Official card database"]);
    if (cardK) L.push(["https://www.tcgplayer.com/search/pokemon/product?q=" + encodeURIComponent(x[0] + " " + first(x[10])), "💲 Prices on TCGplayer"]);
    if (cardK) L.push(["https://www.cardmarket.com/en/Pokemon/Products/Search?searchString=" + q, "💶 Prices on Cardmarket"]);
    if (cardK) L.push(["https://bulbapedia.bulbagarden.net/wiki/Special:Search?search=" + encodeURIComponent(x[0] + " (" + first(x[10]) + " " + cno + ")"), "📘 Bulbapedia"]);
    if (k === "species") { L.push(["https://www.pokemon.com/us/pokedex/" + encodeURIComponent(x[0].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")), "📕 Official Pokédex"]); L.push(["https://bulbapedia.bulbagarden.net/wiki/" + encodeURIComponent(x[0].replace(/ /g, "_")) + "_(Pok%C3%A9mon)", "📘 Bulbapedia"]); }
    if (k === "set") L.push(["https://bulbapedia.bulbagarden.net/wiki/Special:Search?search=" + encodeURIComponent(x[0] + " (TCG)"), "📘 Bulbapedia"]);
    if (k === "artist") L.push(["https://bulbapedia.bulbagarden.net/wiki/Special:Search?search=" + q, "📘 Bulbapedia"]);
    if (k === "set" || k === "artist" || k === "species") L.push([(k === "species" ? "browse.html?kind=" + ((first(x[10]) || "colorless").toLowerCase()) + "&by=Pok%C3%A9mon&v=" : k === "set" ? "browse.html?kind=fire&by=Set&v=" : "browse.html?kind=fire&by=Illustrator&v=") + q, "🎴 Its cards on this site"]);
    if (/^https?:\/\//.test(x[6] || "")) L.unshift([x[6], "🌐 Official website"]);    return [...new Map(L.map(l => [l[1], l])).values()].map(([u, t]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join("");
  }
  const T = () => (typeof EDU_TYPES !== "undefined" ? EDU_TYPES : {});
  function cover(k, x, big) {
    const K = KINDS[k];
    // no photo: a drawing of the card itself, or a card-shaped design with its name
    const art = window.PokemonArt ? PokemonArt.draw(k, x) : "";
    if (art) return `<span class="cover cart" style="--h:${hue(x[0])}">${art}<small class="artnote">✏️ Illustration</small></span>`;
    if (k === "element" && x[6]) return `<span class="cover elem" style="--h:${hue(x[9] || x[0])}"><small class="an">${esc(x[6])}</small><b class="sym">${esc(first(x[10]) || x[0].slice(0, 2))}</b><span class="en">${esc(nm(x))}</span></span>`;
    if (k === "country" && flag(x[6])) return `<span class="cover elem" style="--h:${hue(x[0])}"><b class="sym flagc">${flag(x[6])}</b><span class="en">${esc(nm(x))}</span></span>`;
    if (isMath(x[6])) return `<span class="cover fcover" style="--h:${hue(x[0])}"><span class="fm">${mathHtml(x[6], true)}</span><b>${esc(nm(x))}</b></span>`;
    return `<span class="cover" style="--h:${hue(x[0])}"><span>${K[1]}</span><b>${esc(nm(x))}</b><small>${esc(first(x[9]) || K[0])}</small></span>`;
  }
  // badge on cards: the developer or maker
  const badge = (k, x) => { const m = first(x[10]); return [].includes(k) && m && m.length < 22 ? `<span class="sbadge" title="${esc(m)}">${esc(m)}</span>` : ""; };
  function card(k, x, rank) {
    const K = KINDS[k], info = T()[k] || {}, person = info.person;
    const showPic = x[3] && !(k === "element");
    const pic = showPic ? `<img src="${commons(x[3])}" alt="${esc(nm(x) + (k === "set" ? " logo" : first(x[10]) ? ", " + first(x[10]) : ""))}" ${k === "set" ? "" : `width="245" height="342" `}loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">` : "";
    const meta = [first(x[10]), first(x[9]), first(x[8]), NUM[k] && x[7] ? numTxt(k, x[7]) : ""].filter((v, i, a) => v && a.indexOf(v) === i).slice(0, 2).map(esc).join(" · ");
    return `<article class="card k-${k}${person ? " person" : ""}${isMath(x[6]) ? " hasf" : ""}" data-k="${k}" data-q="${x[1]}" tabindex="0" role="button" aria-label="${esc(nm(x))}: more details">
      <div class="pic">${cover(k, x)}${pic}${isMath(x[6]) && pic ? `<span class="fbadge">${mathHtml(x[6])}</span>` : ""}
        ${badge(k, x)}${rank ? `<span class="rank">#${rank}</span>` : ""}${x[2] ? `<span class="yr">${yearTxt(x[2])}</span>` : ""}</div>
      <div class="body"><h3>${esc(nm(x))}</h3><p class="meta">${meta || "&nbsp;"}</p></div></article>`;
  }
  // a short explanation from Wikipedia, loaded when the window opens
  const sumCache = {};
  function summary(title) {
    if (!title) return Promise.resolve(null);
    return sumCache[title] || (sumCache[title] = fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(title.replace(/ /g, "_")), { headers: { Accept: "application/json" } })
      .then(r => r.ok ? r.json() : null).catch(() => null));
  }
  function detail(k, x) {
    const info = T()[k] || { f: [] }, K = KINDS[k];
    const chips = (label, val, field) => clean(val) ? `<div class="drow"><span>${esc(label)}</span><div>${clean(val).split("|").map(v => `<a class="dchip" href="browse.html?kind=${k}&by=${encodeURIComponent(field)}&v=${encodeURIComponent(v)}">${esc(v)}</a>`).join("")}</div></div>` : "";
    const rows = (info.f || []).map((f, i) => chips(f, x[10 + i], f)).join("") + (fieldName(k) ? chips(fieldName(k), x[9], fieldName(k)) : "") +
      (x[2] ? `<div class="drow"><span>${k === "artist" ? "First card" : k === "species" ? "First card" : "Released"}</span><div><a class="dchip" href="browse.html?kind=${k}&by=Year&v=${x[2]}">${yearTxt(x[2])}</a></div></div>` : "") +
      (x[6] && !["artist"].includes(k) ? `<div class="drow"><span>${k === "species" ? "Pokédex" : k === "set" ? "Set code" : "Card code"}</span><div><code>${esc(x[6])}</code></div></div>` : "") +
      (k === "element" && x[6] ? `<div class="drow"><span>Atomic number</span><div><b>${esc(x[6])}</b></div></div>` : "") +
      (NUM[k] && x[7] ? `<div class="drow"><span>${NUM[k][0]}</span><div><b>${numTxt(k, x[7])}</b></div></div>` : "") +
      ((k === "language" || k === "script") && x[6] ? `<div class="drow"><span>${k === "language" ? "ISO 639-3" : "ISO 15924"}</span><div><code>${esc(x[6])}</code></div></div>` : "") +
      (CARDK.includes(k) && x[5] ? `<div class="drow"><span>Fame</span><div>This Pokémon has had <b>${x[5]}</b> English cards</div></div>` : ["trainer", "energy"].includes(k) && x[5] > 1 ? `<div class="drow"><span>Fame</span><div>Printed <b>${x[5]}</b> times</div></div>` : k === "species" ? `<div class="drow"><span>Fame</span><div>Wikipedia articles in <b>${x[5]}</b> languages</div></div>` : "");
    let m = document.getElementById("dmodal");
    if (!m) { document.body.insertAdjacentHTML("beforeend", `<div id="dmodal" class="dmodal" hidden role="dialog" aria-modal="true"><div class="dpanel"><button type="button" class="dclose" aria-label="Close">×</button><div id="dbody"></div></div></div>`); m = document.getElementById("dmodal");
      m.addEventListener("click", e => { if (e.target === m || e.target.closest(".dclose")) close(); }); document.addEventListener("keydown", e => { if (e.key === "Escape" && !m.hidden) close(); }); }
    const pic = x[3] && k !== "element" ? `<img src="${commons(x[3], 640)}" alt="${esc(nm(x) + (k === "set" ? " logo" : first(x[10]) ? ", " + first(x[10]) : ""))}" ${k === "set" ? "" : `width="245" height="342" `}loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : "";
    document.getElementById("dbody").innerHTML = `<div class="dgrid${info.person ? " dperson" : ""}"><div class="dpic">${cover(k, x, 1)}${pic}</div>
      <div><p class="kicker">${K[1]} ${esc(info.n || K[0])}</p><h2>${esc(nm(x))}</h2>
      ${isMath(x[6]) ? `<div class="dformula">${mathHtml(x[6], true)}</div>` : ""}
      <div class="dabout" id="dabout">${x[4] ? `<p class="muted">Loading a short explanation…</p>` : ""}</div>
      ${rows}<div class="links">${links(k, x)}</div>
      ${x[3] ? `<p class="muted" style="font-size:11.5px;margin-top:10px">${k === "set" ? "Set logo" : k === "species" || k === "artist" ? "Picture: one of its cards" : "Card image"} via the Pokémon TCG Data project (<a href="${esc(/\/small$/.test(x[3]) ? x[3].replace(/\/small$/, "/large") : /\/\d+[a-z]?\.png$|\/[A-Za-z]*\d+[a-z]?\.png$/.test(x[3]) && !/logo|symbol/.test(x[3]) ? x[3].replace(/\.png$/, "_hires.png") : x[3])}" target="_blank" rel="noopener">see it large</a>). Card images © Nintendo / Creatures / GAME FREAK / The Pokémon Company, shown for identification.</p>` : ""}
      <p class="muted" style="font-size:11.5px">Card facts from the open <a href="https://github.com/PokemonTCG/pokemon-tcg-data" target="_blank" rel="noopener">Pokémon TCG Data</a> project${k === "species" ? `, <a href="https://www.wikidata.org/wiki/Q${x[1]}" target="_blank" rel="noopener">Wikidata</a>` : ""}${x[4] ? ` and the explanation of ${esc(x[4])} from <a href="${wikiUrl(x)}" target="_blank" rel="noopener">Wikipedia</a> (CC BY-SA)` : ""}. Unofficial fan guide.</p></div></div>`;
    m.hidden = false; document.body.classList.add("modal-open"); window.dispatchEvent(new CustomEvent("atlas:detail", { detail: { k, x } }));
    if (false && window.WIKITEXT && x[4]) WIKITEXT.render(document.getElementById("dabout"), k, x[1], wikiUrl(x), x[4], () => document.querySelector("#dbody h2").textContent === nm(x)); else summary(x[4]).then(s => { const d = document.getElementById("dabout"); if (!d || document.querySelector("#dbody h2").textContent !== nm(x)) return;
      d.innerHTML = s && s.extract ? `<p>${esc(s.extract)}</p><a class="more" href="${wikiUrl(x)}" target="_blank" rel="noopener">Read the full article →</a>` : ""; });
    function close() { m.hidden = true; document.body.classList.remove("modal-open"); }
  }
  // load a kind's full list once (data-<kind>.js), then open any of its entries
  const loading = {};
  const loadKind = k => loading[k] || (loading[k] = new Promise(ok => { const full = (window.EDU || {})[k]; if (full && full.length > 14) return ok();
    const s = document.createElement("script"); s.src = "data-" + k + ".js"; s.onload = ok; s.onerror = ok; document.head.appendChild(s); }));
  async function open(k, q) {
    let x = ((window.EDU || {})[k] || []).find(i => String(i[1]) === String(q));
    if (!x) { document.body.style.cursor = "progress"; await loadKind(k); document.body.style.cursor = ""; x = ((window.EDU || {})[k] || []).find(i => String(i[1]) === String(q)); }
    if (x) detail(k, x);
  }
  async function surprise() {
    const T0 = T(), ks = Object.keys(KINDS).filter(k => T0[k]); const k = ks[Math.floor(Math.random() * ks.length)];
    await loadKind(k); const L = (window.EDU || {})[k] || []; if (L.length) detail(k, L[Math.floor(Math.random() * Math.min(L.length, 1500))]);
  }
  document.addEventListener("click", e => { const s = e.target.closest("[data-surprise]"); if (s) { e.preventDefault(); surprise(); return; }
    const c = e.target.closest("[data-q][data-k]"); if (!c || e.target.closest("a")) return; open(c.dataset.k, c.dataset.q); });
  document.addEventListener("keydown", e => { if (e.key !== "Enter") return; const c = e.target.closest && e.target.closest("[data-q][data-k]"); if (c) c.click(); });
  window.MA = { fieldName, CARDK, nm, GNAME, NUM, numTxt, flag, clean, esc, hue, KINDS, GROUPS, GICON, card, detail, commons, fmtN, first, yearTxt, open, loadKind, surprise, mathHtml, isMath };

  const page = document.body.dataset.page;
  const EXTRA = [["onthisday.html", "📆 On this day", "onthisday"], ["compare.html", "⚖️ Compare", "compare"], ["flashcards.html", "🃏 Flashcards", "flashcards"], ["countries.html", "🌍 By country", "countries"], ["timeline.html", "📅 Card timeline", "timeline"], ["quiz.html", "❓ Quizzes", "quiz"], ["learn-online.html", "🌐 Learn online", "online"]];
  document.body.insertAdjacentHTML("afterbegin", `<header class="site"><a class="logo" href="index.html"><img src="logo.svg" alt="" width="40" height="40"> WORLD POKÉMON CARD <b>ATLAS</b></a>
    <nav><a class="nav-link${page === "home" ? " on" : ""}" href="index.html">Home</a>
      <span class="nav-g"><a class="nav-link${KINDS[page] ? " on" : ""}" href="index.html#groups">🎴 Explore</a><span class="nav-menu mega">${GROUPS.map(g => `<div><a class="mg" href="index.html#g-${g}">${GICON[g]} ${GNAME[g]}</a>${Object.entries(KINDS).filter(([, v]) => v[3] === g).map(([k, v]) => `<a href="browse.html?kind=${k}">${v[0]}</a>`).join("")}</div>`).join("")}</span></span>
      <span class="nav-g"><a class="nav-link nav-disc${EXTRA.some(e => e[2] === page) ? " on" : ""}" href="${EXTRA[0][0]}">✨ Learn</a><span class="nav-menu">${EXTRA.map(e => `<a href="${e[0]}">${e[1]}</a>`).join("")}<a href="#" data-surprise>🎲 Surprise me</a></span></span>
      <a class="nav-link${page === "about" ? " on" : ""}" href="about.html">About</a></nav>
    <button type="button" class="surprise" data-surprise title="Open a random entry">🎲 <span>Surprise me</span></button></header>`);
  document.body.insertAdjacentHTML("beforeend", `<button type="button" class="totop" id="totop" aria-label="Back to top" hidden>↑</button>`);
  const tt = document.getElementById("totop"); tt.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" }); window.addEventListener("scroll", () => { tt.hidden = window.scrollY < 900; }, { passive: true });
  document.body.insertAdjacentHTML("beforeend", `<footer class="site"><div class="fgrid">
    <div><a class="logo" href="index.html"><img src="logo.svg" alt="" width="40" height="40"> WORLD POKÉMON CARD <b>ATLAS</b></a><p>An unofficial fan guide to the Pokémon Trading Card Game: every English card of every type, Trainer and Energy cards, every set and expansion, the Pokémon themselves and the artists who drew them. Not affiliated with Nintendo, The Pokémon Company, Creatures or Game Freak.</p></div>
    ${GROUPS.map(g => `<div><h4>${GNAME[g]}</h4>${Object.entries(KINDS).filter(([, v]) => v[3] === g).map(([k, v]) => `<a href="browse.html?kind=${k}">${v[0]}</a>`).join("")}</div>`).join("")}

    <div><h4>Learn</h4>${EXTRA.map(e => `<a href="${e[0]}">${e[1].replace(/^\S+ /, "")}</a>`).join("")}<a href="about.html">About</a><a href="contact.html">Contact</a><a href="privacy.html">Privacy Policy</a><a href="https://world-knowledge-atlas.vercel.app" target="_blank" rel="noopener">World Knowledge Atlas</a><a href="https://world-architecture-atlas-zeta.vercel.app" target="_blank" rel="noopener">World Architecture Atlas</a><a href="https://world-geology-atlas.vercel.app" target="_blank" rel="noopener">World Geology Atlas</a><a href="https://world-animal-atlas.vercel.app" target="_blank" rel="noopener">World Animal Atlas</a><a href="https://world-plant-atlas.vercel.app" target="_blank" rel="noopener">World Plant Atlas</a><a href="https://world-myth-atlas.vercel.app" target="_blank" rel="noopener">World Myth Atlas</a><a href="https://world-card-atlas.vercel.app" target="_blank" rel="noopener">World Card Atlas</a><a href="https://world-storage-atlas.vercel.app" target="_blank" rel="noopener">World Storage Atlas</a><a href="https://world-history-atlas-seven.vercel.app" target="_blank" rel="noopener">World History Atlas</a><a href="https://world-health-atlas.vercel.app" target="_blank" rel="noopener">World Health Atlas</a><a href="https://world-food-atlas.vercel.app" target="_blank" rel="noopener">World Food Atlas</a><a href="https://world-sports-atlas.vercel.app" target="_blank" rel="noopener">World Sports Atlas</a><a href="https://world-tech-atlas.vercel.app" target="_blank" rel="noopener">World Tech Atlas</a><a href="https://world-media-atlas.vercel.app" target="_blank" rel="noopener">World Media Atlas</a><a href="https://world-car-atlas.vercel.app" target="_blank" rel="noopener">World Car Atlas</a><a href="https://www.worldmoneyatlas.com" target="_blank" rel="noopener">World Money Atlas</a></div></div>
    <p class="legal">Unofficial fan guide, not affiliated with, made or endorsed by Nintendo, The Pokémon Company, Creatures or Game Freak. Pokémon and all related names are trademarks of their owners. Card facts from the open Pokémon TCG Data project; Pokémon fame and Wikipedia titles from Wikidata (CC0); short explanations from Wikipedia (CC BY-SA). Card images © Nintendo / Creatures / GAME FREAK / The Pokémon Company, shown for identification. Card images load from the Pokémon TCG Data project; a simple drawing stands in where an image is missing. This site may contain mistakes: check anything important in the official card database.</p></footer>`);
})();