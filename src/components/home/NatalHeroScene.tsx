"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";

type Mode = "natal" | "matrix";

interface NatalHeroSceneProps {
  className?: string;
}

interface Engine {
  show: (mode: Mode, pin: boolean) => void;
}

const DARK = "#141317";
const LINE = "#f5f2ec";
const DEG = Math.PI / 180;
const VIEW = 1.2;
const NATAL_SECONDS = 11;
const MATRIX_SECONDS = 9;

const SIGN_COLORS = [
  "#ff91e9", "#4ade80", "#f2e356", "#6bdbff", "#ff8c42", "#d9c8ff",
  "#ff6b6b", "#4ecdc4", "#45b7d1", "#96ceb4", "#feca57", "#ff9ff3",
];
const HOUSE_COLORS = [
  "#ffd6f5", "#c9f5d9", "#fbf3b5", "#c8f0ff", "#ffd1b3", "#efe6ff",
  "#ffc9c9", "#c4f0ec", "#c2e9f5", "#d7efe3", "#feeab8", "#ffd9fb",
];
const SIGN_GLYPHS = [
  "\u2648", "\u2649", "\u264A", "\u264B", "\u264C", "\u264D",
  "\u264E", "\u264F", "\u2650", "\u2651", "\u2652", "\u2653",
];
const HOUSE_CUSPS = [0, 27, 56, 88, 121, 151, 180, 207, 236, 268, 301, 331];

interface PlanetDef {
  glyph: string;
  color: string;
  lon: number;
  speed: number;
}

const PLANETS: PlanetDef[] = [
  { glyph: "\u2609", color: "#ffd43b", lon: 316, speed: 0.35 },
  { glyph: "\u263D", color: "#e9ecef", lon: 191, speed: 2.2 },
  { glyph: "\u263F", color: "#ffa94d", lon: 333, speed: 0.6 },
  { glyph: "\u2640", color: "#f783ac", lon: 305, speed: 0.45 },
  { glyph: "\u2642", color: "#ff6b6b", lon: 294, speed: 0.25 },
  { glyph: "\u2643", color: "#b197fc", lon: 223, speed: 0.08 },
  { glyph: "\u2644", color: "#e8c39e", lon: 357, speed: 0.05 },
  { glyph: "\u2645", color: "#74c0fc", lon: 283, speed: 0.03 },
  { glyph: "\u2646", color: "#66d9e8", lon: 270, speed: 0.02 },
  { glyph: "\u2647", color: "#ff8787", lon: 237, speed: 0.015 },
];

const ASPECTS = [
  { angle: 60, color: "#74c0fc" },
  { angle: 90, color: "#ff6b6b" },
  { angle: 120, color: "#8ce99a" },
  { angle: 180, color: "#ff6b6b" },
];
const ORB = 6;

const MATRIX_ANGLES = [180, 135, 90, 45, 0, -45, -90, -135];
const MATRIX_RADII = [0.9, 0.74, 0.62];
const MATRIX_DISC = [0.105, 0.066, 0.056];
const MATRIX_LABEL = [0.12, 0.075, 0.065];
const MATRIX_SPOKES = [
  { nums: [1, 18, 17], colors: ["#f2e356", "#6bdbff", "#efe6ff"] },
  { nums: [3, 11, 8], colors: ["#4ade80", "#6bdbff", "#4ade80"] },
  { nums: [2, 20, 18], colors: ["#6bdbff", "#ff91e9", "#6bdbff"] },
  { nums: [7, 19, 12], colors: ["#f2e356", "#f2e356", "#ff91e9"] },
  { nums: [5, 8, 21], colors: ["#6bdbff", "#4ade80", "#4ade80"] },
  { nums: [9, 4, 18], colors: ["#6bdbff", "#efe6ff", "#6bdbff"] },
  { nums: [8, 14, 6], colors: ["#4ade80", "#6bdbff", "#ff91e9"] },
  { nums: [13, 5, 14], colors: ["#e5e7eb", "#6bdbff", "#6bdbff"] },
];
const MATRIX_INNER = [
  { x: -0.3, y: 0, n: 6, c: "#ff91e9" },
  { x: 0.3, y: 0, n: 5, c: "#6bdbff" },
  { x: 0, y: 0.3, n: 7, c: "#f2e356" },
  { x: 0.24, y: -0.24, n: 9, c: "#6bdbff" },
  { x: -0.24, y: -0.24, n: 14, c: "#6bdbff" },
];
const DOT_COLORS = ["#ff91e9", "#6bdbff", "#4ade80", "#f2e356"];

