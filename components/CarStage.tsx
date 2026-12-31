"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type * as ThreeNS from "three";

// Three.js is loaded lazily (dynamic import in the effect) so the hero
// headline and page shell render before the heavy 3D chunk arrives.
let THREE: typeof ThreeNS;
import { WhatsAppCTA } from "./Chrome";
import CarVisual from "./CarVisual";
import { SAMPLE_LABEL } from "@/lib/site";

/**
 * Procedural 3D car — every panel, wheel and light is code geometry.
 * No AI imagery, no model files, no copied brand trade dress.
 * Scroll drives four chapters: auction spotlight -> ship -> road -> keys.
 */

const PAINTS = [
  { name: "Rosso", hex: "#8E0000" },
  { name: "Giallo", hex: "#E8A90C" },
  { name: "Nero", hex: "#101013" },
  { name: "Grigio", hex: "#84898F" },
  { name: "Blu", hex: "#14315E" },
  { name: "Bianco", hex: "#ECECE8" },
];

const CHAPTERS = [
  { k: "01 — Japan auction", title: "Graded under the spotlight.", body: "Auction sheet first. Grade, mileage and photos explained before any deposit — no sheet, no bid." },
  { k: "02 — Ship to Mombasa", title: "25–35 days at sea.", body: "RoRo vessel, ship name shared, arrival estimate updated if it slips. No silent months." },
  { k: "03 — Road to Kampala", title: "Cleared, bonded, driven home.", body: "Mombasa clearing, transit bond, carrier via Malaba/Busia. Landed cost in writing, line by line." },
  { k: "04 — Keys in hand", title: "Taxes paid. Plates on. Yours.", body: "URA clearance, registration and logbook — roughly 7–10 weeks from auction to driveway." },
];

/* ---------------- car construction (pure geometry, lofted) ----------------
   Body and glasshouse are lofted through cross-sections like a real car
   surface: tumblehome, shoulder and hip lines, tapered nose and tail.
   No model files, no AI imagery, no brand trade dress. */

type Station = { x: number; w: number; top: number; bot: number; crown: number };

const RING: [number, number][] = [
  [0, 1], [0.34, 0.997], [0.62, 0.982], [0.82, 0.945], [0.94, 0.875],
  [0.995, 0.76], [1, 0.60], [0.992, 0.42], [0.962, 0.24], [0.895, 0.10],
  [0.74, 0.028], [0.42, 0.004], [0, 0],
];

function catmull(p0: number, p1: number, p2: number, p3: number, t: number) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

function sampleStations(st: Station[], samples: number): Station[] {
  const out: Station[] = [];
  for (let i = 0; i < samples; i++) {
    const f = (i / (samples - 1)) * (st.length - 1);
    const k = Math.min(st.length - 2, Math.floor(f));
    const t = f - k;
    const g = (key: keyof Station) => catmull(
      st[Math.max(0, k - 1)][key], st[k][key], st[k + 1][key],
      st[Math.min(st.length - 1, k + 2)][key], t);
    out.push({ x: g("x"), w: g("w"), top: g("top"), bot: g("bot"), crown: g("crown") });
  }
  return out;
}

function loft(stations: Station[], samples: number, archCut = false) {
  const ring: [number, number][] = [
    ...RING,
    ...RING.slice(1, -1).reverse().map(([z, y]) => [-z, y] as [number, number]),
  ];
  const secs = sampleStations(stations, samples);
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  secs.forEach((s, i) => {
    ring.forEach(([zf, yf], j) => {
      const crownScale = yf > 0.8 ? 1 - (1 - s.crown) * ((yf - 0.8) / 0.2) : 1;
      const y = s.bot + yf * (s.top - s.bot);
      let z = zf * s.w * crownScale;
      if (archCut && Math.abs(z) > 0.5) {
        // Recess the flank inside each wheel arch so the solid loft
        // never bulges through the tyre: inside the arch radius the
        // body tucks to |z|<=0.60 (behind the wheel), blending back
        // to the full flank outside it.
        for (const cx of [1.45, -1.45]) {
          const d = Math.hypot(s.x - cx, y - 0.41);
          if (d < 0.56) {
            const t = Math.min(1, Math.max(0, (d - 0.44) / 0.12));
            const smooth = t * t * (3 - 2 * t);
            const cap = 0.60 + smooth * 0.36;
            if (Math.abs(z) > cap) z = Math.sign(z) * cap;
          }
        }
      }
      pos.push(s.x, y, z);
      uv.push(i / (samples - 1) * 6, j / ring.length);
    });
  });
  const R = ring.length;
  for (let i = 0; i < samples - 1; i++) for (let j = 0; j < R; j++) {
    const a = i * R + j, b = i * R + (j + 1) % R, c = (i + 1) * R + j, d = (i + 1) * R + (j + 1) % R;
    idx.push(a, c, b, b, c, d);
  }
  // end caps fanned to an inset centre point
  const cap = (sec: Station, flip: boolean) => {
    const ci = pos.length / 3;
    pos.push(sec.x + (flip ? 0.05 : -0.05), (sec.top + sec.bot) / 2, 0); uv.push(0, 0.5);
    const base = flip ? (samples - 1) * R : 0;
    for (let j = 0; j < R; j++) {
      const a = base + j, b = base + (j + 1) % R;
      if (flip) idx.push(ci, b, a); else idx.push(ci, a, b);
    }
  };
  cap(secs[0], false); cap(secs[samples - 1], true);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function canvasTexture(size: number, draw: (c: CanvasRenderingContext2D, s: number) => void, repeat = 1) {
  const cv = document.createElement("canvas"); cv.width = cv.height = size;
  draw(cv.getContext("2d")!, size);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(repeat, repeat);
  tex.anisotropy = 8; tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const meshTex = () => canvasTexture(256, (c, s) => {
  c.fillStyle = "#0a0a0b"; c.fillRect(0, 0, s, s);
  c.strokeStyle = "#3d4046"; c.lineWidth = 3;
  for (let i = -s; i < s * 2; i += 18) {
    c.beginPath(); c.moveTo(i, 0); c.lineTo(i + s, s); c.stroke();
    c.beginPath(); c.moveTo(i + s, 0); c.lineTo(i, s); c.stroke();
  }
}, 6);

const treadTex = () => canvasTexture(256, (c, s) => {
  c.fillStyle = "#808080"; c.fillRect(0, 0, s, s);
  c.fillStyle = "#2a2a2a";
  for (let x = 0; x < s; x += 32) {
    c.save(); c.translate(x + 8, 0); c.rotate(0.5); c.fillRect(-5, -20, 10, s * 0.62); c.restore();
    c.save(); c.translate(x + 24, s); c.rotate(-0.5 + Math.PI); c.fillRect(-5, -20, 10, s * 0.62); c.restore();
  }
  c.fillRect(0, s * 0.47, s, 7);
}, 10);

const discTex = () => canvasTexture(256, (c, s) => {
  const g = c.createRadialGradient(s/2, s/2, 20, s/2, s/2, s/2);
  g.addColorStop(0, "#33363b"); g.addColorStop(0.75, "#4b4f55"); g.addColorStop(1, "#2c2f34");
  c.fillStyle = g; c.beginPath(); c.arc(s/2, s/2, s/2, 0, 7); c.fill();
  c.fillStyle = "#26282c";
  for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + ring * 0.17, r = s * (0.30 + ring * 0.085);
    c.beginPath(); c.arc(s/2 + Math.cos(a) * r, s/2 + Math.sin(a) * r, 4.5, 0, 7); c.fill();
  }
  c.strokeStyle = "rgba(40,42,46,.55)"; c.lineWidth = 5;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    c.beginPath(); c.arc(s/2, s/2, s * 0.40, a, a + 0.5); c.stroke();
  }
});

