import { fitRoute, interpolateBus, mercator } from './routeMap';
import type { Stop } from '@/types/domain';
it('projects stops within the fitted viewport and only requests visible tiles', () => {
  const stops = [{latitude:33.5731,longitude:-7.5898},{latitude:33.5831,longitude:-7.5748}] as Stop[];
  const map = fitRoute(stops,342,350);
  expect(map.points).toHaveLength(2);
  for(const p of map.points){expect(p.x).toBeGreaterThanOrEqual(0);expect(p.x).toBeLessThanOrEqual(342);expect(p.y).toBeGreaterThanOrEqual(0);expect(p.y).toBeLessThanOrEqual(350);}
  expect(map.tiles.length).toBeGreaterThan(0); expect(map.tiles.length).toBeLessThan(10);
  expect(mercator(0,0,0)).toEqual({x:128,y:128});
});
it('interpolates the bus continuously between points in both directions', () => {
  const points=[{x:0,y:0},{x:10,y:20},{x:30,y:40}];
  expect(interpolateBus(points,0)).toEqual(points[0]);
  expect(interpolateBus(points,.25)).toEqual({x:5,y:10});
  expect(interpolateBus(points,.75)).toEqual({x:20,y:30});
  expect(interpolateBus(points,1)).toEqual(points[2]);
  expect(interpolateBus([...points].reverse(),.25)).toEqual({x:20,y:30});
});