const CAPTIONS: Record<Mode, { kicker: string; title: string; text: string }> = {
  natal: {
    kicker: "Birth chart",
    title: "Natal chart",
    text: "Planets travel the zodiac while aspects form and fade.",
  },
  matrix: {
    kicker: "Numerology",
    title: "Matrix of Destiny",
    text: "Your birth date mapped across 22 arcana and their lines.",
  },
};

const LEGENDS: Record<Mode, { label: string; color: string }[]> = {
  natal: [
    { label: "Trine", color: "#8ce99a" },
    { label: "Square", color: "#ff6b6b" },
    { label: "Sextile", color: "#74c0fc" },
  ],
  matrix: [
    { label: "Male line", color: "#748ffc" },
    { label: "Female line", color: "#ff6b6b" },
    { label: "Ancestral axes", color: "#f783ac" },
  ],
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (v: number) => 1 - Math.pow(1 - v, 3);
const easeOutBack = (v: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2);
};
const polar = (r: number, deg: number): [number, number] => [
  Math.cos(deg * DEG) * r,
  Math.sin(deg * DEG) * r,
];
const separation = (a: number, b: number) => {
  let s = Math.abs(a - b) % 360;
  if (s > 180) s = 360 - s;
  return s;
};

class FadeLayer {
  readonly group = new THREE.Group();
  private readonly entries: { mat: THREE.Material; base: number }[] = [];
  fade = 0;
  target = 0;

  track<T extends THREE.Material>(mat: T, base: number): T {
    mat.transparent = true;
    mat.depthTest = false;
    mat.depthWrite = false;
    mat.opacity = 0;
    this.entries.push({ mat, base });
    return mat;
  }

  step(dt: number, instant: boolean) {
    if (instant) {
      this.fade = this.target;
    } else {
      this.fade += (this.target - this.fade) * Math.min(1, dt * 3.2);
      if (Math.abs(this.target - this.fade) < 0.002) this.fade = this.target;
    }
    for (const e of this.entries) e.mat.opacity = e.base * this.fade;
    this.group.visible = this.fade > 0.003;
  }
}

function meshMat(layer: FadeLayer, color: string, opacity: number) {
  return layer.track(new THREE.MeshBasicMaterial({ color: new THREE.Color(color) }), opacity);
}

function lineMat(layer: FadeLayer, color: string, opacity: number) {
  return layer.track(new THREE.LineBasicMaterial({ color: new THREE.Color(color) }), opacity);
}

function addCircleLine(layer: FadeLayer, parent: THREE.Object3D, r: number, color: string, opacity: number, order: number) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
  }
  const loop = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), lineMat(layer, color, opacity));
  loop.renderOrder = order;
  parent.add(loop);
  return loop;
}

function addRingSegment(
  layer: FadeLayer, parent: THREE.Object3D, inner: number, outer: number,
  startDeg: number, lenDeg: number, color: string, opacity: number, order: number
) {
  const geo = new THREE.RingGeometry(inner, outer, Math.max(8, Math.round(lenDeg)), 1, startDeg * DEG, lenDeg * DEG);
  const mesh = new THREE.Mesh(geo, meshMat(layer, color, opacity));
  mesh.renderOrder = order;
  parent.add(mesh);
  return mesh;
}

function addBar(
  layer: FadeLayer, parent: THREE.Object3D, x1: number, y1: number, x2: number, y2: number,
  width: number, color: string, opacity: number, order: number
) {
  const len = Math.max(0.0001, Math.hypot(x2 - x1, y2 - y1));
  const geo = new THREE.PlaneGeometry(len, width);
  geo.translate(len / 2, 0, 0);
  const mesh = new THREE.Mesh(geo, meshMat(layer, color, opacity));
  mesh.position.set(x1, y1, 0);
  mesh.rotation.z = Math.atan2(y2 - y1, x2 - x1);
  mesh.renderOrder = order;
  parent.add(mesh);
  return mesh;
}

