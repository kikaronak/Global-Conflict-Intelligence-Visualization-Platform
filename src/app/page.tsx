'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DbClient } from '../lib/db/client';
import { Conflict, Event, Weapon, CountryIntelligence, NewsCorrelation } from '../lib/mock-data';
import { Language, translations } from '../lib/translations';
import { getUniqueDates } from '../lib/utils/dates';

// Components
import ConflictHeader from '../components/dashboard/conflict-header';
import TimelineSlider from '../components/dashboard/timeline-slider';
import ControlPanel from '../components/dashboard/control-panel';
import InteractiveGlobe from '../components/dashboard/interactive-globe';
import InfoPanel from '../components/dashboard/info-panel';
import CasualtyAnalytics from '../components/dashboard/casualty-analytics';
import WeaponIntelligence from '../components/dashboard/weapon-intelligence';
import CountryIntelligenceComponent from '../components/dashboard/country-intelligence';
import NewsCorrelationComponent from '../components/dashboard/news-correlation';
import AirspaceViolation from '../components/dashboard/airspace-violation';
import ComparisonView from '../components/dashboard/comparison-view';

import { Activity } from 'lucide-react';

export default function Home() {
  // Localization
  const [lang, setLang] = useState<Language>('en');
  const t = translations[lang];

  // Core Data State
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [weapons, setWeapons] = useState<Weapon[]>([]);
  const [countries, setCountries] = useState<CountryIntelligence[]>([]);
  const [news, setNews] = useState<NewsCorrelation[]>([]);

  // Navigation / Control state
  const [selectedConflictSlug, setSelectedConflictSlug] = useState<string | null>(null);
  const [timelineIndex, setTimelineIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isHeatmapMode, setIsHeatmapMode] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'globe' | 'comparison' | 'weapons' | 'countries' | 'news' | 'simulation'>('globe');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Selected Event details
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  // Globe camera commands
  const [cameraCoords, setCameraCoords] = useState<{ lat: number; lng: number; zoom: number } | null>(null);

  // Load database on mount
  useEffect(() => {
    async function loadData() {
      const dbConflicts = await DbClient.getConflicts();
      const dbEvents = await DbClient.getEvents();
      const dbWeapons = await DbClient.getWeapons();
      const dbCountries = await DbClient.getCountries();
      const dbNews = await DbClient.getNewsCorrelations();

      setConflicts(dbConflicts);
      setEvents(dbEvents);
      setWeapons(dbWeapons);
      setCountries(dbCountries);
      setNews(dbNews);

      if (dbEvents.length > 0) {
        // Set timeline index to the last date index
        setTimelineIndex(getUniqueDates(dbEvents).length - 1);
      }
    }
    loadData();
  }, []);

  const allDates = getUniqueDates(events);
  const selectedDateStr = allDates[timelineIndex];

  // Filtering Logic
  const filteredEvents = events.filter((evt) => {
    // 1. Conflict Filter
    if (selectedConflictSlug) {
      const matchedConflict = conflicts.find((c) => c.slug === selectedConflictSlug);
      if (matchedConflict && evt.conflict_id !== matchedConflict.id) return false;
    }

    // 2. Timeline Date Filter (Show all events up to the selected date index)
    if (selectedDateStr) {
      const evtDateStr = evt.timestamp.substring(0, 10);
      if (evtDateStr > selectedDateStr) return false;
    }

    // 3. Search Query Filter
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      const match =
        evt.country.toLowerCase().includes(query) ||
        evt.weapon_used.toLowerCase().includes(query) ||
        evt.attacker.toLowerCase().includes(query) ||
        evt.victim.toLowerCase().includes(query) ||
        evt.impact_description.toLowerCase().includes(query) ||
        evt.severity.toLowerCase().includes(query);
      if (!match) return false;
    }

    return true;
  });

  // Calculate Geopolitical Escalation Risk Index (GERI) dynamically
  const calculateGERI = () => {
    if (filteredEvents.length === 0) return 0;
    const extremeStrikes = filteredEvents.filter((e) => e.severity === 'extreme').length;
    const highStrikes = filteredEvents.filter((e) => e.severity === 'high').length;
    
    let totalCasualties = 0;
    filteredEvents.forEach((e) => {
      totalCasualties += e.casualties.deaths + e.casualties.wounded;
    });

    // Weighted index score
    const score = Math.round(
      (filteredEvents.length * 6) + 
      (totalCasualties * 1.2) + 
      (extremeStrikes * 25) + 
      (highStrikes * 12)
    );
    return Math.min(100, Math.max(5, score));
  };

  const geriIndex = calculateGERI();

  // Get Threat Status from GERI score
  const getGeriStatus = (score: number) => {
    if (score >= 80) return { label: 'Critical escalation', color: 'text-red-700 bg-red-50 border-red-200' };
    if (score >= 50) return { label: 'High security risk', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    if (score >= 20) return { label: 'Moderate level', color: 'text-yellow-700 bg-yellow-50 border-yellow-200' };
    return { label: 'Stable sector', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  };

  const geriStatus = getGeriStatus(geriIndex);

  // Trigger: Top Card Selection Click
  const handleSelectConflict = (slug: string, lat: number, lng: number, zoom: number) => {
    setSelectedConflictSlug(slug);
    setCameraCoords({ lat, lng, zoom });
    
    // Smooth scroll down to globe section
    const globeSection = document.getElementById('globe-visor-section');
    if (globeSection) {
      globeSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Trigger: Click recent list item or point to focus camera
  const handleFocusEvent = (evt: Event) => {
    setSelectedEvent(evt);
    setCameraCoords({ lat: evt.lat, lng: evt.long, zoom: 4 });
  };

  return (
    <div className="dashboard-shell flex min-h-screen flex-1 flex-col overflow-x-hidden">
      <header className="z-10 flex flex-col items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--card)] px-6 py-4 sm:flex-row">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-muted)] text-sm font-semibold text-[var(--accent)]">
            GC
          </div>
          <div className="flex flex-col">
            <h1 className="text-base font-semibold tracking-tight text-[var(--foreground)]">
              {t.title}
            </h1>
            <span className="text-xs text-[var(--muted)]">{t.subtitle}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-xs font-medium text-[var(--foreground)] transition hover:bg-[var(--accent-muted)]"
          >
            <Activity className="h-3.5 w-3.5" />
            <span>{t.adminPanel}</span>
          </Link>
        </div>
      </header>

      {/* Top Conflict Status Summary Cards */}
      <ConflictHeader
        conflicts={conflicts}
        events={events}
        selectedConflict={selectedConflictSlug}
        onSelectConflict={handleSelectConflict}
        lang={lang}
      />

      {/* Sticky Chronological Date Slider */}
      <TimelineSlider
        dates={allDates}
        selectedDateIndex={timelineIndex}
        onSelectDateIndex={setTimelineIndex}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying(!isPlaying)}
        lang={lang}
      />

      {/* Operational Mode Navigation Control Panel */}
      <ControlPanel
        isHeatmapMode={isHeatmapMode}
        onToggleHeatmap={() => setIsHeatmapMode(!isHeatmapMode)}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedLanguage={lang}
        onLanguageChange={setLang}
      />

      {/* Render Dynamic View based on Navigation Tab */}
      <main className="z-10 mx-auto w-full max-w-7xl flex-1 p-6">
        
        {activeTab === 'globe' && (
          <div id="globe-visor-section" className="flex flex-col lg:flex-row gap-6">
            
            {/* 3D Globe center section (2/3 width) */}
            <div className="flex-1 space-y-4">
              <InteractiveGlobe
                events={filteredEvents}
                conflicts={conflicts}
                selectedConflict={selectedConflictSlug}
                onSelectEvent={handleFocusEvent}
                isHeatmapMode={isHeatmapMode}
                cameraCoords={cameraCoords}
              />

              {/* Casualty Analytics Chart inline underneath */}
              <div className="dashboard-card p-5">
                <h3 className="mb-4 text-sm font-semibold text-[var(--foreground)]">
                  Casualty trends & weapon analysis
                </h3>
                <CasualtyAnalytics events={filteredEvents} lang={lang} />
              </div>
            </div>

            {/* Left Sidebar Info Feeds (1/3 width) */}
            <div className="w-full lg:w-[360px] space-y-6">
              
              {/* Escalation Risk Forecast Indicator */}
              <div className="dashboard-card space-y-3 p-5">
                <div className="text-xs font-medium text-[var(--muted)]">{t.prediction}</div>

                <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                  <div className="flex flex-col">
                    <span className="text-2xl font-semibold text-[var(--foreground)]">{geriIndex}%</span>
                    <span className="text-[10px] text-[var(--muted)]">Risk index</span>
                  </div>
                  <div className={`rounded-lg border px-2 py-1 text-[10px] font-medium ${geriStatus.color}`}>
                    {geriStatus.label}
                  </div>
                </div>

                <div className="flex h-2 w-full overflow-hidden rounded-full">
                  <div className="h-full w-[30%] bg-emerald-400" />
                  <div className="h-full w-[30%] bg-yellow-400" />
                  <div className="h-full w-[20%] bg-orange-400" />
                  <div className="h-full w-[20%] bg-rose-400" />
                </div>

                <p className="text-[11px] leading-relaxed text-[var(--muted)]">
                  Computed from strike density, casualties, and severity distribution in the current filter.
                </p>
              </div>

              {/* Recent Strikes feed */}
              <div className="dashboard-card flex h-[412px] flex-col justify-between p-5">
                <div className="mb-3 border-b border-[var(--border)] pb-2 text-xs font-medium text-[var(--muted)]">
                  Incident feed ({filteredEvents.length})
                </div>

                {filteredEvents.length > 0 ? (
                  <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                    {filteredEvents.map((evt) => (
                      <div
                        key={evt.id}
                        onClick={() => handleFocusEvent(evt)}
                        className="flex cursor-pointer flex-col justify-between gap-1.5 rounded-lg border border-[var(--border)] p-2.5 text-[11px] transition hover:border-neutral-300 hover:bg-neutral-50"
                      >
                        <div className="flex items-center justify-between text-[10px] text-[var(--muted)]">
                          <span>{new Date(evt.timestamp).toLocaleTimeString()}</span>
                          <span className="uppercase">{evt.weapon_class}</span>
                        </div>
                        <div className="font-medium text-[var(--foreground)]">
                          {evt.attacker} ➔ {evt.victim}
                        </div>
                        <div className="truncate text-[var(--muted)]">
                          {evt.impact_description}
                        </div>
                        <div className="flex items-center justify-between border-t border-[var(--border)] pt-1.5 text-[10px] text-[var(--muted)]">
                          <span>Casualties: <b className="text-red-600">{evt.casualties.deaths}D / {evt.casualties.wounded}W</b></span>
                          <span className="font-medium text-[var(--foreground)]">Details →</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border)] text-xs italic text-[var(--muted)]">
                    No incidents in this date range
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* Tab: Comparison View */}
        {activeTab === 'comparison' && (
          <div className="dashboard-card p-6">
            <h2 className="mb-6 text-sm font-semibold text-[var(--foreground)]">
              Strategic sector comparison
            </h2>
            <ComparisonView conflicts={conflicts} events={events} lang={lang} />
          </div>
        )}

        {/* Tab: Weapons Spec Encyclopedia */}
        {activeTab === 'weapons' && (
          <div className="dashboard-card p-6">
            <h2 className="mb-6 text-sm font-semibold text-[var(--foreground)]">
              Weapons intelligence
            </h2>
            <WeaponIntelligence weapons={weapons} events={events} onSelectEvent={handleFocusEvent} lang={lang} />
          </div>
        )}

        {/* Tab: Countries Intel Profile */}
        {activeTab === 'countries' && (
          <div className="dashboard-card p-6">
            <h2 className="mb-6 text-sm font-semibold text-[var(--foreground)]">
              Country intelligence
            </h2>
            <CountryIntelligenceComponent countries={countries} events={events} onSelectEvent={handleFocusEvent} lang={lang} />
          </div>
        )}

        {/* Tab: News Correlation Narrative timeline */}
        {activeTab === 'news' && (
          <div className="dashboard-card p-6">
            <h2 className="mb-6 text-sm font-semibold text-[var(--foreground)]">
              News correlation
            </h2>
            <NewsCorrelationComponent news={news} events={events} onSelectEvent={handleFocusEvent} lang={lang} />
          </div>
        )}

        {/* Tab: Interception Simulator */}
        {activeTab === 'simulation' && (
          <div className="dashboard-card p-6">
            <h2 className="mb-6 text-sm font-semibold text-[var(--foreground)]">
              Airspace interception simulator
            </h2>
            <AirspaceViolation lang={lang} />
          </div>
        )}

      </main>

      {/* Floating Detailed Side Profile Panel */}
      <InfoPanel
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        weapons={weapons}
        lang={lang}
      />
    </div>
  );
}
