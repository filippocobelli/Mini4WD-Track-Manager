// Automated tests for Mini4WD Track Planner.
// - 3D engine in Node (Manifold): 200 mm straight sizes, closed solids, STL/OBJ/ZIP files
// - app in the browser (Playwright): track closing, lanes, generators, inventory, Workshop, language switch
// Usage: npm test   (optional PW_CHROMIUM = path to an already installed Chromium)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import Module from "manifold-3d/manifold.js";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let failed = 0, passed = 0;
const ok = (cond, name, extra = "") => { if (cond) { passed++; console.log(`  ✓ ${name}`); } else { failed++; console.log(`  ✗ ${name} ${extra}`); } };
const near = (a, b, tol) => Math.abs(a - b) <= tol;

/* ---------- 3D engine ---------- */
console.log("3D engine");
const W = await Module(); W.setup();
vm.runInThisContext(fs.readFileSync(path.join(root, "app", "engine3d.js"), "utf8"));
const E = globalThis.M4Engine.create(W);
{
  // reference: 200 mm straight of the MINI4WD 2 LANE DIY TRACK (MakerWorld 542904)
  const p = E.build({ type: "straight", L: 200 }).pieces[0];
  ok(near(p.size[0], 250.3, 0.2) && near(p.size[1], 200, 0.01) && near(p.size[2], 52.5, 0.01), "straight 200: size 250.3 × 200 × 52.5 mm", p.size.join(" × "));
  ok(near(p.volume, 178.9, 1), "straight 200: volume 178.9 cm³ like the original model", p.volume.toFixed(2));
}
for (const type of Object.keys(globalThis.M4Engine.TYPES)) {
  const r = E.build({ type });
  ok(r.pieces.length > 0 && r.pieces.every(p => p.status === "NoError" && p.volume > 1 && p.fit.ok), `${type}: valid solid that fits a 256×256 bed`, JSON.stringify(r.pieces.map(p => [p.status, p.fit.ok])));
}
{
  const r = E.build({ type: "curve", ang: 45, R: 480 });
  ok(r.split === 2 && r.pieces[0].qty === 2, "curve 45° R480 split in 2 for a 256 bed");
  const wv = E.build({ type: "wave", L: 240, A: 12, n: 1 }).pieces[0];
  ok(wv.status === "NoError" && near(wv.size[1], 240, 0.01) && wv.size[0] > 251 && wv.size[0] < 262, "wave 240: the section snakes sideways, ends in line", wv.size.join(" × "));
  const bkE = E.build({ type: "bank", ang: 90, R: 480, b: 20 });
  ok(bkE.ok && bkE.split >= 2 && bkE.pieces.every(p => p.status === "NoError" && p.size[2] > 52.5 + 238 * Math.tan(20 * Math.PI / 180) * 0.8), "banked curve 90° 20°: split to fit the bed, outside raised, every part a valid solid", bkE.pieces.map(p => p.size.map(Math.round).join("×")).join(" | "));
  const small = E.build({ type: "straight", L: 200 }, { bedX: 180, bedY: 180 });
  ok(!small.ok, "250 mm wide straight flagged as off a 180×180 bed");
  ok(E.pending() === 0, "WebAssembly memory freed after each piece");
  const m = E.build({ type: "jump" }).pieces[0].mesh, stl = globalThis.M4Engine.toSTL(m, "test");
  ok(stl.length === 84 + (m.tri.length / 3) * 50, "binary STL with the right size");
  ok(new TextDecoder().decode(globalThis.M4Engine.toOBJ(m)).split("\n").filter(l => l.startsWith("f ")).length === m.tri.length / 3, "OBJ with every face");
  const z = globalThis.M4Engine.zip([{ name: "a.txt", data: "test" }]);
  ok(z[0] === 0x50 && z[1] === 0x4b && z.length === 30 + 5 + 4 + 46 + 5 + 22, "valid ZIP");
}