function addDisc(
  layer: FadeLayer, parent: THREE.Object3D, x: number, y: number, r: number,
  fill: string, stroke: string, order: number
) {
  const group = new THREE.Group();
  group.position.set(x, y, 0);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 48), meshMat(layer, fill, 1));
  disc.renderOrder = order;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(r, r + Math.max(0.004, r * 0.06), 48),
    meshMat(layer, stroke, 0.9)
  );
  ring.renderOrder = order + 1;
  group.add(disc, ring);
  parent.add(group);
  return group;
}

function makeLabel(layer: FadeLayer, text: string, color: string, size: number, weight: number, order: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `${weight} 78px "Segoe UI Symbol", "Segoe UI", Arial, sans-serif`;
    ctx.fillText(text, 64, 68);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const sprite = new THREE.Sprite(layer.track(new THREE.SpriteMaterial({ map: texture }), 1));
  sprite.scale.set(size, size, 1);
  sprite.renderOrder = order;
  return sprite;
}

function setPolar(obj: THREE.Object3D, r: number, deg: number) {
  obj.position.set(Math.cos(deg * DEG) * r, Math.sin(deg * DEG) * r, 0);
}

function buildStars(scene: THREE.Scene) {
  const group = new THREE.Group();
  const layers: { mat: THREE.PointsMaterial; phase: number; base: number }[] = [];
  for (let l = 0; l < 2; l++) {
    const count = 90;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() * 2 - 1) * 3.2;
      arr[i * 3 + 1] = (Math.random() * 2 - 1) * 2.4;
      arr[i * 3 + 2] = -1;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    const mat = new THREE.PointsMaterial({
      color: new THREE.Color(l === 0 ? "#ffffff" : "#cdd7ff"),
      size: l === 0 ? 1.6 : 2.4,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.5,
      depthTest: false,
      depthWrite: false,
    });
    const pts = new THREE.Points(geo, mat);
    pts.renderOrder = 0;
    pts.frustumCulled = false;
    group.add(pts);
    layers.push({ mat, phase: l * Math.PI, base: l === 0 ? 0.55 : 0.4 });
  }
  scene.add(group);
  return {
    update(t: number) {
      group.rotation.z = t * 0.004;
      for (const s of layers) s.mat.opacity = s.base * (0.6 + 0.4 * Math.sin(t * 0.9 + s.phase));
    },
  };
}

