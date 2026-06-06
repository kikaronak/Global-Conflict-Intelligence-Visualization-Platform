import { mockConflicts, mockEvents, mockWeapons, mockCountries, mockNewsCorrelations, Conflict, Event, Weapon, CountryIntelligence, NewsCorrelation } from '../mock-data';

const IS_SERVER = typeof window === 'undefined';

function getStorageItem<T>(key: string, defaultValue: T): T {
  if (IS_SERVER) return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading localStorage key "${key}":`, error);
    return defaultValue;
  }
}

function setStorageItem<T>(key: string, value: T): void {
  if (IS_SERVER) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing localStorage key "${key}":`, error);
  }
}

export class LocalDatabase {
  private static initKey = 'gcip_initialized';

  static initialize() {
    if (IS_SERVER) return;
    const initialized = localStorage.getItem(this.initKey);
    if (!initialized) {
      localStorage.setItem('gcip_conflicts', JSON.stringify(mockConflicts));
      localStorage.setItem('gcip_events', JSON.stringify(mockEvents));
      localStorage.setItem('gcip_weapons', JSON.stringify(mockWeapons));
      localStorage.setItem('gcip_countries', JSON.stringify(mockCountries));
      localStorage.setItem('gcip_news', JSON.stringify(mockNewsCorrelations));
      localStorage.setItem(this.initKey, 'true');
    }
  }

  static getConflicts(): Conflict[] {
    this.initialize();
    return getStorageItem<Conflict[]>('gcip_conflicts', mockConflicts);
  }

  static getEvents(): Event[] {
    this.initialize();
    return getStorageItem<Event[]>('gcip_events', mockEvents);
  }

  static getWeapons(): Weapon[] {
    this.initialize();
    return getStorageItem<Weapon[]>('gcip_weapons', mockWeapons);
  }

  static getCountries(): CountryIntelligence[] {
    this.initialize();
    return getStorageItem<CountryIntelligence[]>('gcip_countries', mockCountries);
  }

  static getNewsCorrelations(): NewsCorrelation[] {
    this.initialize();
    return getStorageItem<NewsCorrelation[]>('gcip_news', mockNewsCorrelations);
  }

  static addEvent(event: Omit<Event, 'id'>): Event {
    const events = this.getEvents();
    const newEvent: Event = {
      ...event,
      id: `local-evt-${Date.now()}`
    };
    events.unshift(newEvent); // Add to the top
    setStorageItem('gcip_events', events);
    return newEvent;
  }

  static updateEvent(id: string, updatedFields: Partial<Event>): Event {
    const events = this.getEvents();
    const index = events.findIndex(e => e.id === id);
    if (index === -1) throw new Error('Event not found');
    const updatedEvent = { ...events[index], ...updatedFields };
    events[index] = updatedEvent;
    setStorageItem('gcip_events', events);
    return updatedEvent;
  }

  static deleteEvent(id: string): void {
    const events = this.getEvents();
    const filtered = events.filter(e => e.id !== id);
    setStorageItem('gcip_events', filtered);
  }

  static replaceAllEvents(events: Event[]): void {
    this.initialize();
    setStorageItem('gcip_events', events);
  }

  static addConflict(conflict: Omit<Conflict, 'id'>): Conflict {
    const conflicts = this.getConflicts();
    const newConflict: Conflict = {
      ...conflict,
      id: `local-con-${Date.now()}`
    };
    conflicts.push(newConflict);
    setStorageItem('gcip_conflicts', conflicts);
    return newConflict;
  }

  static updateConflict(id: string, updatedFields: Partial<Conflict>): Conflict {
    const conflicts = this.getConflicts();
    const index = conflicts.findIndex(c => c.id === id);
    if (index === -1) throw new Error('Conflict not found');
    const updated = { ...conflicts[index], ...updatedFields };
    conflicts[index] = updated;
    setStorageItem('gcip_conflicts', conflicts);
    return updated;
  }

  static deleteConflict(id: string): void {
    const conflicts = this.getConflicts();
    const filtered = conflicts.filter(c => c.id !== id);
    setStorageItem('gcip_conflicts', filtered);
  }

  static addWeapon(weapon: Omit<Weapon, 'id'>): Weapon {
    const weapons = this.getWeapons();
    const newWeapon: Weapon = {
      ...weapon,
      id: `local-wep-${Date.now()}`
    };
    weapons.push(newWeapon);
    setStorageItem('gcip_weapons', weapons);
    return newWeapon;
  }

  static resetDatabase(): void {
    if (IS_SERVER) return;
    localStorage.removeItem(this.initKey);
    localStorage.removeItem('gcip_conflicts');
    localStorage.removeItem('gcip_events');
    localStorage.removeItem('gcip_weapons');
    localStorage.removeItem('gcip_countries');
    localStorage.removeItem('gcip_news');
    this.initialize();
  }
}