/* ---------- layout solver (trace.js) ---------- */
console.log("Layout solver");
vm.runInThisContext(fs.readFileSync(path.join(root, "app", "trace.js"), "utf8"));
{
  const Tr = globalThis.M4Trace;
  const types = { S200: { kind: "straight", len: 200 }, S215: { kind: "straight", len: 215 }, S100: { kind: "straight", len: 100 }, C45: { kind: "curve", ang: 45, r: 198 }, RUP: { kind: "straight", len: 250, dz: 75 }, LC: { kind: "lane", len: 830 } };
  const cat = { straights: [{ id: "S200", len: 200 }, { id: "S215", len: 215 }, { id: "S100", len: 100 }], curve: { id: "C45", ang: 45, r: 198 }, ramps: [{ id: "RUP", len: 250, dz: 75 }], lookup: id => types[id] };
  const O = { x: 0, y: 0, h: 0, z: 0 }, R4 = Array(4).fill({ t: "C45", d: "R" });
  const half = Tr.run({ ...O }, [{ t: "S200" }, { t: "S215" }, { t: "S215" }, { t: "S200" }, ...R4], cat);
  const c1 = Tr.close(half, O, cat)[0];
  ok(c1 && !c1.custom && Tr.residual(Tr.run({ ...half }, c1.items, cat), O).dist < 0.01, "closes half an oval with kit pieces only");
  const c2 = Tr.close({ x: -137, y: 0, h: 0, z: 0 }, O, cat)[0];
  ok(c2 && c2.custom === 1 && c2.items[0].gen && Math.abs(c2.items[0].gen.L - 137) < 0.1, "a 137 mm gap becomes a made-to-measure straight");
  const c3 = Tr.close({ x: -250, y: 0, h: 0, z: 75 }, O, cat)[0];
  ok(c3 && c3.items.some(i => i.t === "RUP" && i.v === -1), "height difference closed with a down ramp");
  // sketch of the kit oval with Pat's v1.2 curves (22.5°, R486): the planner's default curve
  types.C22 = { kind: "curve", ang: 22.5, r: 486 }; const cat22 = { ...cat, curve: { id: "C22", ang: 22.5, r: 486 } }, R8 = Array(8).fill({ t: "C22", d: "R" });
  const ov = [{ t: "S200" }, { t: "S215" }, { t: "S215" }, { t: "S200" }, ...R8, { t: "S200" }, { t: "S215" }, { t: "S215" }, { t: "S200" }, ...R8];
  let p = { x: 300, y: 500, h: 0, z: 0 }; const pts = [];
  for (const it of ov) { const pc = Tr.pieceOf(it, cat22); for (let k = 0; k < 10; k++) { const q = Tr.step(p, { ...pc, ang: (pc.ang || 0) * k / 10, len: (pc.len || 0) * k / 10 }); pts.push({ x: q.x + Math.sin(pts.length) * 6, y: q.y }); } p = Tr.step(p, pc); }
  const fit = Tr.fitPath(pts, cat22, { lc: { id: "LC", len: 830 } });
  ok(!fit.err && !fit.open && fit.dev < 25 && fit.items.filter(i => i.t === "C22").length === 16 && fit.lc, "sketch of the kit oval rebuilt: closed, 16 curves of 22.5°, lane change", JSON.stringify({ n: fit.items && fit.items.length, c22: fit.items && fit.items.filter(i => i.t === "C22").length, lc: !!fit.lc, dev: fit.dev, open: fit.open }));
  const W = 400, H = 260, px = new Uint8ClampedArray(W * H * 4).fill(255);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const r = Math.hypot((x - 200) / 150, (y - 130) / 90); if (r > 0.8 && r < 1) for (let c = 0; c < 3; c++) px[4 * (y * W + x) + c] = 30; }
  const im = Tr.traceImage(px, W, H);
  ok(!im.err && im.band && Math.abs(im.bbox.w - 270) < 8 && Math.abs(im.bbox.h - 162) < 8, "image: centre line of a drawn ring", JSON.stringify(im.bbox));
}