function buildNatal(layer: FadeLayer) {
  const root = layer.group;
  const zodiac = new THREE.Group();
  root.add(zodiac);

  for (let i = 0; i < 12; i++) {
    const start = 180 + i * 30;
    addRingSegment(layer, zodiac, 0.84, 1.0, start, 30, SIGN_COLORS[i], 0.92, 1);
    const [x1, y1] = polar(0.84, start);
    const [x2, y2] = polar(1.0, start);
    addBar(layer, zodiac, x1, y1, x2, y2, 0.004, DARK, 0.35, 4);
    const glyph = makeLabel(layer, SIGN_GLYPHS[i] + "\uFE0E", DARK, 0.12, 600, 20);
    setPolar(glyph, 0.92, start + 15);
    zodiac.add(glyph);
  }

  const tickPts: THREE.Vector3[] = [];
  for (let d = 0; d < 360; d += 2) {
    const len = d % 10 === 0 ? 0.035 : 0.018;
    const [ax, ay] = polar(0.84, d);
    const [bx, by] = polar(0.84 + len, d);
    tickPts.push(new THREE.Vector3(ax, ay, 0), new THREE.Vector3(bx, by, 0));
  }
  const ticks = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(tickPts), lineMat(layer, DARK, 0.3));
  ticks.renderOrder = 4;
  zodiac.add(ticks);
  addCircleLine(layer, zodiac, 1.0, LINE, 0.45, 5);
  addCircleLine(layer, zodiac, 0.84, LINE, 0.25, 5);

  const houses = new THREE.Group();
  root.add(houses);
  for (let i = 0; i < 12; i++) {
    const start = HOUSE_CUSPS[i];
    const end = i === 11 ? 360 : HOUSE_CUSPS[i + 1];
    addRingSegment(layer, houses, 0.4, 0.5, 180 + start, end - start, HOUSE_COLORS[i], 0.9, 1);
    const angular = i === 0 || i === 3 || i === 6 || i === 9;
    if (!angular) {
      const [a1, b1] = polar(0.5, 180 + start);
      const [a2, b2] = polar(0.84, 180 + start);
      addBar(layer, houses, a1, b1, a2, b2, 0.003, LINE, 0.16, 3);
    }
    const num = makeLabel(layer, String(i + 1), DARK, 0.055, 700, 20);
    setPolar(num, 0.45, 180 + start + (end - start) / 2);
    houses.add(num);
  }
  addCircleLine(layer, houses, 0.5, LINE, 0.3, 5);
  addCircleLine(layer, houses, 0.4, LINE, 0.3, 5);

  const angles = [
    { cusp: HOUSE_CUSPS[0], label: "AC" },
    { cusp: HOUSE_CUSPS[3], label: "IC" },
    { cusp: HOUSE_CUSPS[6], label: "DC" },
    { cusp: HOUSE_CUSPS[9], label: "MC" },
  ];
  for (const a of angles) {
    const d = 180 + a.cusp;
    const [x1, y1] = polar(0.5, d);
    const [x2, y2] = polar(0.84, d);
    addBar(layer, houses, x1, y1, x2, y2, 0.007, LINE, 0.75, 6);
    const [t1, u1] = polar(1.0, d);
    const [t2, u2] = polar(1.07, d);
    addBar(layer, houses, t1, u1, t2, u2, 0.006, "#ff8787", 1, 6);
    const lbl = makeLabel(layer, a.label, "#ff8787", 0.07, 700, 20);
    setPolar(lbl, 1.14, d);
    houses.add(lbl);
  }

  const planetGroup = new THREE.Group();
  root.add(planetGroup);
  const dotGeo = new THREE.CircleGeometry(0.014, 20);
  const sprites: THREE.Sprite[] = [];
  const dots: THREE.Mesh[] = [];
  for (const p of PLANETS) {
    const sprite = makeLabel(layer, p.glyph + "\uFE0E", p.color, 0.1, 600, 22);
    planetGroup.add(sprite);
    sprites.push(sprite);
    const dot = new THREE.Mesh(dotGeo, meshMat(layer, p.color, 1));
    dot.renderOrder = 21;
    planetGroup.add(dot);
    dots.push(dot);
  }

  const pairCount = (PLANETS.length * (PLANETS.length - 1)) / 2;
  const positions = new Float32Array(pairCount * 6);
  const colors = new Float32Array(pairCount * 8);
  const aspectGeo = new THREE.BufferGeometry();
  aspectGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  aspectGeo.setAttribute("color", new THREE.BufferAttribute(colors, 4));
  const aspectLines = new THREE.LineSegments(
    aspectGeo,
    layer.track(new THREE.LineBasicMaterial({ vertexColors: true }), 0.95)
  );
  aspectLines.renderOrder = 7;
  aspectLines.frustumCulled = false;
  root.add(aspectLines);

  const aspectColors = ASPECTS.map((a) => new THREE.Color(a.color));
  const lons = new Float32Array(PLANETS.length);
  const degs = new Float32Array(PLANETS.length);
  const lanes = new Int8Array(PLANETS.length);
  const LANES = [0.69, 0.6, 0.76];
  let rotation = 0;

  return {
    update(elapsed: number, dt: number, since: number) {
      rotation = (rotation + dt * 0.9) % 360;
      zodiac.rotation.z = rotation * DEG;

      for (let i = 0; i < PLANETS.length; i++) {
        lons[i] = (PLANETS[i].lon + PLANETS[i].speed * elapsed) % 360;
        let used = 0;
        for (let j = 0; j < i; j++) {
          if (separation(lons[i], lons[j]) < 8) used |= 1 << lanes[j];
        }
        let lane = 0;
        while ((used & (1 << lane)) !== 0 && lane < LANES.length - 1) lane++;
        lanes[i] = lane;
        degs[i] = 180 + lons[i] + rotation;
        setPolar(sprites[i], LANES[lane], degs[i]);
        setPolar(dots[i], 0.4, degs[i]);
      }

      let k = 0;
      for (let i = 0; i < PLANETS.length; i++) {
        for (let j = i + 1; j < PLANETS.length; j++) {
          const sep = separation(lons[i], lons[j]);
          let best = -1;
          let bestStr = 0;
          for (let a = 0; a < ASPECTS.length; a++) {
            const str = 1 - Math.abs(sep - ASPECTS[a].angle) / ORB;
            if (str > bestStr) {
              bestStr = str;
              best = a;
            }
          }
          const o = k * 6;
          const c = k * 8;
          if (best >= 0) {
            positions[o] = Math.cos(degs[i] * DEG) * 0.4;
            positions[o + 1] = Math.sin(degs[i] * DEG) * 0.4;
            positions[o + 2] = 0;
            positions[o + 3] = Math.cos(degs[j] * DEG) * 0.4;
            positions[o + 4] = Math.sin(degs[j] * DEG) * 0.4;
            positions[o + 5] = 0;
            const col = aspectColors[best];
            const alpha = 0.3 + 0.7 * bestStr;
            colors[c] = col.r; colors[c + 1] = col.g; colors[c + 2] = col.b; colors[c + 3] = alpha;
            colors[c + 4] = col.r; colors[c + 5] = col.g; colors[c + 6] = col.b; colors[c + 7] = alpha;
          } else {
            for (let z = 0; z < 6; z++) positions[o + z] = 0;
            for (let z = 0; z < 8; z++) colors[c + z] = 0;
          }
          k++;
        }
      }
      aspectGeo.attributes.position.needsUpdate = true;
      aspectGeo.attributes.color.needsUpdate = true;

      root.scale.setScalar(0.94 + 0.06 * easeOut(clamp01(since / 1.1)));
    },
  };
}

