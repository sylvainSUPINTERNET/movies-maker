import { random } from "remotion";

// Generates a smooth, organic closed blob path (catmull-rom -> bezier).
export const blobPath = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  seed: string,
  points = 9,
  jitter = 0.28,
): string => {
  const pts: [number, number][] = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const k = 1 - jitter + random(`${seed}-${i}`) * jitter * 2;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  const n = pts.length;
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + " Z";
};

export const palette = {
  spaceTop: "#0b0a2e",
  spaceBottom: "#2a1457",
  ocean: "#2f7bf0",
  oceanDeep: "#1f56c4",
  land: "#3ccf8e",
  landDark: "#21a36c",
  sand: "#ffd166",
  cloud: "#ffffff",
  atmosphere: "#7fd4ff",
  moon: "#cfc8e8",
  moonDark: "#9b92c4",
  accent: "#ff5d8f",
  star: "#fff7d6",
};
