/* the 32 chapter shot tables (see story.js). One row per spoken sentence; a row may hold several shots. */
import { V3, dialK } from "./look.js";
import { DOT0 } from "./story.js";
export const CH = {};
// ---- shared helpers ----
export const ids = (h) => (h._ids ??= h.pick(4));
export const far = (h) => h.home.clone().multiplyScalar(3.0);
const st = (o) => (h) => { // street: { dot:[x,z], acc, map:{...}, hide, hero }
  if (h.hero) h.hero.g.visible = !!o.hero; if (h.dome) h.dome.visible = !!o.dome;
  if (o.dot) h.dot.at(o.dot[0], o.dot[1], o.acc ?? 3); if (o.hide) h.dot.visible = false;
  h.phone.map(Object.assign({ dot: o.dot || DOT0, acc: o.acc ?? 3 }, o.map || {})); };
const ob = (o) => (h, t, k = 0) => { const I = ids(h); const n = o.n ?? 4; const sel = I.slice(0, n);
  if (o.shrink) o = Object.assign({}, o, { extra: o.shrink[0] + (o.shrink[1] - o.shrink[0]) * dialK(k) });   // spheres shrink with the clock-bias dial (1.2 units = 10 µs = 3 km)
  if (o.links) h.showLinks(sel, { extra: o.extra || 0, pulse: o.pulse ? (t * 0.6) % 1 : null });
  if (o.spheres) h.showSpheres(I.slice(0, o.spheres), { extra: o.extra || 0 });
  if (o.ring) h.showRing(I[0], I[1]); if (o.pins) h.showPins(true, o.pins === 2 ? far(h) : null);
  if (o.bc) h.broadcast(t, o.bc === true ? null : I.slice(0, o.bc), 1); };
const pk = (o) => (h) => h.set(o);
const bd = (key, sig = 0) => (h, t) => { if (key) h.highlight(key, 1); if (sig) { h.signal(1); h.flow(t); } };
const sc = (open, bc) => (h, t) => { h.setOpen(open); if (bc) h.sat.broadcast(t, 1, 0.6, 4); };
const lnB = (o) => (h) => h.setBars(o);
const pos = (name) => (h) => h[name].clone ? h[name].clone() : h[name].position.clone();
// label anchors
const LB = {
  dot: (h) => h.dot.position.clone().add(V3(0, 0.6, 0)), phone: (h) => h.phone.g.position.clone(),
  home: (h) => h.home.clone(), sat: (i) => (h) => h.satPos(ids(h)[i]),
  clock: (h) => h.W(h.M.clock1), gen: (h) => h.W(h.M.gen), part: (k) => (h) => h.M[k].clone(), fr: (h) => h.FR.clone().setY(1.5), fountain: () => V3(0, 4, 0), band: (h) => h.BAND.clone().setY(6),
};