/* ---------- app in the browser ---------- */
console.log("App");
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ["--use-gl=swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const errors = [];
page.on("pageerror", e => errors.push(e.message));
await page.route(/^https?:/, r => r.abort()); // no network: test the offline version
await page.goto("file://" + path.join(root, "desktop", "index.html"));
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(300);

// Pat's v1.2 curves (22.5°, Tamiya size) are the default for a new user
const v12 = await page.evaluate(() => {
  const g = geom(), a = analyse(g), need = bom(), c = typeMap().C22, bb = bbox(g);
  // a drawing is built with them, a bank takes 4 of them and gives them back
  const k = st.layout.findIndex(x => x.t === "C22"); sel = k; tab = "sum"; render(); const o = window._swap.find(o => o.kind === "bank"); doSwap(o);
  const banked = { exact: AN.exact, n: st.layout.filter(x => x.t === "BANK22").length, c22: st.layout.filter(x => x.t === "C22").length };
  sel = st.layout.findIndex(x => x.t === "BANK22"); render(); doSwap(window._swap.find(o => o.kind === "unbank")); const back = st.layout.filter(x => x.t === "C22").length;
  const pts = []; for (let i = 0; i < 160; i++) { const t = i / 160 * 2 * Math.PI; pts.push({ x: Math.cos(t) * 900, y: Math.sin(t) * 450 }); } runFit(pts, "draw", { autoScale: true });
  const drawn = st.layout.filter(x => typeMap()[x.t].kind === "curve").every(x => x.t === "C22" || typeMap()[x.t].prof || typeMap()[x.t].kind !== "curve");
  sel = null; tab = "ws"; return { curve: st.settings.curve, n16: need.c22, c45: need.c45 || 0, exact: a.exact, r: c.r, ang: c.ang, w: Math.round(bb.w), h: Math.round(bb.h), banked, back, drawn };
});
ok(v12.curve === "C22" && v12.n16 === 16 && v12.c45 === 0 && v12.exact && v12.r === 486 && v12.ang === 22.5, "new user: kit oval with 16 curves of 22.5° (Pat v1.2, centre radius 486 mm measured from the STL), closed", JSON.stringify(v12));
ok(v12.banked.exact && v12.banked.n === 1 && v12.banked.c22 === 12 && v12.back === 16 && v12.drawn, "v1.2 curves: drawings use them, 4 × 22.5° become one banked 90° and back", JSON.stringify(v12));
// an existing track made with 45° curves keeps them (and the rest of the suite runs on the v1.0 curves)
await page.evaluate(() => { const s = { ...JSON.parse(localStorage.getItem(KEY)), layout: PRESETS.ovale.items().map(x => x.t === "C22" ? { ...x, t: "C45" } : x).filter((x, i, a) => x.t !== "C45" || a.slice(0, i).filter(y => y.t === "C45").length < 8 || true), owned: { c45: 8 } }; delete s.settings.curve; s.layout = [{ t: "S200" }, { t: "S215" }, { t: "S215" }, { t: "S200" }, ...Array(4).fill({ t: "C45", d: "R" }), { t: "LC" }, ...Array(4).fill({ t: "C45", d: "R" })]; localStorage.setItem(KEY, JSON.stringify(s)); });
await page.reload(); await page.waitForTimeout(300);
const old = await page.evaluate(() => ({ curve: st.settings.curve, c45: st.layout.filter(x => x.t === "C45").length, exact: AN.exact, preset: PRESETS.ovale.items().filter(x => x.t === "C45").length }));
ok(old.curve === "C45" && old.c45 === 8 && old.exact && old.preset === 8, "existing track with 45° curves keeps them after the update", JSON.stringify(old));
const kit = await page.evaluate(() => ({ lc: !!st.types.find(t => t.id === "LC").est, est: st.parts.filter(p => ["s200","s215","s100","c22","c45","rampA","rampB","lcA","lcB","lcTopA","lcTopB"].includes(p.id) && (p.est || !p.g)).map(p => p.id), lcLen: st.types.find(t => t.id === "LC").len }));
ok(!kit.lc && kit.est.length === 0 && kit.lcLen === 830, "kit v1.2 pieces measured: lane change 830 mm, hours and grams from Pat's profiles", JSON.stringify(kit));
await page.evaluate(() => { const s = JSON.parse(JSON.stringify(st)); s.types = s.types.filter(t => t.id !== "C22"); s.types.find(t => t.id === "C45").est = true; s.types.push({ id: "X1", name: "Straight 185.2 (Workshop)", kind: "straight", len: 185.2, custom: true, parts: {} }); s.parts = s.parts.filter(x => x.id !== "c22"); localStorage.setItem(KEY, JSON.stringify(s)); });
await page.reload(); await page.waitForTimeout(500);
const mig = await page.evaluate(() => ({ t: st.types.map(t => t.id).slice(3, 5).join(), last: st.types.at(-1).id, p: st.parts.map(x => x.id).slice(3, 5).join(), est: !!st.types.find(t => t.id === "C45").est, kit: st.parts.find(x => x.id === "c22").kit }));
ok(mig.t === "C22,C45" && mig.last === "X1" && mig.p === "c22,c45" && !mig.est && mig.kit === 16, "update puts the 22.5° curve next to the 45° one in Catalogue and Inventory, own pieces last", JSON.stringify(mig));
await page.evaluate(() => { st.owned = {}; for (const x of st.parts) if (kitOf(x)) st.owned[x.id] = kitOf(x) * 2; st.settings.rnd.feat = { lc: true, jump: true }; tab = "inv"; renderPane(); });
await page.click('[data-act="rnd-stock"]'); await page.waitForTimeout(300);
const rs = await page.evaluate(() => ({ tab, n: rndRes ? rndRes.length : 0, note: rndNote, err: rndErr, kept: st.settings.rnd.feat.jump, cards: document.querySelectorAll(".cards .card, .cards > *").length }));
ok(rs.tab === "gen" && rs.n === 3 && !rs.err && /salt|jump/i.test(rs.note) && rs.kept, "Inventory → 3 tracks with the pieces in stock, options the stock can't do are skipped with a note", JSON.stringify(rs));
await page.evaluate(() => { const s = JSON.parse(JSON.stringify(st)); const h = s.types.find(t => t.id === "HILL"); h.len = 600; h.est = true; h.parts = { hill: 1 }; const w = s.types.find(t => t.id === "WALL"); w.len = 400; w.est = true; s.types = s.types.filter(t => !["RMOD", "S250", "S150"].includes(t.id)); localStorage.setItem(KEY, JSON.stringify(s)); });
await page.reload(); await page.waitForTimeout(500);
const pcs = await page.evaluate(() => { const T = typeMap(), e = (t, u) => zAt({ t: T[t], z0: 0, z1: 0 }, u); return { hill: [T.HILL.len, T.HILL.parts.hill, !!T.HILL.est, Math.round(e("HILL", .5))], wall: [T.WALL.len, !!T.WALL.est, Math.round(e("WALL", 231 / 377 - .001))], jump: Math.round(e("J200", .87)), ramp: T.RMOD && [T.RMOD.len, T.RMOD.dz, T.RMOD.parts.rd250], s250: !!T.S250 && T.S250.x }; });
ok(pcs.hill.join() === "400,2,false,50" && pcs.wall.join() === "377,false,82" && pcs.jump === 45 && pcs.ramp && pcs.ramp.join() === "1130,197,3" && pcs.s250, "pieces measured from the uploaded files: hill 400 (2 × 50 mm ramps), wall 377, jump 45 mm, rucdoc ramp 1130 × 197 and 250/150 straights", JSON.stringify(pcs));
// ramps shaped like Tamiya's slope; bank with approaches; supports asked once, wooden blocks listed
const tam = await page.evaluate(() => { const sl = []; let mx = 0; for (let i = 1; i <= 200; i++) { const d = (tamRamp(i / 200) - tamRamp((i - 1) / 200)) * 200; mx = Math.max(mx, d); } return { mid: +tamRamp(.5).toFixed(3), max: +mx.toFixed(3), top: +((1 - tamRamp(.9)) * 10).toFixed(3), bot: +(tamRamp(.1) * 10).toFixed(3) }; });
ok(Math.abs(tam.max - 1 / 0.82) < 0.02 && tam.top < tam.bot * 1.2 && tam.mid > 0.45 && tam.mid < 0.6, "ramp shape like Tamiya's slope: steepest 1.22 × the mean (22% mean = 15°), eased at both ends", JSON.stringify(tam));
const bkap = await page.evaluate(() => { st.layout = [{ t: "S200" }, { t: "S200" }]; sel = 1; render(); addPiece("BANK", "R"); const ids = st.layout.slice(-3).map(x => x.t).join(); const n = G.els.length, k = n - 2; const mid = bankTilt(G.els, k, .02, false).f, ap = bankTilt(G.els, k - 1, .5, false); return { ids, mid, ap: ap && +ap.f.toFixed(2), noAp: bankNoAp(G) }; });
ok(bkap.ids === "BAP,BANK,BAP" && bkap.mid === 1 && bkap.ap === 0.5 && bkap.noAp === 0, "a banked curve comes with an approach before and after; the curve is banked from its first millimetre, the approach twists", JSON.stringify(bkap));
const supQ = await page.evaluate(() => { st.settings.supMode = undefined; st.layout = PRESETS.rainbow.items(); render(); tab = "bom"; renderPane(); const q = !!document.querySelector('[data-act="sup-blocks"]'), n = AN.supports; document.querySelector('[data-act="sup-blocks"]')?.click(); const t = document.querySelector("#pane").textContent; return { q, n, mode: st.settings.supMode, rows: /Rialzi|Risers/.test(t) && / mm/.test(t), noPrint: !/Supporto rialzo|Raised support/.test(t) }; });
ok(supQ.q && supQ.mode === "blocks" && supQ.rows && supQ.noPrint, "raised track: asks once whether to print supports; with blocks it lists the heights and prints none", JSON.stringify(supQ));
await page.evaluate(() => { st.settings.supMode = undefined; save(); });

const res = await page.evaluate(() => {
  const out = {};
  for (const [k, p] of Object.entries(PRESETS)) { st.layout = p.items(); const a = analyse(geom()); out["preset " + k] = a.closed && Math.abs(a.lanes.A[0] + a.lanes.A[1] - a.lanes.B[0] - a.lanes.B[1]) < 1; }
  st.layout = PRESETS.ovale.items(); const need = bom();
  out["oval parts: 8 curves, 2+2 straights, 1 lane change"] = need.c45 === 8 && need.s200 === 2 && need.s215 === 2 && need.lcA === 1;
  st.settings.roomW = 300; st.settings.roomH = 180;
  const g = generate();
  out["alternatives: at least 3, all closed and inside 300×180"] = g.length >= 3 && g.every(c => analyse(geom(c.layout)).closed && Math.max(c.w, c.h) <= 3000 && Math.min(c.w, c.h) <= 1800);
  st.settings.rnd = { src: "room", feat: { lc: true, jump: true } };
  const r = randomGen();
  out["random: 3 closed tracks with lane change and jump"] = !!r.res && r.res.length === 3 && r.res.every(c => analyse(geom(c.layout)).closed && c.layout.some(x => x.t === "LC") && c.layout.some(x => x.t === "J200"));
  st.owned = {}; st.log = []; setOwned("c45", 3, "test"); setOwned("c45", 5, "test");
  out["inventory: repeated clicks merged into one history row"] = st.log.length === 1 && st.log[0].q === 5;
  return out;
});
for (const [k, v] of Object.entries(res)) ok(v, k);

await page.click('[data-tab="ws"]');
await page.waitForFunction(() => !wsBusy && (wsRes || engErr), null, { timeout: 60000 });
const ws = await page.evaluate(() => ({ err: engErr, label: wsRes && wsRes.pieces[0].label }));
const cl = await page.evaluate(() => {
  const out = {}, labels = () => closeOptions(geom()).map(o => o.edit ? editLabel(o) : itemsLabel(o.items));
  st.layout = PRESETS.ovale.items().slice(0, -3); CS.key = null;
  const o1 = closeOptions(geom()); applyClose(o1[0]);
  out["open track: first suggestion closes it exactly"] = AN.exact;
  st.layout = [{ t: "S200" }, { t: "S215" }, ...Array(2).fill({ t: "C45", d: "R" }), { t: "S200" }, ...Array(2).fill({ t: "C45", d: "R" }), { t: "S200" }, { t: "S200" }, ...Array(2).fill({ t: "C45", d: "R" }), { t: "S200" }, ...Array(2).fill({ t: "C45", d: "R" })]; CS.key = null;
  out["15 mm short: suggests swapping a straight"] = closeOptions(geom()).some(o => o.edit === "swap");
  st.layout = PRESETS.rainbow.items().filter(x => !(x.t === "RUP" && x.v === -1)); CS.key = null;
  const o3 = closeOptions(geom()).find(o => o.edit === "ins" && o.item.t === "RUP" && o.item.v === -1);
  if (o3) applyClose(o3);
  out["missing down ramp: suggests inserting it, track closes"] = !!o3 && AN.exact;
  return out;
});
for (const [k, v] of Object.entries(cl)) ok(v, k);
const big = await page.evaluate(() => { const pts = []; for (let i = 0; i < 200; i++) { const t = i / 200 * 2 * Math.PI; pts.push({ x: 6000 * Math.cos(t), y: 2500 * Math.sin(t) }); }
  const b = M4Trace.fitBestScale(pts, solverCat(true), { allowCustom: true, tol: 1 }); return { k: b.k, n: b.res.items.length, faithful: b.faithful }; });
ok(big.k < 0.5 && big.n <= 30 && big.faithful, "oval drawn zoomed out (12 m): shrunk to the smallest faithful track", JSON.stringify(big));
const sw = await page.evaluate(() => {
  const out = {}, pick = id => { render(); const k = window._swap.findIndex(o => o.id === id || o.kind === id); doSwap(window._swap[k]); };
  st.layout = PRESETS.ovale.items(); sel = 0; tab = "sum"; render(); pick("LC");
  out["swap a straight for the lane change: track closed again, piece kept"] = AN.exact && st.layout[0].t === "LC" && st.layout.filter(x => x.t === "LC").length === 2;
  st.layout = PRESETS.ovale.items(); sel = 0; render(); pick("J200");
  out["swap a straight for a jump: same length, nothing else changes"] = AN.exact && st.layout.length === 13 && st.layout[0].t === "J200";
  st.layout = PRESETS.ovale.items(); sel = 5; render(); pick("raise");
  out["raised curve: rainbow ramps around the 180° turn, still closed, 75 mm high"] = AN.exact && AN.maxZ === 75 && st.layout.filter(x => x.t === "RUP").length === 2;
  st.layout = PRESETS.rett.items(); sel = 0; render(); pick("HILL");
  out["swap for a 400 mm hill on a rectangle: closed again"] = AN.exact && st.layout[0].t === "HILL";
  return out;
});
for (const [k, v] of Object.entries(sw)) ok(v, k);
const rf = await page.evaluate(() => {
  const pts = []; for (let i = 0; i < 240; i++) { const t = i / 240 * 2 * Math.PI, rr = 1 + 0.28 * Math.sin(2 * t) + 0.18 * Math.cos(3 * t); pts.push({ x: 1150 * rr * Math.cos(t), y: 1350 * rr * Math.sin(t) }); }
  st.settings.fitLC = false; runFit(pts, "draw"); const before = AN.exact;
  commit(() => { st.layout.splice(Math.floor(st.layout.length * 0.55), 0, { t: "LC" }); const k = st.layout.findIndex((x, i) => i > 3 && x.t === "S200"); st.layout[k] = { t: "SAD" }; });
  const opened = !AN.exact; doRefit();
  return { before, opened, exact: AN.exact, lc: st.layout.filter(x => x.t === "LC").length, sad: st.layout.filter(x => x.t === "SAD").length, sketch: !!st.sketch };
});
ok(rf.before && rf.opened && rf.exact && rf.lc === 1 && rf.sad === 1 && rf.sketch, "drawn track + lane change and saddle added by hand: re-closed following the drawing, both kept", JSON.stringify(rf));
await page.evaluate(() => { st.layout = PRESETS.ovale.items(); render(); });
await page.click("#clearall");
const cleared = await page.evaluate(() => st.layout.length);
await page.click("#undo");
ok(cleared === 0 && await page.evaluate(() => st.layout.length === 13), "Clear empties the plan and Undo brings the track back");
await page.click('[data-tab="gen"]');
await page.click("#draw");
const box = await page.locator("#cv").boundingBox(), z = await page.evaluate(() => view.z);
const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
await page.mouse.move(cx + 1250 * z, cy); await page.mouse.down();
for (let i = 1; i <= 100; i++) { const t = i / 100 * 2 * Math.PI; await page.mouse.move(cx + 1250 * z * Math.cos(t), cy + 560 * z * Math.sin(t)); }
await page.mouse.up(); await page.waitForTimeout(500);
const dr = await page.evaluate(() => ({ fit: FIT, exact: AN.exact, draw: drawMode }));
const sm = await page.evaluate(() => { const pts = []; for (let i = 0; i < 160; i++) { const t = i / 160 * 2 * Math.PI; pts.push({ x: Math.sin(t) * 800, y: Math.sin(2 * t) * 350 + Math.cos(t) * 150 }); }
  st.settings.fitScale = 1; runFit(pts, "draw", { autoScale: true }); return { scale: FIT.scale, n: st.layout.length, faithful: FIT.faithful, open: FIT.open, exact: AN.exact, cross: FIT.cross, bridges: FIT.bridges && FIT.bridges.made.length, clear: FIT.bridges && FIT.bridges.made[0] && FIT.bridges.made[0].clear }; });
ok(sm.faithful && sm.n <= 35 && !sm.open && sm.exact && sm.cross === 0 && sm.bridges === 1 && sm.clear >= 60, "small figure-eight drawing: scale with the fewest pieces (≤ 35), faithful, bridge at the crossing, closed", JSON.stringify(sm));
ok(dr.fit && !dr.fit.open && dr.exact && !dr.draw, "drawing with the mouse becomes a closed track", JSON.stringify(dr));
const png = await page.evaluate(() => { const c = document.createElement("canvas"); c.width = 600; c.height = 380; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 600, 380); x.strokeStyle = "#222"; x.lineWidth = 28; x.beginPath(); x.moveTo(150, 60); x.lineTo(450, 60); x.arc(450, 190, 130, -Math.PI / 2, Math.PI / 2); x.lineTo(150, 320); x.arc(150, 190, 130, Math.PI / 2, Math.PI * 1.5); x.stroke(); return c.toDataURL("image/png"); });
const tmpPng = path.join(root, "dist", "test-oval.png"); fs.mkdirSync(path.dirname(tmpPng), { recursive: true }); fs.writeFileSync(tmpPng, Buffer.from(png.split(",")[1], "base64"));
await page.setInputFiles("#imgfile", tmpPng); await page.waitForFunction(() => FIT && FIT.src === "image", null, { timeout: 20000 });
const ig0 = await page.evaluate(() => ({ auto: st.settings.imgAuto, exact: AN.exact }));
await page.evaluate(() => { st.settings.imgAuto = 0; st.settings.imgW = 300; fitImage(); });
const ig = await page.evaluate(() => ({ fit: FIT, exact: AN.exact, w: bbox(G).w }));
ok(ig0.auto === 1 && ig0.exact && !ig.fit.open && ig.exact && ig.fit.dev < 30 && Math.abs(ig.w - 3270) < 150, "image of a layout: automatic scale, then a given width, closed both times", JSON.stringify({ ig0, ig }));
await page.evaluate(() => { st.settings.fitLC = true; });
await page.setInputFiles("#imgfile", path.join(root, "tests", "fixtures", "track-3lane.png"));
await page.waitForFunction(() => FIT && FIT.src === "image" && IMG && IMG.name === "track-3lane", null, { timeout: 30000 });
const p3 = await page.evaluate(() => ({ lanes: IMG.tr.lanes, w: Math.round(IMG.size.w), exact: AN.exact, dev: FIT.dev, cross: FIT.cross, lc: FIT.lc, br: FIT.bridges && FIT.bridges.made.length, maxZ: AN.maxZ, sup: AN.supports }));
const parts = await page.evaluate(() => st.types.filter(t => t.gen && t.gen.spec.type === "ramp").map(x => [x.gen.spec.L, Object.values(x.parts)[0]]));
ok(parts.length >= 1 && parts.every(([L, n]) => n === Math.ceil(L / 252)) && parts.some(([L, n]) => n === 2), "bridge ramps: as many printed parts as a 256 mm bed needs (2 for those over 252 mm)", JSON.stringify(parts));
ok(p3.lanes === 3 && Math.abs(p3.w - 4830) < 300 && p3.exact && p3.dev < 30 && p3.cross === 0 && p3.br === 1 && p3.maxZ >= 60 && p3.sup > 0 && p3.lc, "3-lane track editor picture (grid, colours, text, bridge): 3 lanes, real scale, closed, bridge with supports built", JSON.stringify(p3));
// editor picture where plain pieces are only lane lines on white (crossing on the start straight)
await page.setInputFiles("#imgfile", path.join(root, "tests", "fixtures", "track-lines-only.png"));
await page.waitForFunction(() => FIT && FIT.src === "image" && IMG && IMG.name === "track-lines-only", null, { timeout: 30000 });
const lo = await page.evaluate(() => { const b = bbox(G), br = FIT.bridges && FIT.bridges.made[0]; return { lanes: IMG.tr.lanes, band: IMG.tr.band, cross: M4Trace.selfCross(IMG.tr.pts), exact: AN.exact, w: Math.round(b.w), h: Math.round(b.h), br: FIT.bridges && FIT.bridges.made.length, slope: br && br.slope, left: crossings(geom()) }; });
ok(lo.band && lo.lanes === 3 && lo.cross === 1 && lo.exact && lo.br === 1 && lo.left === 0 && lo.slope <= 0.25 && Math.abs(lo.h / lo.w - 490 / 250) < 0.25, "picture with plain pieces drawn as lines only: traced with its crossing, closed, bridge with gentle ramps (across the lap start)", JSON.stringify(lo));
const wv2 = await page.evaluate(() => { const k = st.layout.findIndex(x => x.t === "S200"); sel = k; tab = "sum"; render(); const o = window._swap.find(o => o.id === "WAVE"); return { has: !!o, icon: !!document.querySelector('[data-add="WAVE"]'), spec: JSON.stringify(specOf(typeMap().WAVE)) }; });
ok(wv2.has && wv2.icon && wv2.spec === '{"type":"wave","L":240,"A":12,"n":1}', "wave piece: in the palette, offered by Swap, made in the Workshop", JSON.stringify(wv2));
await page.evaluate(() => { sel = null; });
await page.evaluate(() => { tab = "bom"; renderPane(); });
ok(await page.evaluate(() => document.querySelectorAll("#pane a.ab.sm[href*='makerworld']").length > 0 && document.querySelectorAll("#pane [data-gen]").length > 0), "parts to print: MakerWorld links and Make STL buttons");
await page.click("#pane [data-gen]"); await page.waitForFunction(() => !wsBusy && wsRes && tab === "ws", null, { timeout: 60000 });
ok(await page.evaluate(() => tab === "ws" && wsRes.ok), "Make STL opens the Workshop with that piece");
ok(!ws.err && ws.label === "straight 200mm", "Workshop: the engine starts in the browser and builds the straight", JSON.stringify(ws));

