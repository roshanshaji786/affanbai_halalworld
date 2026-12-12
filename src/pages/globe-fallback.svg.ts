// Static globe drawn at build time. Shown instantly, then cross-faded into the WebGL globe on capable devices.
import { Euler, Quaternion, Vector3 } from 'three';

import { LAND } from '../scripts/land-points';
import { mapColour } from '../scripts/map-colours';

const vec = (lat: number, lon: number) => {
  const phi = ((90 - lat) * Math.PI) / 180, theta = ((lon + 180) * Math.PI) / 180;
  return new Vector3(-Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta));
};

export function GET() {
  const S = 600, C = 300, R = 244;
  const f = vec(19, 58);
  const q = new Quaternion().setFromEuler(new Euler((19 * Math.PI) / 180, -Math.atan2(f.x, f.z), 0, 'XYZ'));
  const tilt = new Quaternion().setFromEuler(new Euler(0.18, 0, 0));
  const P = (v: Vector3) => v.clone().applyQuaternion(q).applyQuaternion(tilt);
  let hot = '';
  const byCol: Record<string, string> = {};
  const hotSpots = [vec(8.48, 76.92), vec(21.42, 39.83), vec(24.47, 39.61), vec(25.2, 55.27)];
  for (let i = 0; i < LAND.length; i += 2) {
    const v0 = vec(LAND[i] / 10, LAND[i + 1] / 10);
    const v = P(v0);
    if (v.z < 0.08) continue;
    const seg = `M${(C + v.x * R).toFixed(1)} ${(C - v.y * R).toFixed(1)}h0`;
    if (hotSpots.some((h) => h.distanceTo(v0) < 0.3)) hot += seg;
    const c = mapColour(LAND[i] / 10, LAND[i + 1] / 10);
    byCol[c] = (byCol[c] ?? '') + seg;
  }
  const arcs = [[8.48, 76.92, 21.42, 39.83], [8.48, 76.92, 24.47, 39.61], [10.15, 76.4, 25.2, 55.27], [8.48, 76.92, 41, 28.97], [10.15, 76.4, 3.14, 101.69]]
    .map(([a1, o1, a2, o2]) => {
      const a = vec(a1, o1), b = vec(a2, o2), lift = 0.12 + a.angleTo(b) * 0.32;
      let d = '';
      for (let s = 0; s <= 30; s++) {
        const t = s / 30, p = P(a.clone().lerp(b, t).normalize().multiplyScalar(1 + Math.sin(Math.PI * t) * lift));
        d += `${s ? 'L' : 'M'}${(C + p.x * R).toFixed(1)} ${(C - p.y * R).toFixed(1)}`;
      }
      return `<path d="${d}"/>`;
    })
    .join('');
  const PAL: Record<string, string[]> = { teal: ['#0e3a40', '#06181b', '#2f5e63', '#e3c98c', '#8fb3b6'], emerald: ['#0b4f3a', '#04190f', '#2b6b52', '#dcc07a', '#8fbfa9'] };
  const k = PAL[import.meta.env.PUBLIC_THEME ?? ''] ?? ['#232326', '#0e0e10', '#4a4b50', '#d4d5d9', '#c9cbd0'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}"><defs><radialGradient id="b" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="${k[0]}"/><stop offset=".8" stop-color="${k[1]}"/><stop offset="1" stop-color="${k[2]}"/></radialGradient><radialGradient id="h" r=".5"><stop offset=".78" stop-color="${k[3]}" stop-opacity=".22"/><stop offset="1" stop-color="${k[3]}" stop-opacity="0"/></radialGradient></defs><circle cx="${C}" cy="${C}" r="${R * 1.2}" fill="url(#h)"/><circle cx="${C}" cy="${C}" r="${R}" fill="url(#b)"/>${Object.entries(byCol).map(([c, d]) => `<path d="${d}" stroke="${c}" stroke-opacity=".9" stroke-width="3.4" stroke-linecap="round"/>`).join('')}<path d="${hot}" stroke="${k[3]}" stroke-opacity=".35" stroke-width="3.6" stroke-linecap="round"/><g fill="none" stroke="${k[3]}" stroke-width="1.6" stroke-opacity=".75">${arcs}</g></svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
}