const sidewallTex = () => canvasTexture(512, (c, s) => {
  c.clearRect(0, 0, s, s);
  c.strokeStyle = "rgba(210,210,210,.5)"; c.lineWidth = 3;
  c.beginPath(); c.arc(s/2, s/2, s * 0.465, 0, 7); c.stroke();
  c.beginPath(); c.arc(s/2, s/2, s * 0.345, 0, 7); c.stroke();
  c.fillStyle = "rgba(225,225,225,.78)";
  c.font = `700 ${s * 0.045}px Arial`; c.textAlign = "center"; c.textBaseline = "middle";
  const text = "205/55 R17 · RADIAL · ALL SEASON · ";
  for (let i = 0; i < text.length; i++) {
    const a = (i / text.length) * Math.PI * 2;
    c.save();
    c.translate(s/2 + Math.cos(a) * s * 0.405, s/2 + Math.sin(a) * s * 0.405);
    c.rotate(a + Math.PI / 2); c.fillText(text[i], 0, 0); c.restore();
  }
});

const plateTex = () => canvasTexture(256, (c, s) => {
  c.fillStyle = "#e8e6da"; c.fillRect(0, 0, s, s * 0.5);
  c.fillStyle = "#151515"; c.font = `800 ${s * 0.17}px Arial`;
  c.textAlign = "center"; c.fillText("UG · SAMPLE", s / 2, s * 0.33);
});

function tube(points: [number, number, number][], radius: number, mat: ThreeNS.Material, seg = 40) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, seg, radius, 8), mat);
}

function wheelFactory(shared: { tread: ThreeNS.Texture; disc: ThreeNS.Texture; side: ThreeNS.Texture }) {
  return (outer: 1 | -1) => {
    const g = new THREE.Group();
    // tyre: lathe profile with rounded shoulders
    const prof: [number, number][] = [
      [0.295, -0.115], [0.345, -0.128], [0.372, -0.105], [0.395, -0.055],
      [0.398, 0], [0.395, 0.055], [0.372, 0.105], [0.345, 0.128], [0.295, 0.115],
    ];
    const tireGeo = new THREE.LatheGeometry(prof.map(([r, z]) => new THREE.Vector2(r, z)), 56);
    const tire = new THREE.Mesh(tireGeo, new THREE.MeshStandardMaterial({
      // Neutral black rubber: low env response so paint/rim-light
      // colour never tints the tyre, whatever the configurator paint.
      color: 0x121315, roughness: 0.96, metalness: 0, envMapIntensity: 0.12,
      bumpMap: shared.tread, bumpScale: 0.6,
    }));
    tire.rotation.x = Math.PI / 2;
    g.add(tire);
    // sidewall lettering ring (outer face)
    const sw = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.355, 56),
      new THREE.MeshStandardMaterial({ map: shared.side, color: 0x8f9296, transparent: true, alphaTest: 0.04, roughness: 0.95, metalness: 0, envMapIntensity: 0.1, polygonOffset: true, polygonOffsetFactor: -1 }));
    sw.position.z = outer * 0.122;
    if (outer < 0) sw.rotation.y = Math.PI;
    g.add(sw);
    // brake disc with drilled pattern + red caliper
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.028, 40),
      new THREE.MeshStandardMaterial({ color: 0x3f4349, metalness: 0.85, roughness: 0.45, envMapIntensity: 0.5 }));
    disc.rotation.x = Math.PI / 2; disc.position.z = outer * 0.045;
    g.add(disc);
    const discFace = new THREE.Mesh(new THREE.CircleGeometry(0.205, 40),
      new THREE.MeshStandardMaterial({ map: shared.disc, color: 0x9ba0a6, metalness: 0.7, roughness: 0.5, envMapIntensity: 0.45 }));
    discFace.position.z = outer * 0.061;
    if (outer < 0) discFace.rotation.y = Math.PI;
    g.add(discFace);
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.21, 0.07),
      new THREE.MeshPhysicalMaterial({ color: 0x2e3136, roughness: 0.4, clearcoat: 0.5, envMapIntensity: 0.4 }));
    caliper.position.set(0.145, 0.03, outer * 0.055);
    g.add(caliper);
    // rim barrel + five twin spokes, machined faces
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.292, 0.292, 0.20, 44, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x232528, metalness: 0.8, roughness: 0.5, envMapIntensity: 0.4, side: THREE.DoubleSide }));
    barrel.rotation.x = Math.PI / 2;
    g.add(barrel);
    const machined = new THREE.MeshStandardMaterial({ color: 0xc3c8cf, metalness: 1, roughness: 0.3, envMapIntensity: 0.9 });
    const graphite = new THREE.MeshStandardMaterial({ color: 0x6a7078, metalness: 0.95, roughness: 0.38, envMapIntensity: 0.7 });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      for (const off of [-0.085, 0.085]) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.235, 0.045), graphite);
        const ang = a + off;
        spoke.position.set(Math.sin(ang) * 0.165, Math.cos(ang) * 0.165, outer * 0.095);
        spoke.rotation.z = -ang;
        g.add(spoke);
        const face = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.225, 0.012), machined);
        face.position.set(Math.sin(ang) * 0.165, Math.cos(ang) * 0.165, outer * 0.12);
        face.rotation.z = -ang;
        g.add(face);
      }
    }
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.288, 0.014, 10, 56), machined);
    lip.position.z = outer * 0.105;
    g.add(lip);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.05, 24), graphite);
    hub.rotation.x = Math.PI / 2; hub.position.z = outer * 0.10;
    g.add(hub);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.03, 6), machined);
      lug.rotation.x = Math.PI / 2;
      lug.position.set(Math.sin(a) * 0.045, Math.cos(a) * 0.045, outer * 0.128);
      g.add(lug);
    }
    const cap = new THREE.Mesh(new THREE.CircleGeometry(0.026, 24),
      new THREE.MeshStandardMaterial({ color: 0x3a3e44, roughness: 0.35, metalness: 0.7, envMapIntensity: 0.6 }));
    cap.position.z = outer * 0.127;
    if (outer < 0) cap.rotation.y = Math.PI;
    g.add(cap);
    return g;
  };
}