// auto re-close after an edit, keeping the drawn shape
const ac = await page.evaluate(() => { st.settings.curve = "C22"; // drawn tracks: built with the v1.2 curves, as for a new user

  const pts = []; for (let i = 0; i < 200; i++) { const t = i / 200 * 2 * Math.PI; pts.push({ x: Math.sin(t) * 1000, y: Math.sin(2 * t) * 450 }); }
  st.settings.fitLC = false; st.settings.autoClose = 1; runFit(pts, "draw", { autoScale: true });
  const n0 = st.layout.length, ex0 = AN.exact;
  const k = st.layout.findIndex((x, i) => i > st.layout.length / 2 && x.t === "S200"); sel = k; render(); addPiece("LC");
  const ins = { exact: AN.exact, lc: st.layout.filter(x => x.t === "LC").length, cross: crossings(geom()) };
  document.querySelector("#undo").click(); const un = { n: st.layout.length, lc: st.layout.filter(x => x.t === "LC").length };
  document.querySelector("#redo").click();
  const r = st.layout.findIndex(x => { const t = typeMap()[x.t]; return t && t.dz; }); sel = r; tab = "sum"; render();
  const opts = window._swap.map(o => o.kind); doSwap(window._swap.find(o => o.kind === "gen"));
  const sw = { exact: AN.exact, cross: crossings(geom()) };
  sel = 3; render(); document.querySelector("#del").click();
  const de = { exact: AN.exact, lc: st.layout.filter(x => x.t === "LC").length, cross: crossings(geom()) };
  const rm5 = st.layout[5].t + "/" + (typeMap()[st.layout[5].t] || {}).dz; st.layout.splice(5, 1); save(); render(); const open = !AN.exact, btn = document.querySelector("#closebtn").classList.contains("on");
  document.querySelector("#closebtn").click();
  const closed = AN.exact; sel = null; tab = "ws"; render();
  const msg = (document.querySelector(".toast") || document.querySelector("#toast") || {}).textContent;
  return { n0, ex0, ins, un, opts, sw, de, open, btn, closed, rm5, msg };
});
ok(ac.ex0 && ac.ins.exact && ac.ins.lc === 1 && ac.ins.cross === 0, "drawn track + lane change inserted: closes again by itself, bridge kept", JSON.stringify(ac.ins));
ok(ac.un.n === ac.n0 && ac.un.lc === 0, "one Undo goes back to before the edit", JSON.stringify(ac.un));
ok(ac.opts.includes("gen") && ac.sw.exact && ac.sw.cross === 0, "bridge ramp swapped for a gentler one: still closed and bridged", JSON.stringify(ac.sw));
ok(ac.de.exact && ac.de.lc === 1 && ac.de.cross === 0, "piece deleted from a drawn track: closed again, lane change kept", JSON.stringify(ac.de));
ok(ac.open && ac.btn && ac.closed, "Close button: lit when the track is open, closes it", JSON.stringify({ open: ac.open, btn: ac.btn, closed: ac.closed, rm5: ac.rm5, msg: ac.msg }));