/* 1  The blue dot walks through walls */
CH[1] = { S: [
  ["street", "stairs", st({ hide: 1 }), { cam: { move: "take", keys: [(h) => ({ p: V3(h.SX + 3.4, -1.3, h.SZ), l: V3(h.SX - 6, 3.2, h.SZ), fov: 56 }), (h) => ({ p: V3(h.SX + 0.8, 0.1, h.SZ), l: V3(h.SX - 7, 2.6, h.SZ), fov: 54 }), (h) => ({ p: V3(h.SX - 1, 1.6, h.SZ), l: V3(h.SX - 9, 1.9, h.SZ - 2.5), fov: 50 })] } }],
  ["street", "hero", st({ dot: [-8, 10], acc: 9, map: { view: [-8, 0] }, hero: 1 }), { lab: [["Blue dot", (h) => h.hero.g.localToWorld(V3(0, -0.004, 0.006)), 70, -70]], cam: { move: "push", travel: 0.12 } }],
  ["street", "aerial", st({ dot: [-16, -16], acc: 8 }), { cam: { move: "crane", drop: 0.35 } }],
  [["street", "top", st({ dot: [-14, -13], acc: 6 }), { cam: { move: "track", slide: 0.3 } }], ["street", "corner", st({ dot: DOT0, acc: 2.5 }), { card: ["~5 m", "TYPICAL PHONE ACCURACY, OPEN SKY"], cam: { move: "push", travel: 0.15 } }]],
  ["street", "phone", st({ map: { head: -1.2, route: [DOT0, [-8, 2], [3, 2], [3, 30]] } }), { cam: { move: "diagram", fov: 24 } }],
  [["street", "over", st({ dot: [-16, -16], acc: 8 }), { cam: { move: "diagram" } }], ["street", "crane", st({ dot: [-16, -16], acc: 8 }), { cam: { move: "take", keys: [(h) => ({ p: V3(-20, 26, 4), l: V3(-12, 0, -12), fov: 40 }), (h) => ({ p: V3(-26, 9, 4), l: V3(-14, 0, -14), fov: 40 })] } }]],
] };
/* 2  Follow the dot backward */
CH[2] = { S: [
  ["street", "corner", st({})],
  ["street", "phone", st({}), { cam: { move: "take", keys: ["corner", "phone"] } }],
  [["board", "ant", bd(null, 1), { lab: [["GPS antenna", LB.part("ant"), -60, -60]] }], ["satclose", "clocks", sc(true), { lab: [["Atomic clocks", LB.clock, 70, -60]], card: ["20,200 km", "GPS ORBIT ALTITUDE"] }]],
  ["orbit", "wide", ob({ bc: true }), { cam: { move: "take", keys: [(h) => h.cams.close, (h) => h.cams.home, (h) => h.cams.wide] } }],   // ch02 depth dive: one take from the street-side close-up out to the constellation
  ["satclose", "hero", sc(false, 1)],
  [["street", "sky", st({})], ["orbit", "home", ob({ links: 1, pulse: 1 })]],
  ["orbit", "close", ob({ links: 1, pulse: 1 }), { lab: [["Arrival time", LB.home, 60, 60]] }],
] };
/* 3  Meeting a friend in the park */
CH[3] = { S: [
  ["park", "aerial", pk({})],
  ["park", "fountain", pk({})],
  ["park", "friend", pk({ phone: 1, pf: 1 }), { card: ["300 m", "FROM THE FOUNTAIN"] }],
  ["park", "aerial", pk({ lf: 1, tags: 1 })],
  ["park", "over", pk({ rf: 1, pf: 1 })],
  ["park", "over", pk({ rf: 1, po: 1 })],
  ["park", "aerial", pk({ rf: 1 }), { lab: [["Fountain", LB.fountain, -60, -60]] }],
  ["park", "band", pk({ rb: 1 }), { card: ["400 m", "FROM THE BANDSTAND"] }],
  ["park", "aerial", pk({ rf: 1, rb: 1 })],
  ["park", "over", pk({ rf: 1, rb: 1, pf: 1, po: 1 })],
  [["park", "statue", pk({ rs: 1 })], ["park", "aerial", pk({ rf: 1, rb: 1, rs: 1, pf: 1 })]],
  ["park", "aerial", pk({ lf: 1, lb: 1, ls: 1, pf: 1 })],
  ["park", "low", pk({ lf: 1, lb: 1, ls: 1, pf: 1, tags: 1 }), { lab: [["Your friend", LB.fr, 60, -60]] }],
] };
/* 4  Trilateration: circles become spheres */
CH[4] = { S: [
  ["park", "over", pk({ rf: 1, rb: 1, rs: 1, pf: 1 }), { lab: [["Trilateration", LB.fr, 60, -60]] }],
  ["park", "fountain", pk({ wedge: 1 }), { lab: [["Angles", () => V3(0, 0.3, 0), -60, -60]] }],
  ["park", "low", pk({ lf: 1, lb: 1, ls: 1, pf: 1, tags: 1 })],
  ["orbit", "home", ob({ links: 1, n: 1 })],
  [["orbit", "high", ob({ spheres: 1 })], ["orbit", "wide", ob({ spheres: 1 }), { lab: [["Every point is the same distance", LB.sat(0), 60, -60]] }]],
  ["orbit", "high", ob({ spheres: 2, ring: 1 })],
  ["orbit", "wide", ob({ spheres: 3, ring: 1, pins: 2 }), { dial: [0, 0] }],
  [["orbit", "wide", ob({ pins: 2 })], ["orbit", "close", ob({ pins: 1 })]],
  ["orbit", "home", ob({ links: 1 })],
  ["orbit", "close", ob({ links: 1 })],
  ["board", "tcxo", bd("tcxo"), { lab: [["Phone's clock", LB.part("tcxo"), 60, -60]] }],
] };
/* 5  Measuring distance with a stopwatch */
CH[5] = { S: [
  ["street", "sky", st({})],
  ["satclose", "hero", sc(false, 1), { lab: [["Departure time", () => V3(0, 0.6, 0), 60, -60]] }],
  ["orbit", "home", ob({ links: 1, n: 1, pulse: 1 }), { cam: { move: "take", keys: ["side", "home"] } }],
  ["orbit", "close", ob({ links: 1, n: 1, pulse: 1 }), { cam: { move: "take", keys: ["home", "close"] } }],
  [["atmos", "slice"], ["atmos", "ground"]],
  ["satclose", "earthward", sc(false, 1)],
  ["satclose", "wide", sc(false, 1)],
  ["orbit", "side", ob({ links: 1, n: 1 }), { card: ["~67 ms", "STRAIGHT OVERHEAD"] }],
  ["orbit", "low", ob({ links: 1 })],
  ["orbit", "home", ob({ links: 1, pulse: 1 })],
] };
/* 6  The catch: light is fast */
CH[6] = { S: [
  ["board", "tcxo", bd("tcxo")],
  ["atmos", "slice", null, { card: ["300,000 km", "PER SECOND"] }],
  ["line", "side", lnB({ a: 30, b: 0.1, err: 0, txtA: "300 m", txtB: " " }), { card: ["1 µs", "≈ 300 M OF LIGHT"] }],
  ["board", "tcxo", bd("tcxo"), { o: [-4, 2, 0] }],
  ["orbit", "home", ob({ spheres: 1, extra: 1.2 }), { card: ["+3 km", "FROM 10 MICROSECONDS"] }],
  [["street", "corner", st({})], ["orbit", "close", ob({ links: 1, n: 1, extra: 1.2 })]],
  ["street", "phone", st({}), { lab: [["Minutes, not microseconds", LB.phone, 70, -60]] }],
  ["street", "phone", st({}), { f: -8 }],
] };
/* 7  Atomic clocks, and one shared mistake */
CH[7] = { S: [
  ["satclose", "clocks", sc(true), { lab: [["Atomic clocks", LB.clock, 70, -60]] }],
  ["board", "hero", bd("gnss", 1)],
  ["orbit", "home", ob({ links: 1 })],
  ["orbit", "home", ob({ links: 1, spheres: 4, extra: 1.2 }), { card: ["+3 km", "ON ALL FOUR"], dial: [10, 10] }],
  [["orbit", "wide", ob({ links: 1 })], ["orbit", "low", ob({ links: 1 })]],
  ["board", "tcxo", bd("tcxo")],
  ["orbit", "high", ob({ spheres: 1 })],
  ["orbit", "close", ob({ spheres: 1, extra: 1.2 }), { dial: [10, 10] }],
  ["orbit", "home", ob({ links: 1, spheres: 4, pulse: 1 }), { lab: [["One clock error", LB.home, 60, 60]] }],
] };
/* 8  The one-kilometre path */
CH[8] = { S: [
  ["line", "side", lnB({ show: 0 })],
  ["line", "top", lnB({ show: 0 }), { card: ["1 km", "BETWEEN TWO TRANSMITTERS"] }],
  ["line", "rx", lnB({ show: 0 })],
  ["line", "side", lnB({ a: 45, b: 75, err: 0, txtA: "450 m", txtB: "750 m" })],
  ["line", "side", lnB({ a: 45, b: 75, err: 0, txtA: "450 m", txtB: "750 m" }), { card: ["1,200 m", "MEASURED TOTAL"], o: [0, 3, -6] }],
  ["line", "top", lnB({ a: 45, b: 75, err: 0, txtA: "450 m", txtB: "750 m" })],
  ["line", "side", lnB({ a: 45, b: 75, err: 10, txtA: "450 m", txtB: "750 m" })],
  ["line", "a", lnB({ a: 45, b: 75, err: 10, txtA: "450 m", txtB: "750 m" }), { card: ["−100 m", "FROM EACH READING"] }],
  ["line", "side", lnB({ a: 45, b: 75, err: 10, corrected: 1, txtA: "350 m", txtB: "650 m" })],
  ["line", "rx", lnB({ a: 45, b: 75, err: 10, corrected: 1, txtA: "350 m", txtB: "650 m" })],
  ["orbit", "home", ob({ links: 1, pulse: 1 })],
] };
const clump = (h) => (h._cl ??= (() => { const v = h.visible(); const a = v[0].p; return v.sort((x, y) => x.p.distanceTo(a) - y.p.distanceTo(a)).slice(0, 4).map((o) => o.i); })());
const obC = (o = {}) => (h, t) => { const I = clump(h); h.showLinks(I, { pulse: o.pulse ? (t * 0.6) % 1 : null }); if (o.spheres) h.showSpheres(I, { extra: o.extra || 0 }); };
const dl = (o) => (h, t, k = 0) => { const sw = o.sweep ? o.sweep[0] + (o.sweep[1] - o.sweep[0]) * (k * k * (3 - 2 * k)) : null;   // sweep: lane 3 slides across in one take and lights up as it lands on the match
  h.lanes.forEach((l, i) => { if (sw != null && i === 3) l.slide(sw, Math.abs(sw) < 0.2 ? 1 : 0.12); else l.slide(o.match === i ? 0 : (o.dx ?? 3) + i * 1.7, o.match === i ? 1 : 0.12); }); h.peak(sw != null ? (Math.abs(sw) < 0.2 ? 1 : 0.1) : (o.peak ?? 0.1), o.at ?? 0.6); };

