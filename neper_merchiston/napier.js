// Neper (John Napier) seen in profile, facing right, after the portrait of 1616.
// Shared by scene.html (outdoors) and calculs.html (indoors).
// Coordinates are local to the head centre (0,0); the head is about 86 units high.
(function(){
const NS = "http://www.w3.org/2000/svg";
function mk(tag, attrs, parent){ const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function rng(seed){ return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

let uid = 0;

// palette
const SKIN = "#e8c3a0", SKIN_SH = "#cf9f7c";
const HAIR = "#2b221c", HAIR_HI = ["#4a3b30", "#5b4a3d", "#3a2f27", "#6d6259", "#7d746c"];
const BEARD = ["#cfc8bc", "#b9b0a3", "#9d9283", "#857868", "#6e6153", "#e2ddd3", "#a49580"];

// Builds the head. Returns {back, beard, front, skin, nose, ear, eye}:
//   back  = hair, ear, face, eye  (drawn first)
//   beard = beard                 (drawn over the ruff)
//   front = moustache (+ brow if opts.brow), drawn last, so a mouth can be put between beard and front.
window.napierHead = function(parent, cx, cy, opts = {}){
  const id = "nh" + (uid++);
  const T = `translate(${cx},${cy})`;
  const defs = mk("defs", {}, parent);
  const gb = mk("linearGradient", {id: id + "bg", x1: 0, y1: 0, x2: 0, y2: 1}, defs);
  [[0, "#6c5e50"], [0.28, "#8d8172"], [0.65, "#aea597"], [1, "#cbc4b8"]].forEach(([o, c]) => mk("stop", {offset: o, "stop-color": c}, gb));
  const gs = mk("radialGradient", {id: id + "sk", cx: 0.62, cy: 0.42, r: 0.7}, defs);
  [[0, "#f1d0ae"], [0.7, SKIN], [1, "#d6a986"]].forEach(([o, c]) => mk("stop", {offset: o, "stop-color": c}, gs));
  const gh = mk("linearGradient", {id: id + "hg", x1: 1, y1: 0, x2: 0, y2: 1}, defs);
  [[0, "#3b2f26"], [1, "#1c1713"]].forEach(([o, c]) => mk("stop", {offset: o, "stop-color": c}, gh));

  const back = mk("g", {transform: T}, parent);
  // hair mass behind the head, down to the nape
  mk("path", {d: "M18,-44 C2,-56 -30,-52 -44,-26 C-52,-6 -48,22 -38,44 C-33,40 -27,30 -22,22 C-20,10 -16,-2 -12,-12 C-4,-26 8,-36 18,-44 Z",
              fill: `url(#${id}hg)`}, back);
  // skull and face
  const skin = mk("path", {d: "M-30,-30 C-22,-48 4,-54 22,-46 C34,-40 41,-26 42,-10 C42,-4 40,0 40,4 L40,30 C30,40 10,44 -8,38 C-26,30 -38,10 -36,-10 C-35,-18 -33,-24 -30,-30 Z",
              fill: `url(#${id}sk)`}, back);
  // cheek and temple shading
  mk("ellipse", {cx: 24, cy: 8, rx: 10, ry: 6, fill: "#e3a58b", opacity: 0.45}, back);
  mk("path", {d: "M30,-38 C36,-30 40,-20 41,-10", stroke: "#d9ae8d", "stroke-width": 3, fill: "none", opacity: 0.6}, back);
  // forehead lines
  mk("path", {d: "M22,-34 Q30,-35 36,-31", stroke: "#c99a78", "stroke-width": 1.1, fill: "none", opacity: 0.7}, back);
  mk("path", {d: "M21,-28 Q29,-29 37,-25", stroke: "#c99a78", "stroke-width": 1.1, fill: "none", opacity: 0.6}, back);
  // ear
  const ear = mk("path", {d: "M-12,-8 C-4,-12 2,-4 0,6 C-1,14 -6,18 -11,14 C-15,8 -16,-2 -12,-8 Z", fill: SKIN_SH}, back);
  mk("path", {d: "M-8,-4 C-3,-4 -3,6 -7,10", stroke: "#b5835f", "stroke-width": 1.6, fill: "none"}, back);
  // hair over the top and temple, swept back, high forehead
  mk("path", {d: "M20,-45 C10,-55 -20,-56 -38,-36 C-44,-26 -46,-14 -44,-2 C-38,-8 -30,-10 -24,-10 C-20,-14 -18,-20 -14,-24 C-6,-30 4,-34 12,-38 C16,-40 18,-42 20,-45 Z",
              fill: HAIR}, back);
  const r = rng(11);
  const hc = mk("clipPath", {id: id + "hc"}, defs);
  mk("path", {d: "M18,-44 C2,-56 -30,-52 -44,-26 C-52,-6 -48,22 -38,44 C-33,40 -27,30 -22,22 C-20,10 -16,-2 -12,-12 C-4,-26 8,-36 18,-44 Z"}, hc);
  mk("path", {d: "M20,-45 C10,-55 -20,-56 -38,-36 C-44,-26 -46,-14 -44,-2 C-38,-8 -30,-10 -24,-10 C-20,-14 -18,-20 -14,-24 C-6,-30 4,-34 12,-38 C16,-40 18,-42 20,-45 Z"}, hc);
  const hairStrands = mk("g", {fill: "none", "stroke-linecap": "round", "clip-path": `url(#${id}hc)`}, back);
  for (let i = 0; i < 70; i++){
    const t = r(); const x0 = lerp(18, -30, t) + r() * 4, y0 = lerp(-44, -40, t) - r() * 10 + t * t * 14;
    const x1 = x0 - 18 - r() * 26, y1 = y0 + 10 + r() * 22 + t * 26;
    mk("path", {d: `M${x0.toFixed(1)},${y0.toFixed(1)} Q${((x0 + x1) / 2 + 2).toFixed(1)},${(Math.min(y0, y1) - 6 - r() * 4).toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`,
                stroke: HAIR_HI[Math.floor(r() * HAIR_HI.length)], "stroke-width": (0.7 + r() * 1.1).toFixed(2), opacity: (0.5 + r() * 0.5).toFixed(2)}, hairStrands);
  }
  // eye: almond, dark iris, heavy upper lid, slight bag
  const eye = mk("g", {}, back);
  mk("path", {d: "M17,-5 Q23,-9 29,-5 Q24,-1 17,-5 Z", fill: "#f3ece2"}, eye);
  mk("circle", {cx: 25, cy: -5, r: 2.6, fill: "#3a2a1e"}, eye);
  mk("circle", {cx: 25.8, cy: -5.9, r: 0.8, fill: "#fff"}, eye);
  mk("path", {d: "M16,-5 Q23,-11 30,-5", stroke: "#5a3e2e", "stroke-width": 1.8, fill: "none", "stroke-linecap": "round"}, eye);
  mk("path", {d: "M18,-1 Q23,2 28,0", stroke: "#c08f6d", "stroke-width": 1, fill: "none"}, eye);
  mk("path", {d: "M17,-12 Q24,-15 31,-11", stroke: "#d8a988", "stroke-width": 1.2, fill: "none"}, eye);
  // nose: long and straight
  const nose = mk("path", {d: "M38,-10 C42,-4 48,6 53,14 C55,18 52,21 47,20 C44,20 42,19 40,18 Z", fill: SKIN}, back);
  mk("path", {d: "M47,20 C45,17 43,16 41,17", stroke: "#b9876a", "stroke-width": 1.3, fill: "none"}, back);

  // ---- beard: long, full, grey-brown, made of strands ----
  const beard = mk("g", {transform: T}, parent);
  const shape = "M3,-4 C5,2 7,6 10,8 C18,11 27,15 36,20 C44,21 50,24 53,31 C56,46 53,60 49,74 C44,92 36,108 24,125 C20,129 16,129 14,123 C8,106 0,90 -4,74 C-8,58 -9,40 -7,26 C-5,14 -1,4 3,-4 Z";
  const clip = mk("clipPath", {id: id + "bc"}, defs); mk("path", {d: shape}, clip);
  mk("path", {d: shape, fill: `url(#${id}bg)`}, beard);
  const bs = mk("g", {"clip-path": `url(#${id}bc)`, fill: "none", "stroke-linecap": "round"}, beard);
  // shadow on the back side and under the chin
  mk("path", {d: "M-6,10 C-8,50 0,90 16,126 L30,126 C14,96 6,60 6,14 Z", fill: "#4d4237", opacity: 0.28}, bs);
  mk("path", {d: "M30,40 C40,60 40,90 28,118", stroke: "#e4dfd6", "stroke-width": 7, fill: "none", opacity: 0.25}, bs);
  const rb = rng(97);
  for (let i = 0; i < 420; i++){
    const u = rb(), v = rb();
    // root: along the sideburn-cheek-chin band, sometimes lower inside the beard
    const x0 = lerp(0, 52, u) + (rb() - 0.5) * 5, y0 = lerp(-2, 28, u) + v * v * 60 * (0.3 + u * 0.7);
    const k = 0.5 + rb() * 0.5;
    const tx = 20 + (rb() - 0.5) * 26;
    const x3 = lerp(x0, tx, k), y3 = lerp(y0, 127, k);
    const bend = (u - 0.35) * 18 + (rb() - 0.5) * 8, w = (rb() - 0.5) * 8;
    const x1 = lerp(x0, x3, 0.33) + bend + w, y1 = lerp(y0, y3, 0.33);
    const x2 = lerp(x0, x3, 0.66) + bend * 0.6 - w, y2 = lerp(y0, y3, 0.66);
    const c = BEARD[Math.floor(rb() * BEARD.length)];
    mk("path", {d: `M${x0.toFixed(1)},${y0.toFixed(1)} C${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${x3.toFixed(1)},${y3.toFixed(1)}`,
                stroke: c, "stroke-width": (0.5 + rb() * 1.1).toFixed(2), opacity: (0.35 + rb() * 0.5).toFixed(2)}, bs);
  }
  // a few loose curls at the edges
  for (let i = 0; i < 14; i++){
    const y = 40 + rb() * 70, side = rb() < 0.5;
    const x = side ? lerp(50, 26, (y - 40) / 85) : lerp(-4, 12, (y - 40) / 85);
    mk("path", {d: `M${x.toFixed(1)},${y.toFixed(1)} q${side ? 4 : -4},6 ${side ? 1 : -1},12`, stroke: BEARD[Math.floor(rb() * 3)],
                "stroke-width": 1, fill: "none", opacity: 0.7}, beard);
  }

  // ---- front: moustache (drooping into the beard) ----
  const front = mk("g", {transform: T}, parent);
  mk("path", {d: "M42,17 C48,17 52,20 52,25 C50,32 44,36 38,36 C32,35 28,30 26,26 C30,22 36,18 42,17 Z", fill: "#7e7062"}, front);
  const rm = rng(5);
  for (let i = 0; i < 26; i++){
    const x0 = 34 + rm() * 16, y0 = 18 + rm() * 4;
    const x1 = x0 - 6 - rm() * 12, y1 = y0 + 10 + rm() * 8;
    mk("path", {d: `M${x0.toFixed(1)},${y0.toFixed(1)} Q${(x0 - 1).toFixed(1)},${(y0 + 8).toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`,
                stroke: ["#9d9283", "#b9b0a3", "#6e6153", "#857868"][Math.floor(rm() * 4)], "stroke-width": (0.7 + rm()).toFixed(2), fill: "none", opacity: 0.85}, front);
  }
  if (opts.brow) mk("path", {d: "M12,-14 Q22,-18 32,-13", stroke: "#3e332b", "stroke-width": 3.2, fill: "none", "stroke-linecap": "round"}, front);
  return {back, beard, front, skin, nose, ear, eye, hairStrands};
};

// Big white millstone ruff seen from the side, centred on (cx,cy).
window.napierRuff = function(parent, cx, cy, rx = 64, ry = 20){
  const g = mk("g", {}, parent);
  mk("ellipse", {cx, cy: cy + 6, rx: rx - 2, ry, fill: "#cfc6b5"}, g);             // underside
  mk("ellipse", {cx, cy, rx, ry, fill: "#f6f2ea"}, g);                               // top
  const n = 30;
  for (let i = 0; i < n; i++){                                                       // pleats (figure-of-eight folds)
    const a = (i / n) * Math.PI * 2, a2 = ((i + 0.5) / n) * Math.PI * 2;
    const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    const xi = cx + Math.cos(a) * rx * 0.55, yi = cy + Math.sin(a) * ry * 0.55;
    mk("path", {d: `M${xi.toFixed(1)},${yi.toFixed(1)} L${x.toFixed(1)},${y.toFixed(1)}`, stroke: "#d5ccbc", "stroke-width": 1.4}, g);
    const xe = cx + Math.cos(a2) * rx, ye = cy + Math.sin(a2) * ry;
    if (Math.sin(a2) > -0.2) mk("path", {d: `M${xe.toFixed(1)},${ye.toFixed(1)} l0,6`, stroke: "#b9ae9b", "stroke-width": 1.4}, g);
  }
  mk("ellipse", {cx, cy, rx, ry, fill: "none", stroke: "#e2dacb", "stroke-width": 1.5}, g);
  mk("ellipse", {cx: cx - 2, cy: cy - 1, rx: rx * 0.42, ry: ry * 0.42, fill: "#d9d0c0"}, g); // neck opening
  return g;
};

// ---- hand with five fingers, seen from the thumb side ----
// Hand frame: wrist at (0,0), +x towards the fingertips, -y on the thumb side.
// Each finger is 4 points (base, two joints, tip); poses can be blended.
const HAND_POSES = {
  open:  {th: [[2,-6],[7,-11],[11,-14],[14,-16]], ix: [[12,-5.5],[19,-7],[24,-8],[28,-8.5]], md: [[13,-1.8],[21,-2],[26,-2],[30,-2]],
          rg: [[12.5,1.8],[19.5,2.4],[24,2.8],[28,3]], pk: [[11,5],[17,6.5],[20.5,7.5],[23.5,8.2]]},
  pinch: {th: [[2,-6],[9,-10],[15,-10],[20,-7.5]], ix: [[12,-5.5],[18,-8],[22,-7.5],[23.5,-5]], md: [[13,-1.8],[19,-2],[21,0.5],[19,2.5]],
          rg: [[12.5,1.8],[17,3.2],[17.5,6],[14.5,6.5]], pk: [[11,5],[15,6.5],[15,9],[12.5,9]]},
  grip:  {th: [[2,-6],[8,-11],[14,-12],[18,-9]], ix: [[12,-5.5],[19,-6.5],[22,-3],[20,0]], md: [[13,-1.8],[20,-1.5],[22,2],[19,4.5]],
          rg: [[12.5,1.8],[18.5,2.8],[20,6],[17,8]], pk: [[11,5],[16,6.5],[17,9.5],[14,10.5]]},
  point: {th: [[2,-6],[7,-8.5],[12,-8.5],[15.5,-6]], ix: [[12,-5.5],[19,-6.5],[25,-7],[30,-7.2]], md: [[13,-1.8],[18.5,-1.8],[18.5,1.5],[14.5,1]],
          rg: [[12.5,1.8],[17.5,2.4],[17,5.4],[13.5,4.6]], pk: [[11,5],[15.5,6],[15,8.6],[12,7.8]]},
  fist:  {th: [[2,-6],[7,-8.5],[12,-8.5],[15.5,-6]], ix: [[12,-5.5],[17.5,-6],[17.5,-2.5],[13.5,-2.5]], md: [[13,-1.8],[18.5,-1.8],[18.5,1.5],[14.5,1]],
          rg: [[12.5,1.8],[17.5,2.4],[17,5.4],[13.5,4.6]], pk: [[11,5],[15.5,6],[15,8.6],[12,7.8]]}
};
const FINGERS = ["pk", "rg", "md", "ix", "th"], WIDTH = {th: 4.6, ix: 3.8, md: 4, rg: 3.7, pk: 3.2};
window.napierHand = function(parent, skin = SKIN){
  const g = mk("g", {}, parent);
  const palm = mk("path", {d: "M-3,-6.5 C3,-7.5 9,-7.5 13,-6.5 C15,-4 15,3 13,6.5 C9,8 3,8 -3,6.5 Z", fill: skin, stroke: "#b5845f", "stroke-width": 1}, g);
  const f = {};
  FINGERS.forEach(k => {
    const o = mk("polyline", {fill: "none", stroke: "#b5845f", "stroke-width": WIDTH[k] + 1.4, "stroke-linecap": "round", "stroke-linejoin": "round"}, g);
    const i = mk("polyline", {fill: "none", stroke: skin, "stroke-width": WIDTH[k], "stroke-linecap": "round", "stroke-linejoin": "round"}, g);
    const nail = mk("circle", {r: WIDTH[k] * 0.28, fill: "#f2d6c0"}, g);
    f[k] = {o, i, nail};
  });
  const knuckles = mk("path", {d: "", stroke: "#c99a78", "stroke-width": 0.8, fill: "none"}, g);
  // pose: name, or {a, b, k} to blend two poses
  function set(a, b = a, k = 0){
    const A = HAND_POSES[a], B = HAND_POSES[b];
    FINGERS.forEach(n => {
      const pts = A[n].map((p, j) => [lerp(p[0], B[n][j][0], k), lerp(p[1], B[n][j][1], k)]);
      const str = pts.map(p => p[0].toFixed(2) + "," + p[1].toFixed(2)).join(" ");
      f[n].o.setAttribute("points", str); f[n].i.setAttribute("points", str);
      const t = pts[3], u = pts[2];
      f[n].nail.setAttribute("cx", lerp(u[0], t[0], 0.8).toFixed(2)); f[n].nail.setAttribute("cy", lerp(u[1], t[1], 0.8).toFixed(2));
    });
    const kp = ["ix", "md", "rg", "pk"].map(n => { const p = A[n][1], q = B[n][1]; return [lerp(p[0], q[0], k), lerp(p[1], q[1], k)]; });
    knuckles.setAttribute("d", kp.map((p, j) => (j ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" "));
  }
  set("open");
  return {g, set, palm};
};

function lerp(a, b, t){ return a + (b - a) * t; }
})();
