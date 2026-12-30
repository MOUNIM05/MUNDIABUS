import type { Schedule, Stop, Simulation } from '@/types/domain';

export type GpsPeriod = 'MORNING' | 'CLASS' | 'EVENING' | 'CLOSED';
export const GPS_HOURS = { morningStart: 360, morningEnd: 540, eveningStart: 960, eveningEnd: 1140 } as const;
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function casablancaClock(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Casablanca', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find(part => part.type === type)?.value ?? '';
  const h = Number(get('hour')), m = Number(get('minute')), s = Number(get('second'));
  const minute = h * 60 + m + s / 60;
  const day = weekdays.indexOf(get('weekday'));
  const period: GpsPeriod = minute >= GPS_HOURS.morningStart && minute < GPS_HOURS.morningEnd ? 'MORNING'
    : minute >= GPS_HOURS.morningEnd && minute < GPS_HOURS.eveningStart ? 'CLASS'
    : minute >= GPS_HOURS.eveningStart && minute < GPS_HOURS.eveningEnd ? 'EVENING' : 'CLOSED';
  return { minute, day, period, time: String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') };
}
export type CasablancaClock = ReturnType<typeof casablancaClock>;
function timeMinutes(value: string) {
  const [hour, minute] = value.split(':').map(Number);
  return hour * 60 + minute;
}

export function estimateScheduledTrip(schedules: Schedule[], stops: Stop[], clock: CasablancaClock, lineId: number) {
  const direction = clock.period === 'MORNING' ? 'OUTBOUND' : clock.period === 'EVENING' ? 'RETURN' : null;
  const ordered = direction === 'RETURN' ? [...stops].reverse() : [...stops];
  if (!direction) return { simulation: null, next: null, stops: ordered };
  const eligible = schedules.filter(s => s.line_id === lineId && s.direction === direction && s.days.includes(clock.day))
    .sort((a, b) => timeMinutes(a.departure) - timeMinutes(b.departure));
  const trip = eligible.find(s => timeMinutes(s.departure) <= clock.minute && clock.minute < timeMinutes(s.arrival));
  const next = eligible.find(s => timeMinutes(s.departure) > clock.minute) ?? null;
  if (!trip || ordered.length < 2) return { simulation: null, next, stops: ordered };
  const start = timeMinutes(trip.departure), end = timeMinutes(trip.arrival);
  const progress = Math.max(0, Math.min(1, (clock.minute - start) / (end - start)));
  const index = Math.min(Math.floor(progress * (ordered.length - 1)) + 1, ordered.length - 1);
  const simulation: Simulation = { active: true, progress, line_id: lineId, bus_id: trip.bus_id,
    next_stop: ordered[index]?.name ?? null, eta_seconds: Math.ceil((end - clock.minute) * 60), simulated: true };
  return { simulation, next, stops: ordered };
}