/* 9  The dial that shrinks the spheres */
CH[9] = { S: [
  ["orbit", "high", ob({ spheres: 3, extra: 1.2 })],
  ["orbit", "home", ob({ spheres: 3, extra: 1.2 })],
  ["orbit", "wide", ob({ spheres: 3, extra: 1.2 }), { lab: [["Same extra on each", LB.sat(0), -60, -60]], dial: [10, 10] }],
  ["orbit", "high", ob({ spheres: 3, shrink: [1.2, 0.6] }), { dial: [10, 5] }],
  ["orbit", "home", ob({ spheres: 3, shrink: [0.6, 0], pins: 1 }), { dial: [5, 0] }],
  [["board", "gnss", bd("gnss", 1)], ["board", "soc", bd("soc")]],
  ["orbit", "home", ob({ links: 1, pins: 1, spheres: 4, shrink: [1.2, 0] }), { card: ["4", "UNKNOWNS: X, Y, Z, TIME"], dial: [10, 0] }],
  ["orbit", "close", ob({ links: 1, pulse: 1 })],
  ["orbit", "wide", ob({ links: 1 }), { card: ["4+", "SATELLITES NEEDED"] }],
  ["orbit", "low", ob({ links: 1 })],
  ["orbit", "home", ob({ links: 1, spheres: 4, pins: 1 })],
] };
/* 10  Position or clock? the pseudorange */
CH[10] = { S: [
  [["street", "corner", st({ dot: [-10, -8.6] })], ["orbit", "home", ob({ links: 1, n: 2 })]],
  ["orbit", "close", ob({ links: 1, n: 2, pulse: 1 })],
  ["board", "tcxo", bd("tcxo")],
  ["orbit", "home", ob({ spheres: 2, extra: 1.2 }), { dial: [10, 10] }],
  ["orbit", "wide", ob({ links: 1 })],
  ["orbit", "close", ob({ links: 1 }), { lab: [["Pseudorange", LB.sat(1), 60, -60]] }],
  ["street", "phone", st({})],
  ["orbit", "home", ob({ links: 1, spheres: 2, shrink: [1.2, 0] }), { dial: [10, 0] }],
] };
/* 11  Sliding the pattern */
CH[11] = { S: [
  ["board", "ant", bd(null, 1)],
  ["board", "gnss", bd("gnss", 1)],
  ["satclose", "earthward", sc(false, 1), { lab: [["Repeating code", () => V3(0, -1.2, 0), 60, -60]] }],
  ["die", "top", dl({ dx: 0 })],
  ["die", "lane", dl({ dx: 3 })],
  ["die", "lane", dl({ dx: 5, sweep: [4.5, -2.5] }), { o: [2, 0, 0], cam: { move: "hold" } }],
  ["die", "lane", dl({ dx: 5, sweep: [2.2, 0] }), { o: [0, 0, 6], cam: { move: "hold" } }],
  [["die", "hall", dl({ match: 2 })], ["die", "meter", dl({ match: 2 })]],
  [["die", "screen", dl({ match: 2, peak: 1 })], ["satclose", "clocks", sc(true)]],
  ["board", "gnss", bd("gnss", 1), { lab: [["Arrival time", LB.part("gnss"), 60, -60]] }],
] };
/* 12  Picking one rhythm out of the noise */
CH[12] = { S: [
  [["die", "hall", dl({})], ["orbit", "wide", ob({ bc: true })]],
  ["die", "top", dl({ dx: 2 })],
  ["die", "lane", dl({ match: 1 })],
  ["die", "meter", dl({ match: 2 })],
  [["die", "screen", dl({ match: 2, peak: 0.6 })], ["die", "screen", dl({ match: 2, peak: 1 })]],
  ["board", "gnss", bd("gnss", 1)],
  ["atmos", "slice"],
  ["board", "ant", bd(null, 1), { card: ["~10⁻¹⁶ W", "SIGNAL AT THE ANTENNA"] }],
  ["die", "screen", dl({ match: 2, peak: 1, at: 0.42 })],
] };
/* 13  Where the satellites are: ephemeris and ground control */
CH[13] = { S: [
  ["orbit", "high", ob({ spheres: 1 })],
  ["orbit", "wide", ob({ spheres: 1 }), { lab: [["Center?", LB.sat(0), 60, -60]] }],
  ["park", "fountain", pk({ rf: 1 })],
  ["orbit", "side", ob({ bc: true }), { card: ["~2", "ORBITS PER DAY"] }],
  ["satclose", "hero", sc(false, 1), { lab: [["Ephemeris", () => V3(0, 0.5, 0), 60, -60]] }],
  [["orbit", "close", ob({ links: 1, n: 1 })], ["orbit", "wide", ob({ links: 1, n: 1 })]],
  ["station", "wide"],
  [["station", "dish"], ["control", "room", (h) => h.paintWall(5)], ["station", "up"]],
  ["park", "aerial", pk({ rf: 1, rb: 1, rs: 1 })],
  ["street", "corner", st({})],
] };
/* 14  The satellite has moved on */
CH[14] = { S: [
  ["orbit", "close", ob({ links: 1, n: 1 })],
  ["satclose", "wide", sc(false, 1)],
  ["orbit", "side", ob({ links: 1, n: 1 }), { cam: { move: "take", keys: ["close", "side"] } }],
  ["orbit", "wide", ob({}), { cam: { move: "take", keys: ["side", "wide"] } }],
  [["orbit", "high", ob({ links: 1 })], ["orbit", "home", ob({ links: 1 })]],
  ["satclose", "hero", sc(false, 1), { lab: [["Time sent", () => V3(0, 0.5, 0), 60, -60]] }],
  ["orbit", "close", ob({ links: 1, n: 1, pulse: 1 })],
  [["orbit", "high", ob({ spheres: 1 })], ["orbit", "wide", ob({ spheres: 1 })]],
] };
/* 15  Checking a guess */
CH[15] = { S: [
  ["board", "soc", bd("soc")],
  [["street", "over", st({ dot: [-2, 6], acc: 14 })], ["orbit", "home", ob({ links: 1 })]],
  ["street", "over", st({ dot: [-5, -2], acc: 9 })],
  ["street", "over", st({ dot: [-7.5, -7.5], acc: 4 })],
  ["orbit", "wide", ob({ links: 1, bc: true })],
  ["orbit", "home", ob({ spheres: 4, shrink: [0.6, 0] }), { dial: [5, 0] }],
  ["street", "corner", st({ acc: 3 })],
  ["orbit", "close", ob({ links: 1, pulse: 1 })],
  ["orbit", "wide", ob({ links: 1 })],
] };
/* 16  Geometry: spread-out landmarks */
CH[16] = { S: [
  ["street", "sky", st({})],
  [["park", "path", pk({})], ["park", "pathTop", pk({})]],
  ["park", "path", pk({}), { o: [0, 0, 6] }],
  ["park", "pathTop", pk({})],
  ["park", "path", pk({}), { o: [0, 0, -6] }],
  ["park", "pathTop", pk({}), { o: [-10, 0, 0] }],
  ["park", "path", pk({}), { l: [0, 0, 10] }],
  ["orbit", "home", ob({ links: 1 })],
  [["orbit", "home", obC({})], ["orbit", "wide", ob({ links: 1 })]],
  ["orbit", "close", obC({})],
  ["orbit", "home", obC({ spheres: 1 })],
] };
const hw = (o = {}) => (h, t, k = 0) => { h.snap(!!o.snap); if (o.portal) h.portal(o.portal[0] + (o.portal[1] - o.portal[0]) * k); if (o.siren) h.siren(true, t); if (o.dot) { h.dot.visible = true; } };
const cn = (o = {}) => (h) => { h.showRays(o); if (o.ghost) h.ghost.visible = true; if (o.nodot) h.dot.visible = false; };
const ho = (o = {}) => (h, t) => { h.industrial(!!o.wh); h.setRoof(o.roof ?? 0); if (o.wifi) h.wifiAt(t, 1); if (o.rays) h.showRays(true, o.rays !== 2); };

