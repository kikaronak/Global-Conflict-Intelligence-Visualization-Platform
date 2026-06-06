import { Event } from '../mock-data';

export function getUniqueDates(evts: Event[]): string[] {
  const datesSet = new Set(evts.map((e) => e.timestamp.substring(0, 10)));
  return Array.from(datesSet).sort();
}