// supports never stand on the track that passes under a bridge
const sup = await page.evaluate(() => { st.settings.curve = "C22"; // drawn tracks: built with the v1.2 curves, as for a new user

  const pts = []; for (let i = 0; i < 200; i++) { const t = i / 200 * 2 * Math.PI; pts.push({ x: Math.sin(t) * 1000, y: Math.sin(2 * t) * 450 }); }
  st.settings.fitLC = false; runFit(pts, "draw", { autoScale: true });
  const g = geom(), W = st.settings.width, sl = supportList(g, true); let worst = Infinity;
  for (const s of sl) for (const e of g.els) { const k = 40; for (let i = 0; i <= k; i++) { const u = i / k, z = zAt(e, u); if (z > s.z - 30) continue;
    const p = pointAt(e, u, 0), c = Math.cos(s.p.h), sn = Math.sin(s.p.h);
    for (let o = -W / 2; o <= W / 2; o += W / 8) { const q = { x: s.p.x - sn * o, y: s.p.y + c * o }; worst = Math.min(worst, Math.hypot(q.x - p.x, q.y - p.y)); } } }
  const txt = document.querySelector("#pane").innerText; tab = "ws"; render();
  return { n: sl.length, an: AN.supports, worst, txt: /Supporti: tutti a terra|Supports: all on the floor/.test(txt) };
});
ok(sup.n > 0 && sup.n === sup.an && sup.worst >= 238 / 2 && sup.txt, "bridge supports stand on the floor, never on the lower track", JSON.stringify(sup));