/* 17  Why height is harder */
CH[17] = { S: [
  [["street", "aerial", st({})], ["orbit", "side", ob({ links: 1 })]],
  [["orbit", "home", ob({ links: 1 })], ["orbit", "low", ob({ links: 1 }), { lab: [["Earth blocks the view below", LB.home, 60, 60]] }]],
  ["street", "aerial", st({ dome: 1 }), { lab: [["Your horizon", (h) => V3(-24, 0.5, -8.6), -60, -60]], cam: { move: "crane", drop: 0.3 } }],
  [["orbit", "home", obC({})], ["orbit", "close", obC({ spheres: 1 })]],
  ["board", "tcxo", bd("tcxo")],
  [["orbit", "side", ob({})], ["orbit", "home", ob({ pins: 1 }), { lab: [["Ellipsoid height ≠ sea level", LB.home, 60, 60]] }], ["orbit", "wide", ob({})]],
  ["board", "soc", bd("soc")],
  ["street", "phone", st({})],
] };
/* 18  Speed from the Doppler shift */
CH[18] = { S: [
  [["highway", "wide", hw()], ["highway", "over", hw()]],
  ["highway", "side", hw({ siren: 1 })],
  ["highway", "car", hw({ siren: 1 }), { lab: [["Closer: crests bunch up", (h) => h.bar.position.clone().add(V3(4, 1, 0)), 60, -60]], cam: { move: "take", keys: [(h) => ({ p: h.cams.car.p.clone().add(V3(-14, -2.4, 2.5)), l: h.cams.car.l.clone(), fov: 40 }), (h) => ({ p: h.cams.car.p.clone().add(V3(4, -2.6, 2.5)), l: h.cams.car.l.clone().add(V3(6, 0, 0)), fov: 42 })] } }],
  ["highway", "car", hw({ siren: 1 }), { cam: { move: "take", keys: [(h) => ({ p: h.cams.car.p.clone().add(V3(4, -2.6, 2.5)), l: h.cams.car.l.clone().add(V3(6, 0, 0)), fov: 42 }), (h) => ({ p: h.cams.car.p.clone().add(V3(22, -2.4, 2.5)), l: h.cams.car.l.clone().add(V3(-4, 0, 0)), fov: 40 })] } }],
  ["orbit", "close", ob({ links: 1, n: 1, pulse: 1 })],
  ["orbit", "side", ob({ links: 1, n: 1 }), { lab: [["Doppler shift", LB.sat(0), 60, -60]] }],
  ["orbit", "wide", ob({ bc: true })],
  [["orbit", "home", ob({ links: 1, n: 1 })], ["orbit", "close", ob({ links: 1, n: 2 })]],
  ["orbit", "home", ob({ links: 1, pulse: 1 })],
  [["highway", "exit", hw()], ["highway", "wide", hw()]],
] };
/* 19  Relativity: 38 microseconds a day */
CH[19] = { S: [
  ["satclose", "clocks", sc(true)],
  [["satclose", "inside", sc(true)], ["satclose", "hero", sc(false)]],
  ["orbit", "side", ob({})],
  ["satclose", "wide", sc(false), { card: ["−7 µs", "PER DAY FROM SPEED"] }],
  ["orbit", "wide", ob({}), { card: ["+45 µs", "PER DAY FROM WEAKER GRAVITY"] }],
  ["satclose", "under", sc(false)],
  ["satclose", "clocks", sc(true), { card: ["38 µs", "FASTER PER DAY"] }],
  ["street", "corner", st({})],
  ["atmos", "slice"],
  ["line", "side", lnB({ show: 0 }), { card: ["11.4 km", "OF LIGHT TRAVEL"] }],
  ["street", "phone", st({})],
] };
/* 20  Straightening the reference clocks */
CH[20] = { S: [
  ["satclose", "clocks", sc(true), { lab: [["Rate set slow before launch", LB.gen, 60, 60]] }],
  [["orbit", "side", ob({})], ["orbit", "high", ob({})]],
  [["control", "wall", (h) => h.paintWall(5)], ["satclose", "earthward", sc(false, 1)]],
  ["board", "tcxo", bd("tcxo")],
  [["satclose", "clocks", sc(true)], ["board", "gnss", bd("gnss", 1)]],
  ["street", "phone", st({})],
  [["street", "corner", st({})], ["street", "phone", st({ map: { route: [DOT0, [-8, 2], [3, 2], [3, 30]] } })], ["orbit", "wide", ob({ bc: true })]],
] };
/* 21  The atmosphere slows the signal */
CH[21] = { S: [
  ["atmos", "slice"],
  [["atmos", "iono", null, { lab: [["Ionosphere", () => V3(-12, 14, 6), 60, -60]] }], ["atmos", "sat"]],
  [["atmos", "low", null, { lab: [["Lower atmosphere: pressure, water vapor", () => V3(-6, 2.5, 6), 60, -60]] }], ["atmos", "ground"]],
  [["atmos", "slice"], ["street", "phone", st({ dot: [-10, -12], acc: 7 })]],
  ["satclose", "earthward", sc(false, 1), { card: ["L1 + L5", "TWO FREQUENCIES"] }],
  ["atmos", "iono"],
  [["atmos", "slice"], ["board", "gnss", bd("gnss", 1)]],
  [["atmos", "ground"], ["canyon", "street", cn({ bounce: 1 })]],
  ["atmos", "slice"],
] };
/* 22  Back at the subway stairs: blocked and bounced signals */
CH[22] = { S: [
  ["street", "stairs", st({ hide: 1 })],
  ["street", "stairs", st({ hide: 1 }), { cam: { move: "take", keys: ["stairs", (h) => ({ p: V3(h.SX + 0.6, 0.2, h.SZ), l: V3(h.SX - 7, 4.6, h.SZ), fov: 58 })] } }],   // v2.7: climbs out of the stairs; the old repeat swung the camera into the wall
  [["canyon", "street", cn({ block: 1 })], ["canyon", "up", cn({ block: 1, bounce: 1 })]],
  [["canyon", "high", cn({ dir: 1, bounce: 1 }), { cam: { move: "take", keys: ["high", "wide"] } }], ["canyon", "wide", cn({ dir: 1, bounce: 1 }), { cam: { move: "take", keys: ["wide", "street"] } }]],
  ["canyon", "rx", cn({ dir: 1, bounce: 1 }), { lab: [["Longer path", (h) => h.RX.clone().add(V3(-0.6, 3, -2)), -60, -60]], cam: { move: "take", keys: ["street", "rx"] } }],
  ["canyon", "up", cn({ bounce: 1 }), { cam: { move: "take", keys: ["rx", "up"] } }],
  [["canyon", "high", cn({ bounce: 1, ghost: 1 })], ["canyon", "rx", cn({ bounce: 1, ghost: 1 })]],
  [["canyon", "wide", cn({ dir: 1, bounce: 1 })], ["die", "screen", dl({ match: 2, peak: 0.5 })]],
  [["canyon", "high", cn({ bounce: 1, ghost: 1, nodot: 1 })], ["street", "over", st({ dot: [-16, -16], acc: 8 })]],
] };
/* 23  Open sky: five metres */
CH[23] = { S: [
  ["street", "corner", st({ dot: [-11, -10], acc: 6 }), { cam: { move: "take", keys: ["stairs", "top", "corner"] } }],
  [["street", "sky", st({})], ["orbit", "home", ob({ links: 1 })]],
  ["street", "aerial", st({ dot: [-9, -9], acc: 4 })],
  [["street", "top", st({ acc: 3 }), { cam: { move: "take", keys: ["top", "corner"] } }], ["street", "corner", st({ acc: 2.5 })]],
  ["street", "aerial", st({ acc: 5 }), { card: ["~5 m", "TYPICAL PHONE ACCURACY, OPEN SKY"] }],
  ["street", "phone", st({ acc: 5 })],
  [["park", "aerial", pk({ pf: 1 })], ["street", "over", st({ acc: 5 })]],
  ["street", "phone", st({ acc: 6 }), { lab: [["Uncertainty circle", LB.phone, 70, -60]] }],
  ["street", "corner", st({ acc: 6 })],
] };
/* 24  Try it yourself */
CH[24] = { S: [
  [["park", "fountain", pk({})], ["street", "phone", st({})]],
  ["street", "phone", st({ map: { scale: 18 } })],
  ["street", "phone", st({ dot: [-7.4, -8.2], map: { scale: 18 } })],
  ["house", "front", ho({})],
  [["house", "front", ho({ rays: 1 })], ["house", "inside", ho({ roof: 1 })], ["house", "phone", ho({ roof: 1 })]],
  [["house", "high", ho({ roof: 1, rays: 2 })], ["street", "phone", st({ acc: 12 })]],
  ["street", "phone", st({ acc: 6, map: { scale: 18 } })],
  [["street", "corner", st({ acc: 4 })], ["street", "phone", st({ acc: 4 })]],
] };
const ru = (o = {}) => (h) => { if (o.rays) h.showRays(true); h.phone.map({ dot: [0, 0], acc: 6, key: o.blank ? "blank" : "", nosig: 1, ...(o.map || {}) }); };
const sv = (o = {}) => (h, t) => h.linkAt(t, o.link ? 1 : 0);
const tm = (o = {}) => (h, t) => { h.pulseAt(t, o.p ? 1 : 0); h.phaseAt(t, o.p ? 1 : 0); };

