import { casablancaClock, estimateScheduledTrip } from './gpsHours';
import type { Schedule, Stop } from '@/types/domain';

describe('plages horaires de service GPS à Casablanca', () => {
  const local = (hour: string) => casablancaClock(new Date('2026-12-28T' + hour + '+01:00'));
  it.each([['05:59:59','CLOSED'],['06:00:00','MORNING'],['08:59:59','MORNING'],['09:00:00','CLASS'],['15:59:59','CLASS'],['16:00:00','EVENING'],['18:59:59','EVENING'],['19:00:00','CLOSED']])('classe %s dans %s', (time, expected) => {
    expect(local(time).period).toBe(expected);
  });
  it('calcule le trajet de retour dans le sens inverse uniquement pendant un départ planifié', () => {
    const stops = [{id:1,name:'Quartier'},{id:2,name:'Campus'}] as Stop[];
    const schedules = [{id:1,line_id:1,bus_id:1,departure:'17:30',arrival:'18:00',days:[0],direction:'RETURN'}] as Schedule[];
    const before = estimateScheduledTrip(schedules,stops,local('17:00:00'),1);
    expect(before.simulation).toBeNull();
    expect(before.next?.departure).toBe('17:30');
    const active = estimateScheduledTrip(schedules,stops,local('17:45:00'),1);
    expect(active.simulation?.progress).toBe(0.5);
    expect(active.simulation?.next_stop).toBe('Quartier');
    expect(active.stops.map(s=>s.name)).toEqual(['Campus','Quartier']);
    expect(estimateScheduledTrip(schedules,stops,local('12:00:00'),1).simulation).toBeNull();
  });
});