function buildCar(paint: ThreeNS.MeshPhysicalMaterial, detail: boolean) {
  const car = new THREE.Group();
  const S = detail ? 110 : 64;
  const carbon = new THREE.MeshStandardMaterial({ color: 0x131416, roughness: 0.5, metalness: 0.35 });
  const satinBlack = new THREE.MeshStandardMaterial({ color: 0x0c0d0f, roughness: 0.62, metalness: 0.2 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd9dce0, metalness: 1, roughness: 0.14 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x1a2833, metalness: 0, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03,
    transparent: true, opacity: 0.72, envMapIntensity: 1.35,
  });
  const gapMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.8 });

  /* lower body loft — real sedan proportions (4.85 m, 2.9 m wheelbase) */
  const body = new THREE.Mesh(loft([
    { x: 2.44, w: 0.58, top: 0.70, bot: 0.34, crown: 0.72 },
    { x: 2.36, w: 0.82, top: 0.765, bot: 0.22, crown: 0.80 },
    { x: 2.16, w: 0.900, top: 0.83, bot: 0.165, crown: 0.86 },
    { x: 1.86, w: 0.922, top: 0.875, bot: 0.15, crown: 0.88 },
    { x: 1.45, w: 0.930, top: 0.90, bot: 0.15, crown: 0.89 },
    { x: 1.00, w: 0.912, top: 0.925, bot: 0.15, crown: 0.90 },
    { x: 0.40, w: 0.902, top: 0.95, bot: 0.15, crown: 0.90 },
    { x: -0.40, w: 0.908, top: 0.962, bot: 0.15, crown: 0.90 },
    { x: -1.00, w: 0.924, top: 0.972, bot: 0.15, crown: 0.89 },
    { x: -1.45, w: 0.940, top: 0.982, bot: 0.15, crown: 0.88 },
    { x: -1.90, w: 0.922, top: 0.99, bot: 0.17, crown: 0.87 },
    { x: -2.24, w: 0.888, top: 0.968, bot: 0.21, crown: 0.84 },
    { x: -2.42, w: 0.76, top: 0.90, bot: 0.30, crown: 0.78 },
    { x: -2.46, w: 0.56, top: 0.815, bot: 0.40, crown: 0.70 },
  ], S, true), paint);
  body.castShadow = true; body.receiveShadow = true;
  car.add(body);

  /* glasshouse loft + painted roof + pillars */
  const cabin = new THREE.Mesh(loft([
    { x: 1.08, w: 0.52, top: 0.93, bot: 0.87, crown: 0.55 },
    { x: 0.80, w: 0.70, top: 1.12, bot: 0.88, crown: 0.62 },
    { x: 0.38, w: 0.775, top: 1.315, bot: 0.89, crown: 0.66 },
    { x: -0.10, w: 0.795, top: 1.415, bot: 0.90, crown: 0.68 },
    { x: -0.60, w: 0.788, top: 1.425, bot: 0.90, crown: 0.68 },
    { x: -1.00, w: 0.755, top: 1.355, bot: 0.90, crown: 0.66 },
    { x: -1.36, w: 0.695, top: 1.195, bot: 0.91, crown: 0.62 },
    { x: -1.66, w: 0.615, top: 1.015, bot: 0.92, crown: 0.58 },
    { x: -1.82, w: 0.48, top: 0.955, bot: 0.93, crown: 0.52 },
  ], S), glass);
  cabin.castShadow = true;
  car.add(cabin);

  // interior hint behind glass: dash, seats, right-hand-drive wheel
  const interior = new THREE.Group();
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x17181c, roughness: 0.9 });
  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 1.34), trimMat);
  dash.position.set(0.72, 0.98, 0); interior.add(dash);
  for (const sx of [0.02, -0.78]) for (const sz of [0.38, -0.38]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.54), trimMat);
    seat.position.set(sx, 0.92, sz); seat.rotation.z = 0.16; interior.add(seat);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.20, 0.30), trimMat);
    head.position.set(sx - 0.10, 1.30, sz); interior.add(head);
  }
  const swheel = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.025, 10, 32), trimMat);
  swheel.position.set(0.48, 1.02, -0.38); swheel.rotation.y = Math.PI / 2 - 0.35;
  interior.add(swheel);
  car.add(interior);

  // roof panel: curved strip following cabin crown
  {
    const rows = 24, cols = 16, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i < rows; i++) {
      const f = i / (rows - 1), x = 0.34 - f * 1.34;
      const topY = 1.335 + Math.sin(f * Math.PI) * 0.105 - f * 0.02;
      for (let j = 0; j < cols; j++) {
        const zf = (j / (cols - 1)) * 2 - 1;
        pos.push(x, topY - Math.pow(Math.abs(zf), 2.4) * 0.045 + 0.004, zf * 0.64);
      }
    }
    for (let i = 0; i < rows - 1; i++) for (let j = 0; j < cols - 1; j++) {
      const a = i * cols + j, b = a + 1, c = a + cols, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    const roof = new THREE.Mesh(g, paint);
    roof.material = paint; roof.castShadow = true;
    car.add(roof);
    // shark-fin antenna
    const finShape = new THREE.Shape();
    finShape.moveTo(0.08, 0); finShape.quadraticCurveTo(0.01, 0.07, -0.08, 0.075);
    finShape.quadraticCurveTo(-0.16, 0.05, -0.17, 0); finShape.closePath();
    const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 });
    finGeo.translate(0, 0, -0.0175);
    const fin = new THREE.Mesh(finGeo, satinBlack);
    fin.position.set(-0.92, 1.40, 0);
    car.add(fin);
  }

  for (const side of [1, -1] as const) {
    // A / C pillars painted, B pillar black, chrome window surround
    car.add(tube([[0.94, 0.93, side * 0.60], [0.62, 1.16, side * 0.70], [0.30, 1.33, side * 0.63]], 0.018, satinBlack));
    car.add(tube([[-1.72, 0.96, side * 0.55], [-1.34, 1.18, side * 0.66], [-0.98, 1.36, side * 0.63]], 0.034, paint));
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.46, 0.03), satinBlack);
    bPillar.position.set(-0.28, 1.14, side * 0.775); bPillar.rotation.z = 0.06;
    car.add(bPillar);
    car.add(tube([[0.98, 0.945, side * 0.68], [0.3, 0.96, side * 0.80], [-0.6, 0.965, side * 0.80], [-1.55, 0.98, side * 0.70]],0.008,chrome));
    car.add(tube([[0.30, 1.345, side * 0.62], [-0.35, 1.42, side * 0.62], [-0.98, 1.365, side * 0.62]],0.008,chrome));

    /* panel gaps + shoulder crease following the lofted surface */
    const zAt = (w: number) => side * w;
    car.add(tube([[0.46, 0.93, zAt(0.845)], [0.44, 0.62, zAt(0.905)], [0.45, 0.30, zAt(0.878)]], 0.006, gapMat, 20));
    car.add(tube([[-0.72, 0.955, zAt(0.862)], [-0.74, 0.62, zAt(0.922)], [-0.72, 0.30, zAt(0.895)]], 0.006, gapMat, 20));
    car.add(tube([[1.95, 0.80, zAt(0.845)], [1.0, 0.855, zAt(0.878)], [0, 0.885, zAt(0.878)], [-1.0, 0.90, zAt(0.90)], [-1.95, 0.925, zAt(0.875)]], 0.007,
      new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.4, transparent: true, opacity: 0.5 }), 48));
    // door handles: dark recess + body-colour pull
    for (const hx of [0.12, -1.02]) {
      const recess = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.045, 0.016), satinBlack);
      recess.position.set(hx, 0.845, side * 0.895);
      car.add(recess);
      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.028, 0.02), paint);
      pull.position.set(hx, 0.85, side * 0.905);
      car.add(pull);
    }
    // mirror: sculpted housing, glass, stalk
    const mirror = new THREE.Group();
    const housing = new THREE.Mesh(new THREE.SphereGeometry(0.082, 24, 18), carbon);
    housing.scale.set(1.3, 0.68, 0.58);
    mirror.add(housing);
    const mGlass = new THREE.Mesh(new THREE.CircleGeometry(0.082, 24),
      new THREE.MeshPhysicalMaterial({ color: 0x9fb4c4, metalness: 1, roughness: 0.05, envMapIntensity: 1.6 }));
    mGlass.scale.set(1.25, 0.72, 1);
    mGlass.position.x = -0.105; mGlass.rotation.y = -Math.PI / 2;
    mirror.add(mGlass);
    mirror.position.set(0.80, 1.05, side * 0.95);
    car.add(mirror);
    car.add(tube([[0.80, 0.96, side * 0.82], [0.79, 1.0, side * 0.90]], 0.022, satinBlack, 8));
    // rocker panel + side indicator + fuel flap (rear, one side)
    // Sill integrated into the flank: body-colour rounded panel tucked
    // against the loft between the arches, thin dark lower edge only.
    const sillShape = new THREE.Shape();
    const sillLen = 0.94, sillH = 0.062;
    sillShape.moveTo(-sillLen + sillH, -sillH);
    sillShape.lineTo(sillLen - sillH, -sillH);
    sillShape.absarc(sillLen - sillH, 0, sillH, -Math.PI / 2, Math.PI / 2, false);
    sillShape.lineTo(-sillLen + sillH, sillH);
    sillShape.absarc(-sillLen + sillH, 0, sillH, Math.PI / 2, Math.PI * 1.5, false);
    const sillGeo = new THREE.ExtrudeGeometry(sillShape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 16 });
    const rocker = new THREE.Mesh(sillGeo, paint);
    rocker.position.set(0, 0.245, side > 0 ? 0.845 : -0.89);
    car.add(rocker);
    const sillEdge = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.028, 0.03), satinBlack);
    sillEdge.position.set(0, 0.172, side * 0.862);
    car.add(sillEdge);
    const indicator = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.015),
      new THREE.MeshStandardMaterial({ color: 0xff9a2a, emissive: 0xcc6600, emissiveIntensity: 0.5 }));
    indicator.position.set(1.02, 0.72, side * 0.912);
    car.add(indicator);
    if (side > 0) {
      const flap = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.006, 8, 32), gapMat);
      flap.position.set(-1.78, 0.80, 0.905);
      car.add(flap);
    }
  }
  // hood shut lines
  for (const side of [1, -1]) {
    car.add(tube([[2.28, 0.76, side * 0.62], [1.7, 0.862, side * 0.70], [1.02, 0.918, side * 0.72]], 0.005, gapMat, 24));
  }
  // wipers resting at windscreen base
  for (const wz of [0.32, -0.30]) {
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.012, 0.52), satinBlack);
    wiper.position.set(0.94, 0.965, wz); wiper.rotation.z = 0.5;
    car.add(wiper);
  }

  /* front face: mesh grille, intakes, detailed headlights */
  const meshMat = new THREE.MeshStandardMaterial({ map: meshTex(), roughness: 0.6, metalness: 0.3 });
  const grilleShape = new THREE.Shape();
  grilleShape.moveTo(-0.40, 0.095); grilleShape.lineTo(0.40, 0.095);
  grilleShape.lineTo(0.32, -0.095); grilleShape.lineTo(-0.32, -0.095); grilleShape.closePath();
  const grilleGeo = new THREE.ExtrudeGeometry(grilleShape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 });
  const grille = new THREE.Mesh(grilleGeo, meshMat);
  grille.rotation.set(0, Math.PI / 2, 0); grille.position.set(2.43, 0.50, 0);
  car.add(grille);
  const grilleFrame = tube([[2.455, 0.60, -0.41], [2.47, 0.605, 0], [2.455, 0.60, 0.41]], 0.013, chrome, 20);
  car.add(grilleFrame);
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 24),
    new THREE.MeshStandardMaterial({ color: 0xa80000, metalness: 0.6, roughness: 0.25 }));
  badge.rotation.z = Math.PI / 2; badge.position.set(2.475, 0.50, 0);
  car.add(badge);
  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.15, 0.46),
    new THREE.MeshStandardMaterial({ map: plateTex(), roughness: 0.5 }));
  frontPlate.position.set(2.445, 0.27, 0);
  car.add(frontPlate);
  const lowerIntake = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 1.08), meshMat);
  lowerIntake.position.set(2.39, 0.26, 0);
  car.add(lowerIntake);
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 1.36), carbon);
  splitter.position.set(2.30, 0.15, 0);
  car.add(splitter);

  for (const side of [1, -1] as const) {
    // headlight: swept housing, projector internals, DRL blade, lens
    const lamp = new THREE.Group();
    const housingShape = new THREE.Shape();
    housingShape.moveTo(-0.30, 0.045);
    housingShape.quadraticCurveTo(0.05, 0.085, 0.30, 0.02);
    housingShape.quadraticCurveTo(0.32, -0.03, 0.10, -0.055);
    housingShape.quadraticCurveTo(-0.18, -0.07, -0.30, -0.02);
    housingShape.closePath();
    const housingGeo = new THREE.ExtrudeGeometry(housingShape,
      { depth: 0.30, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.018, bevelSegments: 3, curveSegments: 20 });
    housingGeo.translate(0, 0, -0.15);
    const housing = new THREE.Mesh(housingGeo,
      new THREE.MeshPhysicalMaterial({ color: 0x0b0e13, roughness: 0.18, metalness: 0.4, clearcoat: 1 }));
    lamp.add(housing);
    for (const px of [0.13, -0.10]) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.09, 24),
        new THREE.MeshStandardMaterial({ color: 0x22252b, metalness: 0.8, roughness: 0.3 }));
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(px, 0.005, side * 0.155);
      lamp.add(barrel);
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.046, 24, 18),
        new THREE.MeshPhysicalMaterial({ color: 0xcfe2ff, emissive: 0x9fc2ff, emissiveIntensity: 0.5, roughness: 0.05, clearcoat: 1 }));
      lens.scale.x = 0.55;
      lens.position.set(px + 0.045, 0.005, side * 0.16);
      lamp.add(lens);
      const ringGlow = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.007, 8, 28),
        new THREE.MeshStandardMaterial({ color: 0xeaf2ff, emissive: 0xcfe0ff, emissiveIntensity: 1.5 }));
      ringGlow.rotation.y = Math.PI / 2;
      ringGlow.position.set(px + 0.038, 0.005, side * 0.16);
      lamp.add(ringGlow);
    }
    const drl = tube([[-0.28, 0.055, side * 0.16], [0.0, 0.07, side * 0.165], [0.29, 0.03, side * 0.155]], 0.009,
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdceaff, emissiveIntensity: 2.0 }), 24);
    lamp.add(drl);
    lamp.position.set(2.02, 0.705, side * 0.64);
    lamp.rotation.y = side * -0.30;
    lamp.rotation.z = 0.03;
    car.add(lamp);
    // bumper corner intake + fog lamp
    const corner = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.26), meshMat);
    corner.position.set(2.27, 0.33, side * 0.69); corner.rotation.y = side * -0.35;
    car.add(corner);
    const fog = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 20),
      new THREE.MeshStandardMaterial({ color: 0xeaf2ff, emissive: 0xbdd4ff, emissiveIntensity: 1.2 }));
    fog.rotation.z = Math.PI / 2;
    fog.position.set(2.33, 0.34, side * 0.70);
    car.add(fog);
  }

  /* rear face: segmented light bar, plate, diffuser, exhausts */
  const tailHousing = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.11, 1.46),
    new THREE.MeshPhysicalMaterial({ color: 0x14060a, roughness: 0.15, clearcoat: 1 }));
  tailHousing.position.set(-2.435, 0.80, 0);
  car.add(tailHousing);
  for (let i = 0; i < 15; i++) {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.045, 0.072),
      new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xd90404, emissiveIntensity: 2.6 }));
    seg.position.set(-2.465, 0.80, -0.66 + i * 0.094);
    car.add(seg);
  }
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.17, 0.52),
    new THREE.MeshStandardMaterial({ map: plateTex(), roughness: 0.5 }));
  plate.position.set(-2.455, 0.56, 0);
  car.add(plate);
  const lipSpoiler = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.035, 1.34), paint);
  lipSpoiler.position.set(-2.34, 0.985, 0); lipSpoiler.rotation.z = 0.10;
  car.add(lipSpoiler);
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 1.42), carbon);
  diffuser.position.set(-2.36, 0.27, 0);
  car.add(diffuser);
  for (let i = 0; i < 5; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.15, 0.018), carbon);
    fin.position.set(-2.42, 0.26, -0.44 + i * 0.22);
    car.add(fin);
  }
  for (const side of [1, -1]) for (const dz of [0.50, 0.68]) {
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.20, 24), chrome);
    tip.rotation.z = Math.PI / 2;
    tip.position.set(-2.46, 0.30, side * dz);
    car.add(tip);
    const bore = new THREE.Mesh(new THREE.CircleGeometry(0.042, 24), satinBlack);
    bore.position.set(-2.562, 0.30, side * dz); bore.rotation.y = -Math.PI / 2;
    car.add(bore);
  }

  /* wheels + dark arch wells so body never shows through the arch */
  const shared = { tread: treadTex(), disc: discTex(), side: sidewallTex() };
  const makeWheel = wheelFactory(shared);
  const wheels: ThreeNS.Group[] = [];
  for (const [x, z] of [[1.45, 0.82], [1.45, -0.82], [-1.45, 0.82], [-1.45, -0.82]] as const) {
    const side = (z > 0 ? 1 : -1) as 1 | -1;
    const well = new THREE.Mesh(new THREE.CircleGeometry(0.465, 44),
      new THREE.MeshStandardMaterial({ color: 0x060607, roughness: 1, metalness: 0, envMapIntensity: 0.05 }));
    well.position.set(x, 0.41, side * 0.70);
    if (side < 0) well.rotation.y = Math.PI;
    car.add(well);
    const archTrim = new THREE.Mesh(new THREE.TorusGeometry(0.472, 0.026, 10, 44, Math.PI), satinBlack);
    archTrim.position.set(x, 0.41, side * 0.918);
    car.add(archTrim);
    const w = makeWheel(side);
    w.position.set(x, 0.398, z);
    w.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = true; });
    car.add(w); wheels.push(w);
  }
  return { car, wheels };
}

