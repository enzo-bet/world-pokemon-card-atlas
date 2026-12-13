/* World Pokémon Card Atlas: a simple card design for each entry (no card pictures: the real card art belongs to its owners). */
(function () {
  "use strict";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const hueOf = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
  const COL = { grass: ["#4ade80", "#14532d"], fire: ["#fb923c", "#7c2d12"], water: ["#38bdf8", "#0c4a6e"], lightning: ["#facc15", "#713f12"], psychic: ["#c084fc", "#4c1d95"], fighting: ["#d97706", "#451a03"], darkness: ["#64748b", "#0f172a"], metal: ["#cbd5e1", "#334155"], dragon: ["#d4b13a", "#3f3a12"], fairy: ["#f9a8d4", "#831843"], colorless: ["#f5f5f4", "#57534e"], trainer: ["#93c5fd", "#1e3a8a"], energy: ["#fde047", "#854d0e"] };
  // type emblems, drawn around (0,0) in a 40x40 box
  const EM = {
    grass: c => `<path d="M0 -15C12 -10 14 6 0 15C-14 6 -12 -10 0 -15z" fill="${c}"/><path d="M0 -10V13" stroke="#14532d" stroke-width="2"/>`,
    fire: c => `<path d="M0 -16C6 -6 13 -2 10 7C8 13 3 16 0 16C-6 16 -11 11 -10 4C-9 -2 -4 -3 -3 -9C1 -5 1 -2 0 2C4 0 4 -8 0 -16z" fill="${c}"/>`,
    water: c => `<path d="M0 -16C7 -5 12 1 12 7A12 12 0 0 1 -12 7C-12 1 -7 -5 0 -16z" fill="${c}"/>`,
    lightning: c => `<path d="M4 -16L-9 3H0L-4 16L10 -4H1z" fill="${c}"/>`,
    psychic: c => `<ellipse rx="15" ry="9" fill="${c}"/><circle r="5" fill="#4c1d95"/><circle r="2" fill="#fff"/>`,
    fighting: c => `<rect x="-12" y="-8" width="24" height="18" rx="6" fill="${c}"/>${[-8, -2, 4].map(x => `<rect x="${x}" y="-14" width="5" height="9" rx="2.5" fill="${c}"/>`).join("")}`,
    darkness: c => `<circle r="14" fill="${c}"/><circle cx="6" cy="-4" r="12" fill="#0f172a"/>`,
    metal: c => `<circle r="9" fill="none" stroke="${c}" stroke-width="6"/>${Array.from({ length: 8 }, (_, i) => `<rect x="-2.5" y="-17" width="5" height="6" fill="${c}" transform="rotate(${i * 45})"/>`).join("")}`,
    dragon: c => `<path d="M0 -16L13 0L0 16L-13 0z" fill="${c}"/><path d="M0 -9L6 0L0 9L-6 0z" fill="#3f3a12"/>`,
    fairy: c => `<path d="M0 -15L4 -4L15 0L4 4L0 15L-4 4L-15 0L-4 -4z" fill="${c}"/>`,
    colorless: c => `<path d="M0 -15L4.4 -5.6L15 -4.6L7 2.6L9.3 13L0 7.6L-9.3 13L-7 2.6L-15 -4.6L-4.4 -5.6z" fill="${c}"/>`,
    trainer: c => `<path d="M-14 4Q-14 -12 0 -12Q14 -12 14 4z" fill="${c}"/><rect x="-16" y="2" width="32" height="5" rx="2.5" fill="${c}"/><circle cy="-4" r="4" fill="#1e3a8a"/>`,
    energy: c => `<circle r="14" fill="${c}"/><path d="M3 -10L-6 2H0L-3 10L6 -2H0z" fill="#854d0e"/>`
  };
  function cardSvg(k, x) {
    const name = String(x[0] || ""), [c, d] = COL[k] || COL.colorless, hp = x[7] ? x[7] + " HP" : "", sub = ["trainer", "energy"].includes(k) ? String(x[9] || "").split("|")[0] : String(x[13] || "").split("|")[0] || "";
    const set = String(x[10] || ""), rar = String(x[11] || ""), stars = /secret|hyper|special illustration|rainbow|gold|shiny|crown/i.test(rar) ? 3 : /ultra|illustration|full art|holo|double|ex|gx|v/i.test(rar) ? 2 : /rare/i.test(rar) ? 1 : 0;
    return `<svg class="cardsvg" viewBox="0 0 220 160" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(name)}"><defs><linearGradient id="pg${esc(x[1])}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs>
      <rect x="62" y="6" width="96" height="148" rx="9" fill="url(#pg${esc(x[1])})" stroke="#fff6d5" stroke-width="3"/>
      <text x="70" y="22" font-size="${name.length > 16 ? 6.5 : 8.5}" font-weight="800" fill="#111" font-family="Inter, sans-serif">${esc(name.length > 24 ? name.slice(0, 23) + "…" : name)}</text>
      <text x="151" y="22" text-anchor="end" font-size="7" font-weight="800" fill="#111" font-family="Inter, sans-serif">${esc(hp)}</text>
      <rect x="70" y="28" width="80" height="58" rx="3" fill="#fff6d5" opacity=".9"/>
      <g transform="translate(110 57) scale(1.25)">${(EM[k] || EM.colorless)(d === "#0f172a" ? "#94a3b8" : d)}</g>
      <text x="110" y="99" text-anchor="middle" font-size="6.5" font-weight="700" fill="#111" font-family="Inter, sans-serif">${esc(sub)}</text>
      <rect x="70" y="106" width="80" height="2" rx="1" fill="#111" opacity=".25"/><rect x="70" y="114" width="62" height="2" rx="1" fill="#111" opacity=".25"/><rect x="70" y="122" width="72" height="2" rx="1" fill="#111" opacity=".25"/>
      <text x="70" y="145" font-size="5.5" fill="#111" font-family="Inter, sans-serif">${esc(set.length > 26 ? set.slice(0, 25) + "…" : set)}</text>
      <text x="151" y="145" text-anchor="end" font-size="7" fill="#111">${"★".repeat(stars) || "●"}</text></svg>`;
  }
  function packSvg(x) {
    const h = hueOf(x[0]), name = String(x[0] || "");
    return `<svg class="cardsvg" viewBox="0 0 220 160" preserveAspectRatio="xMidYMid meet" role="img"><path d="M78 10h64l-4 8 4 8v100l-4 8 4 8H78l4-8-4-8V26l4-8z" fill="hsl(${h} 70% 45%)" stroke="#fff6d5" stroke-width="3"/><path d="M82 30h56v92H82z" fill="hsl(${(h + 40) % 360} 80% 60%)" opacity=".55"/><path d="M110 50l6 13 14 1-11 9 4 14-13-8-13 8 4-14-11-9 14-1z" fill="#fff6d5"/><text x="110" y="112" text-anchor="middle" font-size="${name.length > 18 ? 6 : 8}" font-weight="800" fill="#fff" font-family="Inter, sans-serif">${esc(name.length > 26 ? name.slice(0, 25) + "…" : name)}</text></svg>`;
  }
  function artistSvg(x) {
    const h = hueOf(x[0]);
    return `<svg class="cardsvg" viewBox="0 0 220 160" preserveAspectRatio="xMidYMid meet" role="img"><ellipse cx="110" cy="78" rx="56" ry="44" fill="#f1e4c8"/><circle cx="132" cy="96" r="10" fill="#120e26"/>${[["#ef4444", 80, 60], ["#facc15", 104, 52], ["#38bdf8", 128, 58], ["#4ade80", 86, 88], ["#c084fc", 108, 100]].map(([c, cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="9" fill="${c}"/>`).join("")}<path d="M150 30l14 -14 6 6 -14 14z" fill="hsl(${h} 70% 60%)"/><path d="M150 30l-30 40 4 3 32 -37z" fill="#d6a76c"/></svg>`;
  }
  function dexSvg(x) {
    const t = String(x[10] || "colorless").split("|")[0].toLowerCase(), [c, d] = COL[t] || COL.colorless;
    return `<svg class="cardsvg" viewBox="0 0 220 160" preserveAspectRatio="xMidYMid meet" role="img"><rect x="58" y="16" width="104" height="128" rx="10" fill="#dc2626" stroke="#fff6d5" stroke-width="3"/><rect x="70" y="30" width="80" height="62" rx="6" fill="${c}"/><g transform="translate(110 61) scale(1.4)">${(EM[t] || EM.colorless)(d)}</g><text x="110" y="114" text-anchor="middle" font-size="16" font-weight="800" fill="#fff6d5" font-family="Inter, sans-serif">${esc(x[6] || "")}</text><circle cx="76" cy="130" r="5" fill="#38bdf8"/><rect x="90" y="127" width="56" height="6" rx="3" fill="#7f1d1d"/></svg>`;
  }
  function draw(k, x) { return k === "set" ? packSvg(x) : k === "artist" ? artistSvg(x) : k === "species" ? dexSvg(x) : cardSvg(k, x); }
  const E = { hero: () => `<g transform="translate(-40 -6) scale(.9)">${cardSvg("fire", ["Charizard", "h1", 0, "", "", 0, "", 120, "", "", "Base Set", "Rare Holo", "", "Stage 2"]).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g><g transform="translate(70 10) scale(.8) rotate(8 110 80)">${cardSvg("lightning", ["Pikachu", "h2", 0, "", "", 0, "", 60, "", "", "Base Set", "Common", "", "Basic"]).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g>` };
  window.PokemonArt = { draw, E };
})();