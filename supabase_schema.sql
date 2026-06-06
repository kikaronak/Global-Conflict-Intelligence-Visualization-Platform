-- ==========================================
-- GLOBAL CONFLICT INTELLIGENCE PLATFORM SCHEMA
-- Paste this script into your Supabase SQL Editor
-- ==========================================

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Table: conflicts
CREATE TABLE IF NOT EXISTS conflicts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    active BOOLEAN DEFAULT true,
    description TEXT,
    default_lat DOUBLE PRECISION NOT NULL,
    default_long DOUBLE PRECISION NOT NULL,
    default_zoom DOUBLE PRECISION NOT NULL DEFAULT 2.0,
    color_theme TEXT DEFAULT '#ef4444',
    intensity_score INTEGER DEFAULT 50,
    heat_indicator TEXT DEFAULT 'stable',
    summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Table: weapons
CREATE TABLE IF NOT EXISTS weapons (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    class TEXT NOT NULL,
    range_km INTEGER,
    speed_mach DOUBLE PRECISION,
    payload_kg INTEGER,
    manufacturer TEXT,
    countries_using JSONB DEFAULT '[]'::jsonb,
    historical_usage TEXT,
    icon_url TEXT,
    specs JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Table: countries
CREATE TABLE IF NOT EXISTS countries (
    code TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    alliances JSONB DEFAULT '[]'::jsonb,
    capabilities JSONB DEFAULT '{}'::jsonb,
    geopolitical_note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Table: events
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conflict_id TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    country TEXT NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    long DOUBLE PRECISION NOT NULL,
    attacker TEXT NOT NULL,
    victim TEXT NOT NULL,
    weapon_used TEXT,
    weapon_class TEXT,
    duration INTEGER,
    casualties JSONB DEFAULT '{"deaths": 0, "wounded": 0, "civilianImpact": false}'::jsonb,
    impact_description TEXT,
    media_urls JSONB DEFAULT '[]'::jsonb,
    source_links JSONB DEFAULT '[]'::jsonb,
    confidence_score TEXT DEFAULT 'medium',
    route_origin_lat DOUBLE PRECISION,
    route_origin_long DOUBLE PRECISION,
    route_dest_lat DOUBLE PRECISION,
    route_dest_long DOUBLE PRECISION,
    severity TEXT DEFAULT 'medium',
    infrastructure_affected JSONB DEFAULT '[]'::jsonb,
    tags JSONB DEFAULT '[]'::jsonb,
    ceasefire_status BOOLEAN DEFAULT false,
    military_unit TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Table: news_correlations
CREATE TABLE IF NOT EXISTS news_correlations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    headline TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    source TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_events_conflict_id ON events(conflict_id);
CREATE INDEX IF NOT EXISTS idx_events_timestamp ON events(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_news_event_id ON news_correlations(event_id);

-- Disable RLS for rapid testing or configure appropriate read/write policies
-- To enable read access for all and write access for auth users, use:
ALTER TABLE conflicts ENABLE ROW LEVEL SECURITY;
ALTER TABLE weapons ENABLE ROW LEVEL SECURITY;
ALTER TABLE countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_correlations ENABLE ROW LEVEL SECURITY;

-- Allow public read access to all tables
CREATE POLICY "Public Read Access conflicts" ON conflicts FOR SELECT USING (true);
CREATE POLICY "Public Read Access weapons" ON weapons FOR SELECT USING (true);
CREATE POLICY "Public Read Access countries" ON countries FOR SELECT USING (true);
CREATE POLICY "Public Read Access events" ON events FOR SELECT USING (true);
CREATE POLICY "Public Read Access news_correlations" ON news_correlations FOR SELECT USING (true);

-- Allow authenticated/public write access (for demo simplicity, adjust in production)
CREATE POLICY "Enable all access for anonymous/authenticated inserts" ON events FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for conflicts" ON conflicts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for weapons" ON weapons FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for countries" ON countries FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for news_correlations" ON news_correlations FOR ALL USING (true) WITH CHECK (true);

-- Storage bucket for admin image uploads
INSERT INTO storage.buckets (id, name, public)
VALUES ('event-media', 'event-media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read event media" ON storage.objects
  FOR SELECT USING (bucket_id = 'event-media');

CREATE POLICY "Service role upload event media" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'event-media');

-- ==========================================
-- SEED INITIAL DATA (Optional)
-- You can let the client-side Admin Panel sync data or pre-seed here.
-- ==========================================