/* ---------------- chapter props (all code) ---------------- */
function fadeGroup(g: ThreeNS.Group, opacity: number) {
  g.visible = opacity > 0.02;
  g.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      const m = o.material as ThreeNS.MeshStandardMaterial;
      m.transparent = true;
      if (m.userData.baseOpacity === undefined) m.userData.baseOpacity = m.opacity;
      m.opacity = m.userData.baseOpacity * opacity;
    }
  });
}

function buildProps() {
  const groups: ThreeNS.Group[] = [];

  // 0 auction: spotlight cone + columns + grade plinth ring
  const auction = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.2, 5.2, 40, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfff3d6, transparent: true, opacity: 0.008, side: THREE.DoubleSide, depthWrite: false }));
  cone.position.y = 3.4;
  auction.add(cone);
  for (const x of [-3.6, 3.6]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.5, 0.35),
      new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.7 }));
    col.position.set(x * 1.25, 2.4, -3.4);
    auction.add(col);
  }
  groups.push(auction);

  // 1 ship: ocean wireframe + containers
  const ship = new THREE.Group();
  const oceanGeo = new THREE.PlaneGeometry(26, 14, 48, 24);
  const ocean = new THREE.Mesh(oceanGeo,
    new THREE.MeshStandardMaterial({ color: 0x0d2c4a, roughness: 0.35, metalness: 0.2, wireframe: true, transparent: true, opacity: 0.55 }));
  ocean.rotation.x = -Math.PI / 2; ocean.position.y = -0.55;
  ship.add(ocean);
  const contCols = [0x7a1f1f, 0x1f3a5f, 0x3c4148, 0x5f4a1f];
  contCols.forEach((c, i) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.15, 1.15),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }));
    box.position.set(1.8 + (i % 2) * 2.75, 0.55 + Math.floor(i / 2) * 1.18, -4.6);
    ship.add(box);
  });
  groups.push(ship);

  // 2 road: asphalt strip aligned with the car's heading (the group is
  // rotated with the car each frame). Local +x is the direction of
  // travel, so centre dashes stream toward local -x, past the car.
  const road = new THREE.Group();
  const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(20, 4.3),
    new THREE.MeshStandardMaterial({ color: 0x17181b, roughness: 0.92, metalness: 0, envMapIntensity: 0.15 }));
  asphalt.rotation.x = -Math.PI / 2; asphalt.position.y = 0.006;
  asphalt.receiveShadow = true;
  road.add(asphalt);
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0xd8d8d2, emissive: 0x55554e, emissiveIntensity: 0.3 });
  for (const ez of [2.02, -2.02]) {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(20, 0.01, 0.09), edgeMat);
    edge.position.set(0, 0.012, ez);
    road.add(edge);
  }
  const dashMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f0, emissive: 0x888880, emissiveIntensity: 0.35 });
  for (let i = 0; i < 14; i++) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.012, 0.14), dashMat);
    dash.position.set(-9.425 + i * 1.45, 0.014, 0);
    dash.userData.dash = true;
    road.add(dash);
  }
  for (const x of [-7.5, -3.8, 0, 3.8, 7.5]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.4, 10),
      new THREE.MeshStandardMaterial({ color: 0x2c2e33, roughness: 0.5, metalness: 0.6 }));
    pole.position.set(x, 1.7, -2.75);
    road.add(pole);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffb45e, emissiveIntensity: 2.4 }));
    lamp.position.set(x, 3.42, -2.75);
    road.add(lamp);
  }
  groups.push(road);

  // 3 keys: red carpet under the parked car only. (No floating key
  // fob — it read as a stray key chain hovering over the roof.)
  const keys = new THREE.Group();
  const carpetShape = new THREE.Shape();
  const cw = 3.15, cd = 1.5, cr = 0.35;
  carpetShape.moveTo(-cw + cr, -cd);
  carpetShape.lineTo(cw - cr, -cd); carpetShape.absarc(cw - cr, -cd + cr, cr, -Math.PI / 2, 0, false);
  carpetShape.lineTo(cw, cd - cr); carpetShape.absarc(cw - cr, cd - cr, cr, 0, Math.PI / 2, false);
  carpetShape.lineTo(-cw + cr, cd); carpetShape.absarc(-cw + cr, cd - cr, cr, Math.PI / 2, Math.PI, false);
  carpetShape.lineTo(-cw, -cd + cr); carpetShape.absarc(-cw + cr, -cd + cr, cr, Math.PI, Math.PI * 1.5, false);
  const carpet = new THREE.Mesh(new THREE.ShapeGeometry(carpetShape, 20),
    new THREE.MeshStandardMaterial({ color: 0x5c0300, roughness: 0.98, metalness: 0, envMapIntensity: 0.1 }));
  carpet.rotation.x = -Math.PI / 2; carpet.position.y = 0.014;
  carpet.receiveShadow = true;
  keys.add(carpet);
  groups.push(keys);

  return { groups, oceanGeo };
}

