'use client';

import React from 'react';
import { Search, Map, Flame, BarChart3, Database, Globe2, ShieldAlert, Languages } from 'lucide-react';
import { Language, translations } from '../../lib/translations';

interface ControlPanelProps {
  isHeatmapMode: boolean;
  onToggleHeatmap: () => void;
  activeTab: 'globe' | 'comparison' | 'weapons' | 'countries' | 'news' | 'simulation';
  onChangeTab: (tab: 'globe' | 'comparison' | 'weapons' | 'countries' | 'news' | 'simulation') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedLanguage: Language;
  onLanguageChange: (lang: Language) => void;
}

export default function ControlPanel({
  isHeatmapMode,
  onToggleHeatmap,
  activeTab,
  onChangeTab,
  searchQuery,
  onSearchChange,
  selectedLanguage,
  onLanguageChange,
}: ControlPanelProps) {
  const t = translations[selectedLanguage];

  return (
    <div className="sticky top-[73px] z-30 w-full border-b border-[var(--border)] bg-[var(--card)]/95 px-6 py-3 backdrop-blur">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Globe View */}
          <button
            onClick={() => onChangeTab('globe')}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              activeTab === 'globe'
                ? 'border-[var(--foreground)] bg-[var(--accent-muted)] text-[var(--foreground)]'
                : 'border-[var(--border)] text-[var(--muted)] hover:bg-[var(--accent-muted)]'
            }`}
          >
            <Globe2 className="w-4.5 h-4.5" />
            <span>3D MONITOR</span>
          </button>

          {/* Comparison Mode */}
          <button
            onClick={() => onChangeTab('comparison')}
            className={`px-3 py-1.5 rounded text-xs font-hud tracking-wider flex items-center gap-1.5 border transition-all ${
              activeTab === 'comparison'
                ? 'border-[var(--foreground)] bg-[var(--accent-muted)] text-[var(--foreground)]'
                : 'border-[var(--border)] text-[var(--muted)] hover:bg-[var(--accent-muted)]'
            }`}
          >
            <BarChart3 className="w-4.5 h-4.5" />
            <span>{t.comparisonMode}</span>
          </button>

          {/* Weapons Intelligence */}
          <button
            onClick={() => onChangeTab('weapons')}
            className={`px-3 py-1.5 rounded text-xs font-hud tracking-wider flex items-center gap-1.5 border transition-all ${
              activeTab === 'weapons'
                ? 'border-[var(--foreground)] bg-[var(--accent-muted)] text-[var(--foreground)]'
                : 'border-[var(--border)] text-[var(--muted)] hover:bg-[var(--accent-muted)]'
            }`}
          >
            <Database className="w-4.5 h-4.5" />
            <span>{t.weaponsIntel}</span>
          </button>

          {/* Country Intelligence */}
          <button
            onClick={() => onChangeTab('countries')}
            className={`px-3 py-1.5 rounded text-xs font-hud tracking-wider flex items-center gap-1.5 border transition-all ${
              activeTab === 'countries'
                ? 'border-[var(--foreground)] bg-[var(--accent-muted)] text-[var(--foreground)]'
                : 'border-[var(--border)] text-[var(--muted)] hover:bg-[var(--accent-muted)]'
            }`}
          >
            <ShieldAlert className="w-4.5 h-4.5" />
            <span>{t.countriesIntel}</span>
          </button>

          {/* Event News Correlation */}
          <button
            onClick={() => onChangeTab('news')}
            className={`px-3 py-1.5 rounded text-xs font-hud tracking-wider flex items-center gap-1.5 border transition-all ${
              activeTab === 'news'
                ? 'border-[var(--foreground)] bg-[var(--accent-muted)] text-[var(--foreground)]'
                : 'border-[var(--border)] text-[var(--muted)] hover:bg-[var(--accent-muted)]'
            }`}
          >
            <Flame className="w-4.5 h-4.5" />
            <span>{t.newsCorrelation}</span>
          </button>

          {/* Interception Simulation */}
          <button
            onClick={() => onChangeTab('simulation')}
            className={`px-3 py-1.5 rounded text-xs font-hud tracking-wider flex items-center gap-1.5 border transition-all ${
              activeTab === 'simulation'
                ? 'border-[var(--foreground)] bg-[var(--accent-muted)] text-[var(--foreground)]'
                : 'border-[var(--border)] text-[var(--muted)] hover:bg-[var(--accent-muted)]'
            }`}
          >
            <ShieldAlert className="w-4.5 h-4.5 text-rose-400" />
            <span>{t.simulationMode}</span>
          </button>
        </div>

        {/* Search, Heatmap Toggle, Language Picker */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Search System */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] py-1.5 pl-9 pr-3 text-xs text-[var(--foreground)] placeholder-[var(--muted)] transition focus:border-[var(--foreground)] focus:outline-none"
            />
          </div>

          {/* Heatmap Toggle (Only shown when on Globe Tab) */}
          {activeTab === 'globe' && (
            <button
              onClick={onToggleHeatmap}
              className={`px-3 py-1.5 rounded text-xs font-hud tracking-wider flex items-center gap-1.5 border transition-all ${
                isHeatmapMode
                  ? 'bg-red-500/10 border-red-500/40 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.15)]'
                  : 'border-[var(--border)] text-[var(--muted)] hover:bg-red-50 hover:text-red-600'
              }`}
            >
              <Map className="w-4 h-4" />
              <span>{isHeatmapMode ? t.normalMode : t.heatmapMode}</span>
            </button>
          )}

          {/* Language Selector Dropdown */}
          <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-2 py-1">
            <Languages className="h-3.5 w-3.5 text-[var(--muted)]" />
            <select
              value={selectedLanguage}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              className="cursor-pointer bg-transparent text-[10px] font-medium uppercase focus:outline-none"
            >
              <option value="en">EN</option>
              <option value="uk">UK</option>
              <option value="ar">AR</option>
              <option value="fr">FR</option>
              <option value="ru">RU</option>
            </select>
          </div>

        </div>

      </div>
    </div>
  );
}
