import type { Stop } from '@/types/domain';

export type Point = { x: number; y: number };
export const TILE_SIZE = 256;
export function mercator(latitude: number, longitude: number, zoom: number): Point {
  const lat = Math.max(-85.05112878, Math.min(85.05112878, latitude)) * Math.PI / 180;
  const scale = TILE_SIZE * 2 ** zoom;
  return { x: (longitude + 180) / 360 * scale, y: (1 - Math.log(Math.tan(lat) + 1 / Math.cos(lat)) / Math.PI) / 2 * scale };
}
export function fitRoute(stops: Stop[], width: number, height: number, zoomDelta = 0) {
  const coordinates = stops.map(stop => mercator(stop.latitude, stop.longitude, 0));
  const fallback = mercator(33.5731, -7.5898, 0);
  const xs = coordinates.map(p => p.x), ys = coordinates.map(p => p.y);
  const minX = xs.length ? Math.min(...xs) : fallback.x, maxX = xs.length ? Math.max(...xs) : fallback.x;
  const minY = ys.length ? Math.min(...ys) : fallback.y, maxY = ys.length ? Math.max(...ys) : fallback.y;
  const ratio = Math.min(Math.max(width - 98, 80) / Math.max(maxX - minX, .00001), Math.max(height - 98, 80) / Math.max(maxY - minY, .00001));
  const baseZoom = Math.max(3, Math.min(17, Math.floor(Math.log2(ratio))));
  const zoom = Math.max(3, Math.min(18, baseZoom + zoomDelta));
  const scale = 2 ** zoom;
  const origin = { x: (minX + maxX) / 2 * scale - width / 2, y: (minY + maxY) / 2 * scale - height / 2 };
  const points = coordinates.map(p => ({x:p.x * scale - origin.x,y:p.y * scale - origin.y}));
  const tiles: { id: string; x: number; y: number; left: number; top: number }[] = [];
  const limit = 2 ** zoom;
  for (let x = Math.floor(origin.x / TILE_SIZE); x <= Math.floor((origin.x + width - 1) / TILE_SIZE); x++) {
    for (let y = Math.floor(origin.y / TILE_SIZE); y <= Math.floor((origin.y + height - 1) / TILE_SIZE); y++) {
      if (y < 0 || y >= limit) continue;
      const wrappedX = (x % limit + limit) % limit;
      tiles.push({id: zoom+'/'+wrappedX+'/'+y, x:wrappedX,y,left:x*TILE_SIZE-origin.x,top:y*TILE_SIZE-origin.y});
    }
  }
  return { zoom, points, tiles };
}

export function interpolateBus(points: Point[], progress: number): Point | null {
  if (!points.length) return null;
  if (points.length === 1) return points[0];
  const bounded = Math.max(0, Math.min(1, progress)) * (points.length - 1);
  const index = Math.min(points.length - 2, Math.floor(bounded));
  const a = points[index], b = points[index + 1], f = bounded - index;
  return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
}