interface RevealItem {
  obj: THREE.Object3D;
  start: number;
  kind: "bar" | "pop";
  base: THREE.Vector3;
}

function buildMatrix(layer: FadeLayer) {
  const root = layer.group;
  const items: RevealItem[] = [];
  const reg = (obj: THREE.Object3D, start: number, kind: "bar" | "pop") => {
    items.push({ obj, start, kind, base: obj.scale.clone() });
  };
  const pts = MATRIX_ANGLES.map((a) => polar(0.9, a));

  for (let i = 0; i < 8; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % 8];
    reg(addBar(layer, root, x1, y1, x2, y2, 0.003, "#8b8794", 0.9, 2), 0.05 * i, "bar");
  }

  const square = [1, 3, 5, 7];
  const diamond = [0, 2, 4, 6];
  for (let i = 0; i < 4; i++) {
    const [sx1, sy1] = pts[square[i]];
    const [sx2, sy2] = pts[square[(i + 1) % 4]];
    reg(addBar(layer, root, sx1, sy1, sx2, sy2, 0.004, "#8b8794", 0.55, 2), 0.35 + i * 0.06, "bar");
    const [dx1, dy1] = pts[diamond[i]];
    const [dx2, dy2] = pts[diamond[(i + 1) % 4]];
    reg(addBar(layer, root, dx1, dy1, dx2, dy2, 0.004, "#8b8794", 0.55, 2), 0.4 + i * 0.06, "bar");
  }

  const dashed = (x1: number, y1: number, x2: number, y2: number, color: string, start: number) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.max(1, Math.floor(len / 0.05));
    for (let k = 0; k < n; k++) {
      const t0 = k / n;
      const t1 = t0 + 0.6 / n;
      const bar = addBar(
        layer, root,
        x1 + (x2 - x1) * t0, y1 + (y2 - y1) * t0,
        x1 + (x2 - x1) * t1, y1 + (y2 - y1) * t1,
        0.006, color, 0.9, 3
      );
      reg(bar, start + k * 0.012, "bar");
    }
  };
  dashed(pts[0][0], pts[0][1], pts[4][0], pts[4][1], "#f783ac", 0.6);
  dashed(pts[2][0], pts[2][1], pts[6][0], pts[6][1], "#e8c39e", 0.65);

  reg(addBar(layer, root, pts[1][0], pts[1][1], pts[5][0], pts[5][1], 0.008, "#748ffc", 1, 4), 0.75, "bar");
  reg(addBar(layer, root, pts[3][0], pts[3][1], pts[7][0], pts[7][1], 0.008, "#ff6b6b", 1, 4), 0.8, "bar");

  const ageGeo = new THREE.CircleGeometry(0.011, 16);
  for (let e = 0; e < 8; e++) {
    const [ax, ay] = pts[e];
    const [bx, by] = pts[(e + 1) % 8];
    for (let k = 1; k <= 7; k++) {
      const t = k / 8;
      const dot = new THREE.Mesh(ageGeo, meshMat(layer, DOT_COLORS[(e + k) % 4], 1));
      dot.position.set(ax + (bx - ax) * t, ay + (by - ay) * t, 0);
      dot.renderOrder = 8;
      root.add(dot);
      reg(dot, 0.9 + (e * 7 + k) * 0.008, "pop");
    }
  }

  MATRIX_SPOKES.forEach((spoke, s) => {
    MATRIX_RADII.forEach((r, level) => {
      const [x, y] = polar(r, MATRIX_ANGLES[s]);
      const start = 1.0 + level * 0.12 + s * 0.03;
      reg(addDisc(layer, root, x, y, MATRIX_DISC[level], spoke.colors[level], DARK, 10), start, "pop");
      const lbl = makeLabel(layer, String(spoke.nums[level]), DARK, MATRIX_LABEL[level], 700, 30);
      lbl.position.set(x, y, 0);
      root.add(lbl);
      reg(lbl, start + 0.05, "pop");
    });
  });

  MATRIX_INNER.forEach((node, i) => {
    const start = 1.3 + i * 0.05;
    reg(addDisc(layer, root, node.x, node.y, 0.058, node.c, DARK, 10), start, "pop");
    const lbl = makeLabel(layer, String(node.n), DARK, 0.065, 700, 30);
    lbl.position.set(node.x, node.y, 0);
    root.add(lbl);
    reg(lbl, start + 0.05, "pop");
  });

  const center = addDisc(layer, root, 0, 0, 0.15, "#ff91e9", DARK, 12);
  const centerLabel = makeLabel(layer, "16", DARK, 0.17, 700, 32);
  root.add(centerLabel);

  const traveler = new THREE.Mesh(new THREE.CircleGeometry(0.022, 24), meshMat(layer, LINE, 0.95));
  traveler.renderOrder = 40;
  root.add(traveler);

  return {
    update(elapsed: number, since: number) {
      for (const item of items) {
        const p = clamp01((since - item.start) / (item.kind === "bar" ? 0.45 : 0.4));
        if (item.kind === "bar") {
          item.obj.scale.set(Math.max(0.0001, item.base.x * easeOut(p)), item.base.y, item.base.z);
        } else {
          const s = Math.max(0.0001, easeOutBack(p));
          item.obj.scale.set(item.base.x * s, item.base.y * s, item.base.z);
        }
      }

      const cp = Math.max(0.0001, easeOutBack(clamp01((since - 1.45) / 0.45)));
      const pulse = cp * (1 + 0.035 * Math.sin(elapsed * 2.2));
      center.scale.setScalar(pulse);
      centerLabel.scale.set(0.17 * pulse, 0.17 * pulse, 1);

      traveler.visible = since > 1.8;
      const u = (elapsed * 0.05) % 1;
      const e = Math.floor(u * 8);
      const f = u * 8 - e;
      const [ax, ay] = pts[e];
      const [bx, by] = pts[(e + 1) % 8];
      traveler.position.set(ax + (bx - ax) * f, ay + (by - ay) * f, 0);
    },
  };
}

