import { createClient } from '@supabase/supabase-js';
import { Conflict, Event, Weapon, CountryIntelligence, NewsCorrelation } from '../mock-data';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = () => {
  return supabaseUrl !== '' && supabaseAnonKey !== '';
};

// Gracefully instantiate client or return null if not configured
export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export class SupabaseDatabase {
  static async getConflicts(): Promise<Conflict[]> {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { data, error } = await supabase
      .from('conflicts')
      .select('*')
      .order('intensity_score', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async getEvents(): Promise<Event[]> {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('timestamp', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async getWeapons(): Promise<Weapon[]> {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { data, error } = await supabase
      .from('weapons')
      .select('*')
      .order('name');

    if (error) throw error;
    return data || [];
  }

  static async getCountries(): Promise<CountryIntelligence[]> {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { data, error } = await supabase
      .from('countries')
      .select('*')
      .order('name');

    if (error) throw error;
    return data || [];
  }

  static async getNewsCorrelations(): Promise<NewsCorrelation[]> {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { data, error } = await supabase
      .from('news_correlations')
      .select('*')
      .order('timestamp', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async addEvent(event: Omit<Event, 'id'>): Promise<Event> {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { data, error } = await supabase
      .from('events')
      .insert([event])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async updateEvent(id: string, updatedFields: Partial<Event>): Promise<Event> {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { data, error } = await supabase
      .from('events')
      .update(updatedFields)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async deleteEvent(id: string): Promise<void> {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  static async addConflict(conflict: Omit<Conflict, 'id'>): Promise<Conflict> {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { data, error } = await supabase
      .from('conflicts')
      .insert([conflict])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async updateConflict(id: string, updatedFields: Partial<Conflict>): Promise<Conflict> {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { data, error } = await supabase
      .from('conflicts')
      .update(updatedFields)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async deleteConflict(id: string): Promise<void> {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { error } = await supabase
      .from('conflicts')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  static async addWeapon(weapon: Omit<Weapon, 'id'>): Promise<Weapon> {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { data, error } = await supabase
      .from('weapons')
      .insert([weapon])
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}
