import { isSupabaseConfigured, SupabaseDatabase } from './supabase-db';
import { LocalDatabase } from './local-db';
import { Conflict, Event, Weapon, CountryIntelligence, NewsCorrelation } from '../mock-data';

export const isUsingSupabase = () => {
  return isSupabaseConfigured();
};

export class DbClient {
  static async getConflicts(): Promise<Conflict[]> {
    if (isUsingSupabase()) {
      try {
        return await SupabaseDatabase.getConflicts();
      } catch (e) {
        console.warn('Supabase getConflicts failed, falling back to local database', e);
        return LocalDatabase.getConflicts();
      }
    }
    return LocalDatabase.getConflicts();
  }

  static async getEvents(): Promise<Event[]> {
    if (isUsingSupabase()) {
      try {
        return await SupabaseDatabase.getEvents();
      } catch (e) {
        console.warn('Supabase getEvents failed, falling back to local database', e);
        return LocalDatabase.getEvents();
      }
    }
    return LocalDatabase.getEvents();
  }

  static async getWeapons(): Promise<Weapon[]> {
    if (isUsingSupabase()) {
      try {
        return await SupabaseDatabase.getWeapons();
      } catch (e) {
        console.warn('Supabase getWeapons failed, falling back to local database', e);
        return LocalDatabase.getWeapons();
      }
    }
    return LocalDatabase.getWeapons();
  }

  static async getCountries(): Promise<CountryIntelligence[]> {
    if (isUsingSupabase()) {
      try {
        return await SupabaseDatabase.getCountries();
      } catch (e) {
        console.warn('Supabase getCountries failed, falling back to local database', e);
        return LocalDatabase.getCountries();
      }
    }
    return LocalDatabase.getCountries();
  }

  static async getNewsCorrelations(): Promise<NewsCorrelation[]> {
    if (isUsingSupabase()) {
      try {
        return await SupabaseDatabase.getNewsCorrelations();
      } catch (e) {
        console.warn('Supabase getNewsCorrelations failed, falling back to local database', e);
        return LocalDatabase.getNewsCorrelations();
      }
    }
    return LocalDatabase.getNewsCorrelations();
  }

  static async addEvent(event: Omit<Event, 'id'>): Promise<Event> {
    if (isUsingSupabase()) {
      try {
        return await SupabaseDatabase.addEvent(event);
      } catch (e) {
        console.warn('Supabase addEvent failed, falling back to local database', e);
        return LocalDatabase.addEvent(event);
      }
    }
    return LocalDatabase.addEvent(event);
  }

  static async updateEvent(id: string, updatedFields: Partial<Event>): Promise<Event> {
    if (isUsingSupabase()) {
      try {
        return await SupabaseDatabase.updateEvent(id, updatedFields);
      } catch (e) {
        console.warn('Supabase updateEvent failed, falling back to local database', e);
        return LocalDatabase.updateEvent(id, updatedFields);
      }
    }
    return LocalDatabase.updateEvent(id, updatedFields);
  }

  static async deleteEvent(id: string): Promise<void> {
    if (isUsingSupabase()) {
      try {
        await SupabaseDatabase.deleteEvent(id);
        return;
      } catch (e) {
        console.warn('Supabase deleteEvent failed, falling back to local database', e);
        LocalDatabase.deleteEvent(id);
        return;
      }
    }
    LocalDatabase.deleteEvent(id);
  }

  static async addConflict(conflict: Omit<Conflict, 'id'>): Promise<Conflict> {
    if (isUsingSupabase()) {
      try {
        return await SupabaseDatabase.addConflict(conflict);
      } catch (e) {
        console.warn('Supabase addConflict failed, falling back to local database', e);
        return LocalDatabase.addConflict(conflict);
      }
    }
    return LocalDatabase.addConflict(conflict);
  }

  static async updateConflict(id: string, updatedFields: Partial<Conflict>): Promise<Conflict> {
    if (isUsingSupabase()) {
      try {
        return await SupabaseDatabase.updateConflict(id, updatedFields);
      } catch (e) {
        console.warn('Supabase updateConflict failed, falling back to local database', e);
        return LocalDatabase.updateConflict(id, updatedFields);
      }
    }
    return LocalDatabase.updateConflict(id, updatedFields);
  }

  static async deleteConflict(id: string): Promise<void> {
    if (isUsingSupabase()) {
      try {
        await SupabaseDatabase.deleteConflict(id);
        return;
      } catch (e) {
        console.warn('Supabase deleteConflict failed, falling back to local database', e);
        LocalDatabase.deleteConflict(id);
        return;
      }
    }
    LocalDatabase.deleteConflict(id);
  }

  static async addWeapon(weapon: Omit<Weapon, 'id'>): Promise<Weapon> {
    if (isUsingSupabase()) {
      try {
        return await SupabaseDatabase.addWeapon(weapon);
      } catch (e) {
        console.warn('Supabase addWeapon failed, falling back to local database', e);
        return LocalDatabase.addWeapon(weapon);
      }
    }
    return LocalDatabase.addWeapon(weapon);
  }

  static resetLocalDatabase(): void {
    LocalDatabase.resetDatabase();
  }

  static replaceAllEvents(events: Event[]): void {
    LocalDatabase.replaceAllEvents(events);
  }

  /** Persist events via admin API (Supabase server-side or local fallback). */
  static async saveEventsViaAdminApi(events: Event[]): Promise<'supabase' | 'local'> {
    const res = await fetch('/api/admin/events', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ events }),
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      throw new Error(err.error || 'Failed to save events');
    }
    const data = (await res.json()) as { mode: 'supabase' | 'client' };
    if (data.mode === 'client') {
      LocalDatabase.replaceAllEvents(events);
      return 'local';
    }
    return 'supabase';
  }
}
