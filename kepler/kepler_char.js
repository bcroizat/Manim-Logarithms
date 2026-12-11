// Johannes Kepler seen in profile, facing right, after his portraits (engraving and the 1610 painting):
// short dark hair combed back, high forehead, long face, dark arched brows, thin upturned moustache,
// pointed goatee, wide ruff with lace points. The hands come from ../neper_merchiston/napier.js (napierHand).
// Coordinates are local to the head centre (0,0); the eye is at about (23,-5).
(function(){
const NS = "http://www.w3.org/2000/svg";
function mk(tag, attrs, parent){ const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function rng(seed){ return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
const lerp = (a, b, t) => a + (b - a) * t;
let uid = 0;

const SKIN = "#ecc9a6", SKIN_SH = "#d2a17c", HAIR = "#1e1712";
const HAIR_HI = ["#3a2d23", "#4a3a2e", "#2c221b", "#5a4838"];
const BEARD = ["#1c1511", "#2a2019", "#3b2e24", "#4a3a2c", "#140f0c"];

window.keplerHead = function(parent, cx, cy, frontParent){
  const id = "kh" + (uid++), T = `translate(${cx},${cy})`;
  const defs = mk("defs", {}, parent);
  const gs = mk("radialGradient", {id: id + "sk", cx: 0.62, cy: 0.4, r: 0.72}, defs);
  [[0, "#f4d6b6"], [0.65, SKIN], [1, "#d3a582"]].forEach(([o, c]) => mk("stop", {offset: o, "stop-color": c}, gs));
  const g = mk("g", {transform: T}, parent);

  // hair mass at the back, short at the nape
  const HAIR_BACK = "M20,-46 C4,-58 -30,-54 -44,-30 C-50,-14 -48,6 -40,24 C-34,22 -28,16 -24,10 C-20,0 -16,-8 -12,-14 C-4,-28 8,-38 20,-46 Z";
  mk("path", {d: HAIR_BACK, fill: HAIR}, g);
  // skull and long face, with a visible jaw and chin
  const skin = mk("path", {d: "M-30,-32 C-22,-50 4,-56 22,-48 C34,-42 41,-28 42,-14 C42,-8 40,-3 40,2 L42,24 C43,32 41,38 35,43 C24,48 8,44 -6,35 C-22,26 -36,10 -36,-10 C-35,-20 -33,-26 -30,-32 Z",
                           fill: `url(#${id}sk)`}, g);
  // gaunt cheek and cheekbone, temple
  mk("ellipse", {cx: 22, cy: 8, rx: 8, ry: 5, fill: "#e2a891", opacity: 0.35}, g);
  mk("path", {d: "M31,-40 C37,-32 40,-22 41,-12", stroke: "#dcb090", "stroke-width": 3, fill: "none", opacity: 0.55}, g);
  // ear
  const ear = mk("path", {d: "M-12,-8 C-4,-12 2,-4 0,6 C-1,14 -6,18 -11,14 C-15,8 -16,-2 -12,-8 Z", fill: SKIN_SH}, g);
  mk("path", {d: "M-8,-4 C-3,-4 -3,6 -7,10", stroke: "#b5835f", "stroke-width": 1.6, fill: "none"}, g);
  // hair on top, combed back from a high forehead, slightly receding at the temple
  const HAIR_TOP = "M24,-46 C14,-58 -18,-60 -38,-40 C-44,-30 -46,-18 -44,-6 C-38,-12 -30,-14 -24,-14 C-20,-18 -16,-24 -12,-28 C-4,-34 6,-38 14,-40 C18,-42 22,-44 24,-46 Z";
  mk("path", {d: HAIR_TOP, fill: HAIR}, g);
  const hc = mk("clipPath", {id: id + "hc"}, defs); mk("path", {d: HAIR_BACK}, hc); mk("path", {d: HAIR_TOP}, hc);
  const hs = mk("g", {fill: "none", "stroke-linecap": "round", "clip-path": `url(#${id}hc)`}, g);
  const r = rng(23);
  for (let i = 0; i < 70; i++){
    const t = r(); const x0 = lerp(24, -30, t) + r() * 4, y0 = lerp(-46, -40, t) - r() * 10 + t * t * 14;
    const x1 = x0 - 18 - r() * 26, y1 = y0 + 8 + r() * 20 + t * 24;
    mk("path", {d: `M${x0.toFixed(1)},${y0.toFixed(1)} Q${((x0 + x1) / 2 + 2).toFixed(1)},${(Math.min(y0, y1) - 6 - r() * 4).toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`,
                stroke: HAIR_HI[Math.floor(r() * HAIR_HI.length)], "stroke-width": (0.7 + r()).toFixed(2), opacity: (0.5 + r() * 0.5).toFixed(2)}, hs);
  }
  // eye: dark, slightly heavy lid
  mk("path", {d: "M17,-5 Q23,-9 29,-5 Q24,-1 17,-5 Z", fill: "#f3ece2"}, g);
  mk("circle", {cx: 25, cy: -5, r: 2.7, fill: "#2a1c12"}, g);
  mk("circle", {cx: 25.8, cy: -5.9, r: 0.8, fill: "#fff"}, g);
  mk("path", {d: "M16,-5 Q23,-11 30,-5", stroke: "#3b2618", "stroke-width": 1.9, fill: "none", "stroke-linecap": "round"}, g);
  mk("path", {d: "M18,-1 Q23,2 28,0", stroke: "#c08f6d", "stroke-width": 1, fill: "none"}, g);
  // dark arched brow
  mk("path", {d: "M12,-12 Q22,-19 33,-13", stroke: "#221812", "stroke-width": 3.4, fill: "none", "stroke-linecap": "round"}, g);
  // nose: long, straight
  const nose = mk("path", {d: "M38,-12 C43,-4 50,8 55,16 C57,20 53,23 48,22 C45,22 43,21 41,20 Z", fill: SKIN}, g);
  mk("path", {d: "M48,22 C46,19 44,18 42,19", stroke: "#b9876a", "stroke-width": 1.3, fill: "none"}, g);
  // mouth
  mk("path", {d: "M37,31 Q41,32 45,30", stroke: "#8a4a3a", "stroke-width": 1.6, fill: "none", "stroke-linecap": "round"}, g);

  const fg = mk("g", {transform: T}, frontParent || parent);
  // pointed goatee on the chin, with a short beard along the jaw
  const GOATEE = "M46,31 C47,38 46,46 42,54 C39,61 36,67 33,72 C30,64 24,54 16,46 C8,42 0,36 -4,28 C2,34 10,38 20,40 C30,41 38,37 46,31 Z";
  const gc = mk("clipPath", {id: id + "bc"}, defs); mk("path", {d: GOATEE}, gc);
  mk("path", {d: GOATEE, fill: "#231a14"}, fg);
  const bs = mk("g", {"clip-path": `url(#${id}bc)`, fill: "none", "stroke-linecap": "round"}, fg);
  const rb = rng(71);
  for (let i = 0; i < 120; i++){
    const u = rb();
    const x0 = lerp(-4, 46, u) + (rb() - 0.5) * 4, y0 = lerp(28, 32, u) + rb() * 10;
    const k = 0.5 + rb() * 0.5, x2 = lerp(x0, 33 + (rb() - 0.5) * 10, k), y2 = lerp(y0, 72, k);
    mk("path", {d: `M${x0.toFixed(1)},${y0.toFixed(1)} Q${((x0 + x2) / 2 + (u - 0.5) * 8).toFixed(1)},${((y0 + y2) / 2).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`,
                stroke: BEARD[Math.floor(rb() * BEARD.length)], "stroke-width": (0.5 + rb() * 0.9).toFixed(2), opacity: (0.5 + rb() * 0.5).toFixed(2)}, bs);
  }
  // thin moustache, sweeping back and turning up at the tip
  mk("path", {d: "M47,23 C50,24 50,28 47,29 C42,30 37,29 33,27 C31,26 30,24 31,21 C33,24 36,25 40,25 C43,25 45,24 47,23 Z", fill: "#1b140f"}, fg);
  return {g, fg, skin, nose, ear};
};

// Wide ruff with lace points, seen from the side and a little from above, centred on (cx,cy).
// Drawn in two halves so that the neck and head hide what they should:
//   back  = far half of the collar (top of the ellipse), drawn before the neck and head;
//   front = near half (bottom of the ellipse) with its thickness, drawn after the neck, under the beard.
// A short neck is drawn between them.
window.keplerRuff = function(backParent, frontParent, cx, cy, rx = 58, ry = 15){
  const n = 44;
  const edge = (a0, a1) => { let d = "";
    for (let i = 0; i <= n / 2; i++){ const a = a0 + (a1 - a0) * i / (n / 2), k = i % 2 ? 1.08 : 0.97;
      d += (i ? "L" : "M") + (cx + Math.cos(a) * rx * k).toFixed(1) + "," + (cy + Math.sin(a) * ry * k).toFixed(1); }
    return d; };
  const pleats = (g, a0, a1) => { for (let i = 0; i <= 12; i++){ const a = a0 + (a1 - a0) * i / 12;
    mk("path", {d: `M${(cx + Math.cos(a) * rx * 0.42).toFixed(1)},${(cy + Math.sin(a) * ry * 0.42).toFixed(1)} L${(cx + Math.cos(a) * rx * 0.95).toFixed(1)},${(cy + Math.sin(a) * ry * 0.95).toFixed(1)}`,
                stroke: "#dcd3c3", "stroke-width": 1.1}, g); } };
  const lace = (g, a0, a1) => { for (let i = 0; i <= 15; i++){ const a = a0 + (a1 - a0) * i / 15;
    mk("circle", {cx: (cx + Math.cos(a) * rx * 0.86).toFixed(1), cy: (cy + Math.sin(a) * ry * 0.86).toFixed(1), r: 1.3, fill: "none", stroke: "#c9bfae", "stroke-width": 0.7}, g); } };
  // far half: from the back (angle pi) over the top to the front (2 pi); slightly shaded, it is in the shadow of the head
  const back = mk("g", {}, backParent);
  mk("path", {d: edge(Math.PI, 2 * Math.PI) + `L${cx + rx * 0.97},${cy} L${cx - rx * 0.97},${cy} Z`, fill: "#e9e3d6", stroke: "#d0c7b6", "stroke-width": 1}, back);
  pleats(back, Math.PI, 2 * Math.PI); lace(back, Math.PI, 2 * Math.PI);
  // neck, rising out of the collar: tapered, the throat slanting forward under the chin, the nape
  // going up behind the hair; it runs on under the head so that no gap shows when he looks up.
  const nid = "kn" + Math.floor(Math.random() * 1e9);
  const ndefs = mk("defs", {}, back);
  const ng = mk("linearGradient", {id: nid, x1: 0, y1: 0, x2: 1, y2: 0}, ndefs);
  [[0, "#a9785a"], [0.35, "#c99a77"], [0.75, "#ddb08d"], [1, "#c79673"]].forEach(([o, c]) => mk("stop", {offset: o, "stop-color": c}, ng));
  const NECK = `M${cx - 13},${cy + 2} C${cx - 14},${cy - 12} ${cx - 16},${cy - 28} ${cx - 20},${cy - 46} L${cx + 26},${cy - 50} ` +
               `C${cx + 30},${cy - 36} ${cx + 26},${cy - 26} ${cx + 22},${cy - 18} C${cx + 19},${cy - 12} ${cx + 17},${cy - 6} ${cx + 17},${cy + 2} Z`;
  mk("path", {d: NECK, fill: `url(#${nid})`}, back);
  const nc = mk("clipPath", {id: nid + "c"}, ndefs); mk("path", {d: NECK}, nc);
  const nd = mk("g", {"clip-path": `url(#${nid}c)`}, back);
  // shadow under the jaw
  mk("ellipse", {cx: cx + 12, cy: cy - 24, rx: 20, ry: 7, fill: "#8f6248", opacity: 0.45}, nd);
  // Adam's apple, light on its top
  mk("path", {d: `M${cx + 22},${cy - 19} C${cx + 25},${cy - 16} ${cx + 24},${cy - 12} ${cx + 20},${cy - 10}`, stroke: "#b0805f", "stroke-width": 1.6, fill: "none"}, nd);
  mk("path", {d: `M${cx + 21},${cy - 18} C${cx + 23},${cy - 16} ${cx + 23},${cy - 14} ${cx + 21},${cy - 13}`, stroke: "#ecc4a2", "stroke-width": 1.2, fill: "none"}, nd);
  // tendon from behind the ear down to the front of the collar
  mk("path", {d: `M${cx - 4},${cy - 40} C${cx + 2},${cy - 26} ${cx + 8},${cy - 12} ${cx + 12},${cy}`, stroke: "#b5866a", "stroke-width": 2.2, fill: "none", opacity: 0.7}, nd);
  mk("path", {d: `M${cx - 2},${cy - 40} C${cx + 4},${cy - 26} ${cx + 10},${cy - 12} ${cx + 14},${cy}`, stroke: "#e3b996", "stroke-width": 1.2, fill: "none", opacity: 0.6}, nd);
  // nape in shadow, and the shadow cast by the collar
  mk("path", {d: `M${cx - 13},${cy + 2} C${cx - 14},${cy - 12} ${cx - 16},${cy - 28} ${cx - 20},${cy - 46} L${cx - 10},${cy - 46} C${cx - 8},${cy - 28} ${cx - 7},${cy - 12} ${cx - 6},${cy + 2} Z`, fill: "#8d5f45", opacity: 0.4}, nd);
  mk("ellipse", {cx: cx + 2, cy: cy + 1, rx: 18, ry: 4, fill: "#7a523c", opacity: 0.45}, nd);
  // near half: thickness underneath, then the top surface
  const front = mk("g", {}, frontParent);
  mk("path", {d: `M${cx - rx + 3},${cy} A${rx - 3},${ry} 0 0 0 ${cx + rx - 3},${cy} L${cx + rx - 3},${cy + 5} A${rx - 3},${ry} 0 0 1 ${cx - rx + 3},${cy + 5} Z`, fill: "#cdc4b3"}, front);
  mk("path", {d: `M${cx - rx + 3},${cy + 5} A${rx - 3},${ry} 0 0 0 ${cx + rx - 3},${cy + 5} L${cx + rx - 3},${cy} A${rx - 3},${ry} 0 0 1 ${cx - rx + 3},${cy} Z`, fill: "#cdc4b3"}, front);
  mk("path", {d: edge(0, Math.PI) + `L${cx - rx * 0.97},${cy} L${cx + rx * 0.97},${cy} Z`, fill: "#f7f3ea", stroke: "#d8cfbf", "stroke-width": 1}, front);
  pleats(front, 0, Math.PI); lace(front, 0, Math.PI);
  // shadow of the neck on the collar
  mk("ellipse", {cx: cx + 3, cy: cy + 2, rx: 20, ry: 4, fill: "#b8ad9a", opacity: 0.45}, front);
  return {back, front};
};
})();
