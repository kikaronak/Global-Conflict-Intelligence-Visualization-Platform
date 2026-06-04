'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DbClient } from '../lib/db/client';
import { Conflict, Event, Weapon, CountryIntelligence, NewsCorrelation } from '../lib/mock-data';
import { Language, translations } from '../lib/translations';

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

import { Activity, ShieldAlert, Crosshair, Users, Sliders, Database, HeartCrack } from 'lucide-react';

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

  // Helpers: Unique dates in events list (chronologically sorted)
  const getUniqueDates = (evts: Event[]) => {
    const datesSet = new Set(evts.map((e) => e.timestamp.substring(0, 10)));
    return Array.from(datesSet).sort();
  };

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
    if (score >= 80) return { label: 'CRITICAL THREAT ESCALATION', color: 'text-red-500 bg-red-950/20 border-red-500/30' };
    if (score >= 50) return { label: 'HIGH SECURITY RISK', color: 'text-amber-500 bg-amber-950/20 border-amber-500/30' };
    if (score >= 20) return { label: 'MODERATE LEVEL', color: 'text-yellow-500 bg-yellow-950/20 border-yellow-500/30' };
    return { label: 'STABLE SECTOR', color: 'text-cyan-500 bg-cyan-950/20 border-cyan-500/30' };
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
    <div className="flex-1 flex flex-col bg-[#06090d] text-slate-100 min-h-screen relative overflow-x-hidden">
      
      {/* Cinematic CRT Scanlines */}
      <div className="scanlines" />

      {/* Futuristic Tactical Grid Background */}
      <div className="absolute inset-0 grid-overlay opacity-20 pointer-events-none" />

      {/* Main Top Header HUD */}
      <header className="px-6 py-4 bg-slate-950/90 border-b border-cyan-500/10 flex flex-col sm:flex-row items-center justify-between gap-4 z-10">
        <div className="flex items-center gap-3">
          {/* Glowing radar scan visual */}
          <div className="relative w-7 h-7 rounded-full border border-cyan-500/30 flex items-center justify-center">
            <span className="absolute h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
            <span className="relative h-1.5 w-1.5 rounded-full bg-cyan-400" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-base font-hud font-extrabold text-cyan-400 tracking-wider glow-text-cyan uppercase">
              {t.title}
            </h1>
            <span className="text-[9px] font-mono text-slate-500 tracking-widest">
              {t.subtitle}
            </span>
          </div>
        </div>

        {/* Database Terminal Access Button */}
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="px-4 py-2 rounded bg-cyan-500/10 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-400 hover:text-cyan-300 font-hud text-[10px] tracking-widest flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(0,240,255,0.05)]"
          >
            <Activity className="w-3.5 h-3.5" />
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
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 z-10">
        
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
                lang={lang}
              />

              {/* Casualty Analytics Chart inline underneath */}
              <div className="hud-panel p-5 rounded relative">
                <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
                <h3 className="text-xs font-hud font-bold text-cyan-400 tracking-wider uppercase mb-4">
                  CASUALTY TRENDS & WEAPON ANALYSIS
                </h3>
                <CasualtyAnalytics events={filteredEvents} lang={lang} />
              </div>
            </div>

            {/* Left Sidebar Info Feeds (1/3 width) */}
            <div className="w-full lg:w-[360px] space-y-6">
              
              {/* Escalation Risk Forecast Indicator */}
              <div className="hud-panel p-5 rounded relative space-y-3">
                <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
                
                <div className="text-[10px] font-hud text-slate-500 uppercase tracking-wider">
                  {t.prediction}
                </div>

                <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                  <div className="flex flex-col">
                    <span className="text-lg font-bold font-hud text-slate-100">{geriIndex}%</span>
                    <span className="text-[8px] font-mono text-slate-500">RISK INDEX SCALE</span>
                  </div>
                  <div className={`px-2 py-0.5 rounded border text-[9px] font-hud uppercase tracking-widest ${geriStatus.color}`}>
                    {geriStatus.label}
                  </div>
                </div>

                {/* Simulated ESC Risk Gauge */}
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden flex">
                  <div className="bg-emerald-500 h-full w-[30%]" />
                  <div className="bg-yellow-500 h-full w-[30%]" />
                  <div className="bg-orange-500 h-full w-[20%]" />
                  <div className="bg-rose-500 h-full w-[20%]" />
                </div>
                
                <p className="text-[9.5px] font-mono text-slate-500 leading-normal">
                  *Index computed autonomously via recent strike density vectors, casualties volume, and weapon system ratings.
                </p>
              </div>

              {/* Recent Strikes feed */}
              <div className="hud-panel p-5 rounded relative flex flex-col justify-between h-[412px]">
                <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
                
                <div className="text-[10px] font-hud text-slate-400 uppercase tracking-widest border-b border-slate-900 pb-2 mb-3">
                  REAL-TIME INCIDENT FEED ({filteredEvents.length})
                </div>

                {filteredEvents.length > 0 ? (
                  <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                    {filteredEvents.map((evt) => (
                      <div
                        key={evt.id}
                        onClick={() => handleFocusEvent(evt)}
                        className="p-2.5 bg-slate-900/40 hover:bg-slate-900 border border-slate-900 hover:border-cyan-500/20 rounded cursor-pointer transition-all flex flex-col justify-between gap-1.5 font-mono text-[9.5px]"
                      >
                        <div className="flex items-center justify-between text-[8px] text-slate-500">
                          <span>{new Date(evt.timestamp).toLocaleTimeString()}</span>
                          <span className="uppercase">{evt.weapon_class}</span>
                        </div>
                        <div className="text-slate-200 font-bold">
                          {evt.attacker} ➔ {evt.victim}
                        </div>
                        <div className="text-slate-400 leading-relaxed truncate">
                          {evt.impact_description}
                        </div>
                        <div className="flex justify-between items-center text-[8px] pt-1.5 border-t border-slate-950/60 text-slate-500">
                          <span>CAS: <b className="text-rose-400">{evt.casualties.deaths}D / {evt.casualties.wounded}W</b></span>
                          <span className="text-cyan-400 font-hud">DETAILS ➔</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-900 rounded text-slate-600 italic font-mono text-[10px]">
                    NO ACTIVE INCIDENTS DETECTED IN THIS CHRONOLOGICAL RANGE
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* Tab: Comparison View */}
        {activeTab === 'comparison' && (
          <div className="hud-panel p-6 rounded relative">
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyan-400" />
            <h2 className="text-sm font-hud font-bold text-cyan-400 tracking-wider uppercase mb-6">
              STRATEGIC SECTOR COMPARISON MODULE
            </h2>
            <ComparisonView conflicts={conflicts} events={events} lang={lang} />
          </div>
        )}

        {/* Tab: Weapons Spec Encyclopedia */}
        {activeTab === 'weapons' && (
          <div className="hud-panel p-6 rounded relative">
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyan-400" />
            <h2 className="text-sm font-hud font-bold text-cyan-400 tracking-wider uppercase mb-6">
              SYSTEM INTEL: WEAPONS SPECIFICATION ENCYCLOPEDIA
            </h2>
            <WeaponIntelligence weapons={weapons} events={events} onSelectEvent={handleFocusEvent} lang={lang} />
          </div>
        )}

        {/* Tab: Countries Intel Profile */}
        {activeTab === 'countries' && (
          <div className="hud-panel p-6 rounded relative">
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyan-400" />
            <h2 className="text-sm font-hud font-bold text-cyan-400 tracking-wider uppercase mb-6">
              GEOPOLITICAL COUNTRY COALITION INDEX
            </h2>
            <CountryIntelligenceComponent countries={countries} events={events} onSelectEvent={handleFocusEvent} lang={lang} />
          </div>
        )}

        {/* Tab: News Correlation Narrative timeline */}
        {activeTab === 'news' && (
          <div className="hud-panel p-6 rounded relative">
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyan-400" />
            <h2 className="text-sm font-hud font-bold text-cyan-400 tracking-wider uppercase mb-6">
              TACTICAL INCIDENT & NEWS CORRELATION TRACKER
            </h2>
            <NewsCorrelationComponent news={news} events={events} onSelectEvent={handleFocusEvent} lang={lang} />
          </div>
        )}

        {/* Tab: Interception Simulator */}
        {activeTab === 'simulation' && (
          <div className="hud-panel p-6 rounded relative">
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyan-400" />
            <h2 className="text-sm font-hud font-bold text-cyan-400 tracking-wider uppercase mb-6">
              TACTICAL AIRSPACE RADAR INTERCEPTION SIMULATOR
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