const BG_HEX = [0x0a0a0c, 0x08131f, 0x14100d, 0x0d0a08];
const KEY_HEX = [0xfff1d8, 0xbfd9ff, 0xffc98a, 0xffe3b3];

/* ---------------- stage component ---------------- */
export default function CarStage() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const state = useRef({ chapter: 0, dragRot: 0, mouseX: 0, mouseY: 0, paintHex: PAINTS[0].hex, reduced: false });
  const [chapter, setChapter] = useState(0);
  const [paintIdx, setPaintIdx] = useState(0);
  const [webglOk, setWebglOk] = useState(true);
  const drag = useRef<{ x: number; rot: number } | null>(null);

  useEffect(() => { state.current.paintHex = PAINTS[paintIdx].hex; }, [paintIdx]);

  useEffect(() => {
    const canvas = canvasRef.current, wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    let cancelled = false;
    let cleanup = () => {};
    const signalReady = () => window.dispatchEvent(new Event("rana:hero-ready"));
    (async () => {
    THREE = await import("three");
    if (cancelled) return;
    const BG = BG_HEX.map((h) => new THREE.Color(h));
    const KEY_LIGHT = KEY_HEX.map((h) => new THREE.Color(h));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    state.current.reduced = reduced;
    let renderer: ThreeNS.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    } catch { setWebglOk(false); signalReady(); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth > 700 ? 1.25 : 1.25));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    scene.background = BG[0].clone();
    scene.fog = new THREE.Fog(0x0a0a0c, 14, 30);
    // studio softbox environment built in code: long white strips overhead
    // and at the sides give paint its defining reflection streaks
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x050506);
    const strip = (w: number, h: number, x: number, y: number, z: number, ry: number, rx: number, i: number, col = 0xffffff) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(i), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.rotation.set(rx, ry, 0); envScene.add(m);
    };
    strip(14, 2.2, 0, 7, 0, 0, Math.PI / 2, 7);          // overhead softbox
    strip(12, 1.1, 0, 3.2, -8, 0, 0, 4.2);               // far side strip
    strip(12, 0.8, 0, 2.4, 8, Math.PI, 0, 3.0);          // near side strip
    strip(1.2, 5, 9, 3, 0, -Math.PI / 2, 0, 3.4);        // front pillar
    strip(1.0, 4, -9, 2.6, 0, Math.PI / 2, 0, 2.2, 0xffd9c9); // warm rear
    strip(16, 16, 0, -3, 0, 0, -Math.PI / 2, 0.32, 0x8a8f96); // floor bounce
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(envScene, 0.06).texture;
    scene.environmentIntensity = 0.85;

    const camera = new THREE.PerspectiveCamera(29, 1, 0.1, 100);
    camera.position.set(7.4, 1.5, 7.6);

    const hemi = new THREE.HemisphereLight(0xdfe6f2, 0x141210, 0.18);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff1d8, 1.7);
    key.position.set(4.5, 6.5, 3.5);
    key.castShadow = true;
    const shadowSize = 1024;
    key.shadow.mapSize.set(shadowSize, shadowSize);
    key.shadow.camera.left = -5; key.shadow.camera.right = 5;
    key.shadow.camera.top = 5; key.shadow.camera.bottom = -5;
    scene.add(key);
    const rim = new THREE.PointLight(0xe10600, 2.6, 18);
    rim.position.set(-5.5, 2.2, -3.5);
    scene.add(rim);
    const fill = new THREE.PointLight(0xbfd0ff, 7, 20);
    fill.position.set(3, 1.4, -4.5);
    scene.add(fill);

    // showroom floor + red ring
    const floor = new THREE.Mesh(new THREE.CircleGeometry(11, 64),
      new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.38, metalness: 0.32, envMapIntensity: 0.32 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    scene.add(floor);
    const ringLine = new THREE.Mesh(new THREE.RingGeometry(3.32, 3.40, 96),
      new THREE.MeshBasicMaterial({ color: 0xe10600, side: THREE.DoubleSide }));
    ringLine.rotation.x = -Math.PI / 2; ringLine.position.y = 0.012;
    scene.add(ringLine);

    const paint = new THREE.MeshPhysicalMaterial({
      color: PAINTS[0].hex, metalness: 0.0, roughness: 0.29,
      clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.45,
      specularIntensity: 1.1,
    });
    const detail = window.matchMedia("(pointer: fine)").matches && window.innerWidth > 700;
    const { car, wheels } = buildCar(paint, detail);
    const carRoot = new THREE.Group();
    carRoot.add(car);
    scene.add(carRoot);
    const { groups, oceanGeo } = buildProps();
    groups.forEach((g) => scene.add(g));
    const oceanBase = (oceanGeo.attributes.position.array as Float32Array).slice();

    let raf = 0, running = true, visible = true;
    const clock = new THREE.Clock();
    let smoothChapter = 0, smoothRot = -0.42, lastFrame = performance.now();

    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const desktop = w > 900;
      carRoot.position.x = desktop ? 1.35 : 0;
      carRoot.position.y = desktop ? 0.02 : -0.30; carRoot.scale.setScalar(desktop ? 0.94 : 0.70);
      camera.position.z = desktop ? 8.4 : 12.6;
      camera.position.x = desktop ? 7.4 : 8.2;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onScroll = () => {
      const r = wrap.getBoundingClientRect();
      const total = wrap.offsetHeight - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      state.current.chapter = p * (CHAPTERS.length - 1);
      const idx = Math.round(state.current.chapter);
      setChapter((prev) => (prev === idx ? prev : idx));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.02 });
    io.observe(wrap);

    const tmpColor = new THREE.Color();
    const paintTarget = new THREE.Color(PAINTS[0].hex);
    const render = () => {
      const t = clock.getElapsedTime();
      // Time-based damping (not per-frame) so chapters settle in about
      // a second on any GPU — per-frame lerp lagged a whole chapter
      // behind the caption on slow devices, mixing road/car/props.
      const now = performance.now();
      const dt = Math.min(0.25, Math.max(0.001, (now - lastFrame) / 1000));
      lastFrame = now;
      const damp = (lambda: number) => reduced ? 1 : 1 - Math.exp(-lambda * dt);
      smoothChapter += (state.current.chapter - smoothChapter) * damp(3.2);
      const ch = smoothChapter;
      const lo = Math.min(CHAPTERS.length - 2, Math.floor(ch));
      const frac = Math.min(1, Math.max(0, ch - lo));
      tmpColor.copy(BG[lo]).lerp(BG[lo + 1], frac);
      (scene.background as ThreeNS.Color).copy(tmpColor);
      scene.fog!.color.copy(tmpColor);
      key.color.copy(KEY_LIGHT[lo]).lerp(KEY_LIGHT[lo + 1], frac);
      // Sharper crossfade: props (road, carpet) belong to their chapter
      // and must not bleed into the neighbouring one.
      groups.forEach((g, i) => fadeGroup(g, Math.max(0, 1 - Math.abs(ch - i) * 1.45)));

      // ocean swell
      if (!reduced && Math.abs(ch - 1) < 1) {
        const pos = oceanGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = oceanBase[i * 3], y = oceanBase[i * 3 + 1];
          pos.setZ(i, Math.sin(x * 0.7 + t * 1.4) * 0.14 + Math.cos(y * 0.9 + t) * 0.10);
        }
        pos.needsUpdate = true;
      }
      // road dashes stream past
      if (!reduced && Math.abs(ch - 2) < 1) {
        groups[2].children.forEach((d) => {
          if (d.userData.dash) { d.position.x -= 0.055 * dt * 60; if (d.position.x < -10.15) d.position.x += 20.3; }
        });
      }
      // car motion per chapter
      const shipBob = Math.max(0, 1 - Math.abs(ch - 1)) * (reduced ? 0 : Math.sin(t * 1.1) * 0.035);
      car.position.y = shipBob;
      car.rotation.z = Math.max(0, 1 - Math.abs(ch - 1)) * (reduced ? 0 : Math.sin(t * 0.8) * 0.012);
      const roadSpin = Math.max(0, 1 - Math.abs(ch - 2));
      if (!reduced) wheels.forEach((w) => { w.rotation.z -= roadSpin * 0.17 * dt * 60; });

      // Heading per chapter: auction front 3/4 -> ship side -> road
      // rear 3/4 driving away from camera -> keys parked rear 3/4.
      const ROT = [-0.42, 0.22, 1.28, 1.82];
      const rotLo = Math.min(ROT.length - 2, Math.floor(ch));
      const rotFrac = Math.min(1, Math.max(0, ch - rotLo));
      const rotEase = rotFrac * rotFrac * (3 - 2 * rotFrac);
      const chapterRot = ROT[rotLo] + (ROT[rotLo + 1] - ROT[rotLo]) * rotEase;
      const targetRot = chapterRot + state.current.dragRot + state.current.mouseX * 0.28;
      smoothRot += (targetRot - smoothRot) * damp(4);
      carRoot.rotation.y = smoothRot;
      // Road and carpet share the car's heading and centre, so the car
      // always drives along the road (dashes stream local -x, i.e.
      // backward past the car) and parks squarely on the carpet.
      for (const g of [groups[2], groups[3]]) {
        g.rotation.y = smoothRot;
        g.position.x = carRoot.position.x;
      }
      ringLine.position.x = carRoot.position.x;
      camera.position.y = 1.5 + state.current.mouseY * -0.3 + ch * 0.08;
      camera.lookAt(carRoot.position.x * 0.55, 0.58, 0);
      paint.color.lerp(paintTarget.set(state.current.paintHex), damp(8));
      ringLine.rotation.z = reduced ? 0 : t * 0.05;
      renderer.render(scene, camera);
    };
    const loop = () => { if (!running) return; raf = requestAnimationFrame(loop); if (visible) render(); };
    render();
    signalReady();
    // Start the continuous loop only after the loader fade, so a heavy
    // first frames on weaker GPUs can't starve the reveal.
    const loopTimer = window.setTimeout(() => {
      if (reduced) { const id = setInterval(render, 400); raf = id as unknown as number; }
      else loop();
    }, 700);

    cleanup = () => {
      running = false;
      window.clearTimeout(loopTimer);
      cancelAnimationFrame(raf);
      if (reduced) clearInterval(raf);
      window.removeEventListener("scroll", onScroll);
      ro.disconnect(); io.disconnect();
      renderer.dispose();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as ThreeNS.Material).dispose(); }
      });
    };
    })();
    return () => { cancelled = true; cleanup(); };
  }, []);

  const goChapter = (i: number) => {
    const wrap = wrapRef.current; if (!wrap) return;
    const total = wrap.offsetHeight - window.innerHeight;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: wrap.offsetTop + (i / (CHAPTERS.length - 1)) * total, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div ref={wrapRef} className="relative bg-[#0a0a0c] text-white" style={{ height: "340vh" }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden lg:top-[104px] lg:h-[calc(100svh-104px)]">
        {webglOk ? (
          <canvas ref={canvasRef} tabIndex={0} aria-label="Interactive 3D concept car built in code — drag or use left and right arrow keys to rotate, scroll for the import journey"
            className="absolute inset-0 h-full w-full cursor-grab touch-pan-y focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand active:cursor-grabbing"
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") { state.current.dragRot -= 0.25; e.preventDefault(); }
              if (e.key === "ArrowRight") { state.current.dragRot += 0.25; e.preventDefault(); }
              if (e.key === "Home") { state.current.dragRot = 0; e.preventDefault(); }
            }}
            onPointerDown={(e) => { drag.current = { x: e.clientX, rot: state.current.dragRot }; }}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              state.current.mouseX = ((e.clientX - r.left) / r.width - 0.5) * 2;
              state.current.mouseY = ((e.clientY - r.top) / r.height - 0.5) * 2;
              if (drag.current) state.current.dragRot = drag.current.rot + (e.clientX - drag.current.x) / 220;
            }}
            onPointerUp={() => { drag.current = null; }}
            onPointerCancel={() => { drag.current = null; }}
            onPointerLeave={() => { state.current.mouseX = 0; state.current.mouseY = 0; }}
          />
        ) : (
          <div aria-hidden="true" className="pointer-events-none absolute bottom-40 right-0 w-[92%] opacity-40 sm:bottom-24 lg:bottom-auto lg:top-1/2 lg:w-[58%] lg:-translate-y-1/2 lg:opacity-70">
            <CarVisual bodyType="Sedan" swatch={PAINTS[paintIdx].hex} title="Rana Japan International" />
          </div>
        )}

        {/* headline */}
        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between gap-4 px-4 pb-5 pt-6 sm:px-6 lg:pt-12">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-red-400 sm:text-[11px] sm:tracking-[0.34em]">Japanese quality · Ugandan trust</p>
            <h1 className="mt-4 text-[34px] font-black uppercase leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
              Your car<br />from Japan<span className="text-brand">.</span>
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-300 sm:mt-4 sm:text-lg">
              Without the guesswork. Transparent landed-cost estimates, auction
              grades explained plainly, a journey you can follow to Kampala plates.
            </p>
            <p className="mt-3 hidden text-sm font-semibold text-zinc-400 sm:block">
              Tusanyukidde! <span className="font-normal text-zinc-500">(Welcome — Luganda draft, native review pending)</span>
            </p>
            <div className="pointer-events-auto mt-4 grid max-w-xl grid-cols-2 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap sm:gap-3">
              <Link href="/inventory" className="bg-brand px-4 py-3 text-center text-[13px] font-bold uppercase tracking-wide text-white transition hover:bg-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:px-6 sm:py-3.5 sm:text-sm">Browse sample cars</Link>
              <Link href="#calculator" className="px-4 py-3 text-center text-[13px] font-bold uppercase tracking-wide text-white ring-1 ring-white/40 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:px-6 sm:py-3.5 sm:text-sm">Landed-cost calculator</Link>
              <WhatsAppCTA message="Hello Rana Japan International, I have a question about importing a car." className="col-span-2 sm:col-span-1" />
            </div>
          </div>

          {/* chapter caption + configurator */}
          <div className="flex flex-col gap-3 sm:gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div key={chapter} className="grade-pop max-w-md border-l-2 border-brand pl-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-red-400">{CHAPTERS[chapter].k}</p>
              <h2 className="mt-1 text-xl font-black uppercase tracking-tight sm:text-3xl">{CHAPTERS[chapter].title}</h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-300 sm:mt-2 sm:text-sm [@media(max-height:640px)]:hidden">{CHAPTERS[chapter].body}</p>
              <div className="pointer-events-auto mt-4 flex gap-2">
                {CHAPTERS.map((c, i) => (
                  <button key={c.k} type="button" onClick={() => goChapter(i)} aria-label={`Chapter ${c.k}`} aria-current={i === chapter ? "true" : undefined}
                    className={`h-1 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${i === chapter ? "w-12 bg-brand" : "w-6 bg-white/30 hover:bg-white/60"}`} />
                ))}
              </div>
              <p className="mt-3 hidden text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-400 sm:block">Scroll the journey · drag to rotate · {SAMPLE_LABEL} · process to confirm</p>
            </div>

            <div className="pointer-events-auto">
              <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-zinc-400">
                Paint — <span className="text-white">{PAINTS[paintIdx].name}</span>
              </p>
              <div className="mt-3 flex gap-2.5" role="group" aria-label="Car paint colour">
                {PAINTS.map((p, i) => (
                  <button key={p.name} type="button" aria-pressed={i === paintIdx} aria-label={`${p.name} paint`}
                    onClick={() => setPaintIdx(i)}
                    className={`h-8 w-8 rounded-full sm:h-10 sm:w-10 ring-2 ring-offset-2 ring-offset-[#0a0a0c] transition focus:outline-none focus-visible:ring-white ${i === paintIdx ? "ring-white scale-110" : "ring-white/25 hover:ring-white/70"}`}
                    style={{ background: `linear-gradient(135deg, ${p.hex} 55%, rgba(255,255,255,.45) 130%)` }} />
                ))}
              </div>
              <p className="mt-2 text-[11px] text-zinc-400 [@media(max-height:640px)]:hidden">Concept car rendered in code — sample, not stock.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
