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
    <div className="w-full bg-slate-950/80 border-b border-cyan-500/10 px-6 py-3 backdrop-blur-md sticky top-[77px] z-30">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Globe View */}
          <button
            onClick={() => onChangeTab('globe')}
            className={`px-3 py-1.5 rounded text-xs font-hud tracking-wider flex items-center gap-1.5 border transition-all ${
              activeTab === 'globe'
                ? 'bg-cyan-500/10 border-cyan-400 text-cyan-400 shadow-[0_0_10px_rgba(0,240,255,0.1)]'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-slate-700'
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
                ? 'bg-cyan-500/10 border-cyan-400 text-cyan-400 shadow-[0_0_10px_rgba(0,240,255,0.1)]'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-slate-700'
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
                ? 'bg-cyan-500/10 border-cyan-400 text-cyan-400 shadow-[0_0_10px_rgba(0,240,255,0.1)]'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-slate-700'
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
                ? 'bg-cyan-500/10 border-cyan-400 text-cyan-400 shadow-[0_0_10px_rgba(0,240,255,0.1)]'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-slate-700'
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
                ? 'bg-cyan-500/10 border-cyan-400 text-cyan-400 shadow-[0_0_10px_rgba(0,240,255,0.1)]'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-slate-700'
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
                ? 'bg-cyan-500/10 border-cyan-400 text-cyan-400 shadow-[0_0_10px_rgba(0,240,255,0.1)]'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-slate-700'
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
              className="w-full bg-slate-900/60 border border-slate-800 rounded pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono transition-colors"
            />
          </div>

          {/* Heatmap Toggle (Only shown when on Globe Tab) */}
          {activeTab === 'globe' && (
            <button
              onClick={onToggleHeatmap}
              className={`px-3 py-1.5 rounded text-xs font-hud tracking-wider flex items-center gap-1.5 border transition-all ${
                isHeatmapMode
                  ? 'bg-red-500/10 border-red-500/40 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.15)]'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-red-400 hover:border-slate-700'
              }`}
            >
              <Map className="w-4 h-4" />
              <span>{isHeatmapMode ? t.normalMode : t.heatmapMode}</span>
            </button>
          )}

          {/* Language Selector Dropdown */}
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded px-2 py-1">
            <Languages className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={selectedLanguage}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              className="bg-transparent text-slate-300 font-hud text-[10px] focus:outline-none cursor-pointer uppercase font-semibold"
            >
              <option value="en" className="bg-slate-950 text-slate-200">EN</option>
              <option value="uk" className="bg-slate-950 text-slate-200">UK</option>
              <option value="ar" className="bg-slate-950 text-slate-200">AR</option>
              <option value="fr" className="bg-slate-950 text-slate-200">FR</option>
              <option value="ru" className="bg-slate-950 text-slate-200">RU</option>
            </select>
          </div>

        </div>

      </div>
    </div>
  );
}