/* 25  Help from closer than space */
CH[25] = { S: [
  ["house", "front", ho({ wh: 1 })],
  [["house", "inside", ho({ roof: 1, wifi: 1, wh: 1 }), { lab: [["Wi-Fi with a known location", (h) => h.router.getWorldPosition(V3()), 60, -60]] }], ["house", "tower", ho({ wh: 1 })]],
  [["house", "high", ho({ roof: 1, rays: 2, wifi: 1, wh: 1 })], ["house", "phone", ho({ roof: 1, wifi: 1, wh: 1 })]],
  ["board", "sensors", bd("imu"), { lab: [["Motion sensors", LB.part("imu"), 60, -60]] }],
  [["highway", "rail", hw({ portal: [0, 0.75] }), { cam: { move: "track", slide: 0.25 } }], ["highway", "portal", hw({ portal: [0.75, 1] }), { lab: [["Estimate drifting", (h) => h.dot.position.clone().add(V3(0, 1.2, 0)), 60, -60]], cam: { move: "push", travel: 0.12 } }]],   // v2.2 rail portal: signal drops at the mouth, dead reckoning drifts
  ["street", "phone", st({ map: { head: -1.2 } })],
  [["street", "corner", st({})], ["board", "sensors", bd("mag"), { lab: [["Compass", LB.part("mag"), 60, -60]] }]],
  [["street", "phone", st({ map: { head: 2.2 } })], ["street", "phone", st({ map: { head: 2.2 } }), { f: -6 }]],
] };
/* 26  The road the app chooses */
CH[26] = { S: [
  ["highway", "over", hw()],
  ["highway", "wide", hw()],
  ["highway", "over", hw({ dot: 1 }), { lab: [["Noisy fix", (h) => h.dot.position.clone().add(V3(0, 0.6, 0)), 60, -60]] }],
  [["highway", "over", hw({ snap: 1 }), { lab: [["Raw fix", (h) => h.ghost.position.clone().add(V3(0, 0.6, 0)), -70, -70], ["Drawn on the road", (h) => h.dot.position.clone().add(V3(0, 0.6, 0)), 70, 70]] }], ["highway", "wide", hw()]],
  ["highway", "side", hw()],
  [["street", "over", st({ dot: [-14, -2], acc: 4 })], ["street", "over", st({ dot: [-4, -12], acc: 4 })]],
  [["highway", "exit", hw()], ["highway", "over", hw({ dot: 1 })]],
  [["highway", "lot", hw()], ["street", "phone", st({ map: { route: [DOT0, [-8, 2], [3, 2], [3, 30]] } })]],
  ["orbit", "wide", ob({ bc: true })],
  ["highway", "lot", hw(), { o: [10, -6, 6] }],
] };
/* 27  No signal, still a position */
CH[27] = { S: [
  ["rural", "wide", ru({})],
  ["rural", "sky", ru({ rays: 1 })],
  [["rural", "road", ru({}), { cam: { move: "take", keys: ["road", (h) => ({ p: h.car.position.clone().add(V3(5, 1.5, 0.2)), l: h.phone.g.position.clone(), fov: 44 })] } }], ["rural", "pass", ru({}), { cam: { move: "take", keys: ["pass", "dash"] } }]],
  [["rural", "car", ru({})], ["rural", "phone", ru({})]],
  ["rural", "high", ru({ rays: 1 })],
  [["rural", "phone", ru({ blank: 1 })], ["control", "wall", (h) => h.paintWall(5)]],
  ["orbit", "close", ob({ links: 1, pulse: 1 })],
  ["rural", "phone", ru({ blank: 1 })],
  ["rural", "wide", ru({ rays: 1 })],
] };
/* 28  One-way broadcast: everyone listens at once */
CH[28] = { S: [
  [["orbit", "wide", ob({ bc: true })], ["orbit", "side", ob({ bc: true })]],
  [["satclose", "earthward", sc(false, 1)], ["orbit", "high", ob({ bc: true })]],
  [["street", "phone", st({})], ["timing", "tower", tm({})]],
  [["rural", "high", ru({ rays: 1 })], ["rural", "phone", ru({})]],
  [["survey", "flags", sv({})], ["board", "wide", bd("wifi")]],
] };
/* 29  GPS, Galileo, BeiDou, GLONASS */
CH[29] = { S: [
  ["orbit", "wide", ob({})],
  ["orbit", "side", ob({ bc: true })],
  [["orbit", "high", ob({ bc: true })], ["orbit", "wide", ob({ bc: true }), { card: ["4", "GLOBAL SYSTEMS"] }]],
  ["orbit", "side", ob({}), { lab: [["GNSS", LB.home, 60, 60]] }],
  [["board", "gnss", bd("gnss", 1)], ["board", "ant", bd(null, 1)]],
  ["canyon", "street", cn({})],
  [["canyon", "up", cn({ dir: 1 })], ["canyon", "high", cn({ dir: 1 })]],
  ["canyon", "up", cn({ bounce: 1 })],
  [["canyon", "rx", cn({ dir: 1 })], ["orbit", "home", ob({ links: 1 })]],
] };
/* 30  Centimetres: survey receivers */
CH[30] = { S: [
  [["survey", "harbor", sv({}), { cam: { move: "crane", drop: 0.25 } }], ["survey", "flags", sv({})]],
  [["survey", "base", sv({}), { lab: [["Known point", (h) => h.base.position.clone().add(V3(0, 0.1, 0)), 60, -60]] }], ["survey", "wide", sv({ link: 1 })]],
  [["survey", "rover", sv({ link: 1 })], ["survey", "wide", sv({ link: 1 })]],
  [["survey", "wave", sv({})], ["survey", "rover", sv({})]],
  [["survey", "ruler", sv({})], ["survey", "ruler", sv({}), { o: [0, 0, -2] }]],
  [["survey", "ruler", sv({}), { lab: [["Whole cycles?", (h) => h.ruler.position.clone(), 60, -60]] }], ["survey", "wave", sv({})]],
  [["survey", "rover", sv({ link: 1 })], ["survey", "wide", sv({ link: 1 }), { card: ["~2 cm", "WITH RTK CORRECTIONS"] }]],
  [["survey", "quay", sv({ link: 1 }), { cam: { move: "track", slide: 0.2 } }], ["orbit", "home", ob({ links: 1 })]],
] };
/* 31  Turning the problem around: timing */
CH[31] = { S: [
  ["timing", "yard", tm({}), { cam: { move: "crane", drop: 0.3 } }],
  ["timing", "puck", tm({}), { lab: [["Fixed, known position", (h) => h.puck.getWorldPosition(V3()), 60, -60]], cam: { move: "take", keys: ["yard", "puck"] } }],
  ["orbit", "home", ob({ links: 1 })],
  [["orbit", "close", ob({ links: 1 })], ["timing", "puck", tm({})]],
  [["timing", "inside", tm({}), { cam: { move: "take", keys: ["puck", "inside", "osc"] } }], ["timing", "osc", tm({}), { cam: { move: "push", travel: 0.08 } }]],
  [["timing", "tower", tm({ p: 1 })], ["timing", "sub", tm({ p: 1 })]],
  ["timing", "yard2", tm({ p: 1 }), { cam: { move: "orbit", arc: 22 } }],
  ["street", "phone", st({})],
  [["timing", "osc", tm({ p: 1 })], ["timing", "inside", tm({ p: 1 })]],
] };
/* 32  Your phone was the one doing the finding */
CH[32] = { S: [
  ["street", "corner", st({})],
  [["street", "over", st({ dot: [-16, -16], acc: 8 })], ["street", "corner", st({ acc: 2.5 })]],
  [["orbit", "wide", ob({ bc: true })], ["satclose", "hero", sc(false, 1)]],
  ["board", "ant", bd(null, 1)],
  [["orbit", "home", ob({ links: 1, pulse: 1 })], ["board", "gnss", bd("gnss", 1)]],
  [["street", "phone", st({ map: { head: -1.2, route: [DOT0, [-8, 2], [3, 2], [3, 30]] } })], ["street", "aerial", st({ acc: 2.5 })]],
  ["street", "sky", st({})],
  ["street", "street", st({}), { cam: { move: "push", travel: 0.2 } }],
] };
/* 0  Cold open (v2.1), re-timed v2.6: 6 shots, 26.0 s, voice slot pending (slate in the cold open script), no labels or cards. Music cue A under it. CO5 = open country with the new grass. */
CH[0] = { S: [
  ["street", "crane", st({ dot: [-16, -16], acc: 8 }), { cam: { move: "take", keys: [() => ({ p: V3(-20, 28, 4), l: V3(-16, 0, -16), fov: 40 }), () => ({ p: V3(-15, 6.5, 6), l: V3(-16, 0.5, -16), fov: 40 })] } }],
  ["orbit", "wide", ob({ links: 1, pulse: 1 }), { cam: { move: "pull", travel: 0.55 } }],
  ["satclose", "hero", (h, t, k) => { h.setOpen(true, Math.min(0.999, Math.max(0.001, ((k ?? 0.5) - 0.25) * 1.6))); h.cut.visible = true; }, { cam: { move: "orbit", arc: 28 } }],
  ["canyon", "high", cn({ bounce: 1 }), { cam: { move: "take", keys: [() => ({ p: V3(-70, 150, 4), l: V3(14, 0, 4), fov: 46 }), () => ({ p: V3(-46, 30, 3), l: V3(16, 14, 1), fov: 54 })] } }],
  ["rural", "road", ru({}), { cam: { move: "take", keys: [() => ({ p: V3(-52, 1.15, 9.5), l: V3(-20, 1.0, 1), fov: 46 }), () => ({ p: V3(-44, 4.2, 10.5), l: V3(-8, 0.8, 0), fov: 46 })] } }],
  ["street", "stairs", st({ dot: DOT0, acc: 2.5 }), { cam: { move: "take", keys: [(h) => ({ p: V3(h.SX + 0.8, 0.1, h.SZ), l: V3(h.SX - 7, 2.6, h.SZ), fov: 54 }), (h) => ({ p: V3(-13, 1.7, -4), l: V3(DOT0[0], 0.6, DOT0[1]), fov: 48 }), (h) => ({ p: h.cams.phone.p.clone(), l: h.cams.phone.l.clone(), fov: h.cams.phone.fov })] } }],
] };