export default function NatalHeroScene({ className = "" }: NatalHeroSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const [mode, setMode] = useState<Mode>("natal");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let created: THREE.WebGLRenderer | null = null;
    try {
      created = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      created = null;
    }
    if (!created) {
      setFailed(true);
      return;
    }
    const renderer = created;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-VIEW, VIEW, VIEW, -VIEW, 0.1, 10);
    camera.position.set(0, 0, 5);

    const stars = buildStars(scene);
    const natalLayer = new FadeLayer();
    const matrixLayer = new FadeLayer();
    scene.add(natalLayer.group, matrixLayer.group);
    const natal = buildNatal(natalLayer);
    const matrix = buildMatrix(matrixLayer);

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reduceQuery.matches;
    let current: Mode = "natal";
    let isPinned = false;
    let shownAt = 0;
    let clock = 0;
    let last = performance.now();
    let raf = 0;
    let onScreen = true;
    natalLayer.target = 1;

    const renderFrame = (dt: number, instant: boolean) => {
      stars.update(instant ? 0 : clock);
      natalLayer.step(dt, instant);
      matrixLayer.step(dt, instant);
      const since = instant ? 99 : clock - shownAt;
      if (natalLayer.group.visible) {
        natal.update(instant ? 0 : clock, instant ? 0 : dt, current === "natal" ? since : 99);
      }
      if (matrixLayer.group.visible) {
        matrix.update(instant ? 0 : clock, current === "matrix" ? since : 99);
      }
      renderer.render(scene, camera);
    };

    const show = (next: Mode, pin: boolean) => {
      if (pin) isPinned = true;
      if (next !== current) {
        current = next;
        shownAt = clock;
        setMode(next);
      }
      natalLayer.target = next === "natal" ? 1 : 0;
      matrixLayer.target = next === "matrix" ? 1 : 0;
      if (reduced) renderFrame(0, true);
    };
    engineRef.current = { show };

    const resize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setSize(w, h, false);
      const aspect = w / h;
      if (aspect >= 1) {
        camera.left = -VIEW * aspect;
        camera.right = VIEW * aspect;
        camera.top = VIEW;
        camera.bottom = -VIEW;
      } else {
        camera.left = -VIEW;
        camera.right = VIEW;
        camera.top = VIEW / aspect;
        camera.bottom = -VIEW / aspect;
      }
      camera.updateProjectionMatrix();
      if (reduced) renderFrame(0, true);
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!onScreen || document.hidden) return;
      clock += dt;
      if (!isPinned) {
        const duration = current === "natal" ? NATAL_SECONDS : MATRIX_SECONDS;
        if (clock - shownAt > duration) show(current === "natal" ? "matrix" : "natal", false);
      }
      renderFrame(dt, false);
    };
    const start = () => {
      if (!raf && !reduced) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();
    const io = new IntersectionObserver((entries) => {
      onScreen = entries.some((e) => e.isIntersecting);
    }, { threshold: 0.05 });
    io.observe(host);
    const onReduce = () => {
      reduced = reduceQuery.matches;
      if (reduced) {
        stop();
        renderFrame(0, true);
      } else {
        start();
      }
    };
    reduceQuery.addEventListener("change", onReduce);

    if (reduced) renderFrame(0, true);
    else start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      reduceQuery.removeEventListener("change", onReduce);
      engineRef.current = null;
      scene.traverse((obj) => {
        const holder = obj as THREE.Mesh;
        if (!(obj instanceof THREE.Sprite) && holder.geometry) holder.geometry.dispose();
        const material = holder.material;
        const list = Array.isArray(material) ? material : material ? [material] : [];
        list.forEach((mat) => {
          const withMap = mat as THREE.MeshBasicMaterial;
          if (withMap.map) withMap.map.dispose();
          mat.dispose();
        });
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, []);

  const pick = (next: Mode) => {
    if (engineRef.current) engineRef.current.show(next, true);
    else setMode(next);
  };

  const caption = CAPTIONS[mode];

  return (
    <div className={`natal-hero__scene ${className}`}>
      <div className="natal-hero__scene-head">
        <div className="natal-hero__caption" aria-live="polite">
          <span className="natal-hero__kicker">{caption.kicker}</span>
          <strong className="natal-hero__title">{caption.title}</strong>
          <span className="natal-hero__caption-text">{caption.text}</span>
        </div>
        <SegmentedControl
          aria-label="Preview type"
          className="natal-hero__toggle"
          selectedKeys={[mode]}
          onSelectionChange={(keys) => {
            const key = Array.from(keys)[0];
            if (key === "natal" || key === "matrix") pick(key);
          }}
        >
          <SegmentedControlItem id="natal">Natal</SegmentedControlItem>
          <SegmentedControlItem id="matrix">Matrix</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <div className="natal-hero__stage">
        <div ref={hostRef} className="natal-hero__canvas" aria-hidden="true" />
        {failed && <div className="natal-hero__fallback">Preview unavailable on this device.</div>}
      </div>
      <ul className="natal-hero__legend">
        {LEGENDS[mode].map((item) => (
          <li key={item.label}>
            <span className="natal-hero__swatch" style={{ background: item.color }} aria-hidden="true" />
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}