// My tracks: save a drawn track to the list, load it back, file round trip, delete
const lib = await page.evaluate(() => {
  localStorage.removeItem(LIBKEY);
  const pts = []; for (let i = 0; i < 160; i++) { const t = i / 160 * 2 * Math.PI; pts.push({ x: Math.cos(t) * 900, y: Math.sin(t) * 450 }); }
  runFit(pts, "draw", { autoScale: true }); st.name = "Ovale disegnato"; const n = st.layout.length, ids = st.layout.map(x => x.t).join();
  document.querySelector("#savebtn").click();
  const listed = tab === "file" && /Ovale disegnato/.test(document.querySelector("#pane").innerText);
  document.querySelector("[data-preset]").click(); const other = st.layout.length;
  document.querySelector("[data-lib-load]").click();
  const back = st.layout.map(x => x.t).join() === ids && !!st.sketch && AN.exact;
  window._snap = JSON.stringify(snapshot());
  return { n, listed, other, back, count: libGet().length };
});
ok(lib.listed && lib.back && lib.count === 1 && lib.other !== lib.n, "My tracks: Save puts the drawn track in the list, Load brings it back (pieces, drawing, closed)", JSON.stringify(lib));
const snapFile = path.join(os.tmpdir(), "m4wd-track.json"); fs.writeFileSync(snapFile, await page.evaluate(() => window._snap));
await page.evaluate(() => { document.querySelector("[data-preset]").click(); tab = "file"; renderPane(); });
await page.setInputFiles("#jsonfile", snapFile); await page.waitForTimeout(400);
const lib2 = await page.evaluate(() => { const ok1 = st.name === "Ovale disegnato" && AN.exact; const del = () => document.querySelector("[data-lib-del]").click(); del(); const armed = libGet().length === 1 && /Elimina\?|Delete\?/.test(document.querySelector("#pane").innerText); del(); return { ok1, armed, left: libGet().length }; });
ok(lib2.ok1 && lib2.armed && lib2.left === 0, "JSON file opened back into the planner; ✕ asks once more, then deletes", JSON.stringify(lib2));
await page.evaluate(() => { tab = "ws"; renderPane(); });

// share link, print sheet, colours, previews, banked curve
const sh = await page.evaluate(async () => {
  localStorage.removeItem(LIBKEY); document.querySelector("[data-preset]") || (tab = "file", render());
  tab = "file"; render(); document.querySelector("[data-preset]").click(); st.name = "Mio ovale"; save();
  const mine = st.layout.map(x => x.t).join();
  const other = PRESETS.salto ? PRESETS.salto.items() : PRESETS[Object.keys(PRESETS)[3]].items();
  const keep = st.layout; st.layout = other; st.name = "Condiviso"; const code = await encodeShare(snapshot()); st.layout = keep; st.name = "Mio ovale"; render();
  location.hash = "#t=" + code; await openSharedFromHash();
  return { code: code[0], len: code.length, got: st.layout.map(x => x.t).join() === other.map(x => x.t).join(), name: st.name, kept: libGet().some(t => t.layout.map(x => x.t).join() === mine), hash: location.hash };
});
ok(sh.code === "z" && sh.got && sh.name === "Condiviso" && sh.kept && sh.hash === "", "share link: the track travels in the address (compressed); opening it keeps the previous track in My tracks", JSON.stringify(sh));
const pr = await page.evaluate(() => { const h = sheetHTML(), sv = exportSVG(); return { plan: /<svg[^>]*width="100%"/.test(h), grid: /stroke="#ccd"/.test(h), order: /Ordine di montaggio|Building order/.test(h), parts: /Da stampare|To print/.test(h), nums: (h.match(/<circle /g) || []).length, pattern: /url\(#gp\)/.test(sv) || /url\(#gp\)/.test(h), n: st.layout.length }; });
ok(pr.plan && pr.grid && pr.order && pr.parts && pr.nums === pr.n && !pr.pattern, "print sheet: plan to scale with grid and numbered pieces, building order, parts list", JSON.stringify(pr));
const co = await page.evaluate(() => { st.settings.curve = "C45";
  tab = "file"; render(); document.querySelector("[data-preset]").click();
  tab = "bom"; render(); document.querySelector('[data-col-all="w"]').click();
  const k = st.layout.findIndex(x => x.t === "C45"); sel = k; tab = "sum"; render();
  const sc = document.querySelector("#c-scope"); sc.value = "same"; sc.dispatchEvent(new Event("change", { bubbles: true }));
  document.querySelector('[data-col="r"]').click();
  const by = bomByColor(), body = document.querySelector('#cv g[data-i] path.body[style*="fill"]');
  sel = st.layout.findIndex(x => x.t === "S200"); render(); const o = window._swap.find(o => o.id === "J200"); const at = sel; doSwap(o);
  const kept = st.layout[at].c; tab = "bom"; render(); const table = !!document.querySelector(".bycol");
  const sn = snapshot(); sel = null;
  return { red: by.r && by.r.c45, white: !!by.w, body: !!body, kept, table, snapCols: sn.colors.map(c => c.id).sort().join("") };
});
ok(co.red >= 2 && co.white && co.body && co.kept === "w" && co.table && co.snapCols === "rw", "colours: whole track, all pieces of a kind, kept on swaps, parts split by colour, saved with the track", JSON.stringify(co));
const th = await page.evaluate(() => { st.name = "Con anteprima"; libSave(); tab = "file"; render(); const t = libGet().find(x => x.name === "Con anteprima"); const s = document.querySelector("#libsort"); s.value = "len"; s.dispatchEvent(new Event("change", { bubbles: true })); return { thumb: !!(t.thumb && t.thumb.d && t.thumb.len > 1000), svg: document.querySelectorAll("svg.thumb path").length >= 2, sort: LIBSORT }; });
ok(th.thumb && th.svg && th.sort === "len", "My tracks: preview with length and size, sort by length", JSON.stringify(th));
const bk = await page.evaluate(() => { st.settings.curve = "C45"; tab = "file"; render(); document.querySelector("[data-preset]").click(); const j0 = AN.joints; const k = st.layout.findIndex(x => x.t === "C45"); sel = k; tab = "sum"; render(); const o = window._swap.find(o => o.kind === "bank"); doSwap(o); const r = { joints: AN.joints - j0, has: !!o, exact: AN.exact, banks: st.layout.filter(x => x.t === "BANK").length, spec: JSON.stringify(specOf(typeMap().BANK)), feat: !!document.querySelector('#cv g[data-i] path.feat') }; sel = st.layout.findIndex(x => x.t === "BANK"); render(); r.back = window._swap.some(o => o.kind === "unbank"); r.note = /4 parti|4 parts/.test(document.querySelector("#pane").innerText); sel = null; tab = "ws"; render(); return r; });
ok(bk.has && bk.exact && bk.banks === 1 && bk.spec === '{"type":"bank","ang":90,"R":198,"b":20,"ap":1}' && bk.feat && bk.back && bk.note && bk.joints === 2, "banked curve: two 45° become one banked 90° printed in 4 parts (clips counted), still closed, can go back", JSON.stringify(bk));

const en = await page.evaluate(() => ({ lang: document.documentElement.lang, tab: document.querySelector('[data-tab="inv"]').textContent }));
ok(en.lang === "en" && en.tab === "Inventory", "starts in English", JSON.stringify(en));
await page.click("#lang");
await page.waitForFunction(() => !wsBusy && wsRes, null, { timeout: 60000 });
const it = await page.evaluate(() => ({ lang: document.documentElement.lang, tab: document.querySelector('[data-tab="inv"]').textContent, saved: localStorage.getItem("m4wd-lang"), label: wsRes.pieces[0].label, pane: document.getElementById("pane").textContent }));
ok(it.lang === "it" && it.tab === "Magazzino" && it.saved === "it" && it.label === "rettilineo 200mm" && /Piatto della stampante/.test(it.pane), "IT/EN button switches to Italian and remembers it", JSON.stringify({ ...it, pane: undefined }));
await page.reload(); await page.waitForTimeout(300);
ok(await page.evaluate(() => document.documentElement.lang === "it" && document.getElementById("lang").textContent === "EN"), "Italian kept after reload");
ok(errors.length === 0, "no JavaScript errors on the page", errors.join(" | "));
await browser.close();

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
