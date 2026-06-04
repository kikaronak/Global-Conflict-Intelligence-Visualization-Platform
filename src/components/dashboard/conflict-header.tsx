'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Conflict, Event } from '../../lib/mock-data';
import { Flame, AlertCircle, Crosshair, Users, Calendar } from 'lucide-react';
import { Language, translations } from '../../lib/translations';

interface ConflictHeaderProps {
  conflicts: Conflict[];
  events: Event[];
  selectedConflict: string | null;
  onSelectConflict: (slug: string, lat: number, lng: number, zoom: number) => void;
  lang: Language;
}

export default function ConflictHeader({
  conflicts,
  events,
  selectedConflict,
  onSelectConflict,
  lang,
}: ConflictHeaderProps) {
  const t = translations[lang];

  // Calculate dynamic stats for a conflict
  const getConflictStats = (conflictId: string) => {
    const conflictEvents = events.filter((e) => e.conflict_id === conflictId);
    const totalStrikes = conflictEvents.length;

    let totalDeaths = 0;
    let totalWounded = 0;
    const weaponCounts: Record<string, number> = {};
    let latestDate: Date | null = null;

    conflictEvents.forEach((e) => {
      totalDeaths += e.casualties.deaths;
      totalWounded += e.casualties.wounded;

      const wClass = e.weapon_class || 'Unknown';
      weaponCounts[wClass] = (weaponCounts[wClass] || 0) + 1;

      const evtDate = new Date(e.timestamp);
      if (!latestDate || evtDate > latestDate) {
        latestDate = evtDate;
      }
    });

    // Dominant weapon
    let dominantWeapon = 'N/A';
    let maxCount = 0;
    Object.entries(weaponCounts).forEach(([wClass, count]) => {
      if (count > maxCount) {
        maxCount = count;
        dominantWeapon = wClass;
      }
    });

    return {
      totalStrikes,
      totalCasualties: totalDeaths + totalWounded,
      dominantWeapon,
      latestEventDate: latestDate
        ? latestDate.toLocaleDateString(lang === 'en' ? 'en-US' : 'uk-UA', {
            month: 'short',
            day: 'numeric',
          })
        : 'N/A',
    };
  };

  return (
    <div className="w-full px-6 py-4 bg-slate-950/40 border-b border-cyan-500/10 backdrop-blur-md">
      <div className="text-xs font-hud text-cyan-400 mb-2 tracking-widest flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
        {t.activeConflicts}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {conflicts.map((conflict) => {
          const stats = getConflictStats(conflict.id);
          const isSelected = selectedConflict === conflict.slug;

          // HSL tailormade colors for heat intensity indicator
          const heatColors = {
            critical: 'text-red-500 border-red-500/30 bg-red-950/10 shadow-red-500/5',
            rising: 'text-amber-500 border-amber-500/30 bg-amber-950/10 shadow-amber-500/5',
            stable: 'text-emerald-500 border-emerald-500/30 bg-emerald-950/10 shadow-emerald-500/5',
            declining: 'text-cyan-500 border-cyan-500/30 bg-cyan-950/10 shadow-cyan-500/5',
          };

          const heatStyles = heatColors[conflict.heat_indicator] || heatColors.stable;

          return (
            <motion.div
              key={conflict.id}
              whileHover={{ scale: 1.02, y: -2 }}
              onClick={() =>
                onSelectConflict(
                  conflict.slug,
                  conflict.default_lat,
                  conflict.default_long,
                  conflict.default_zoom
                )
              }
              className={`relative cursor-pointer rounded-lg border p-3 flex flex-col justify-between transition-all select-none overflow-hidden ${
                isSelected
                  ? 'border-cyan-400 bg-cyan-950/20 shadow-[0_0_15px_rgba(0,240,255,0.15)]'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
              }`}
            >
              {/* Radar scanner visual helper on selected card */}
              {isSelected && (
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse" />
              )}

              {/* Card Corners */}
              <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-slate-700" />
              <div className="absolute top-0 right-0 w-1.5 h-1.5 border-t border-r border-slate-700" />
              <div className="absolute bottom-0 left-0 w-1.5 h-1.5 border-b border-l border-slate-700" />
              <div className="absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r border-slate-700" />

              <div>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="font-hud font-semibold text-sm truncate text-slate-100 glow-text-cyan">
                    {conflict.name}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="relative flex h-2 w-2">
                      <span
                        className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                          conflict.active ? 'bg-emerald-400' : 'bg-slate-500'
                        }`}
                      />
                      <span
                        className={`relative inline-flex rounded-full h-2 w-2 ${
                          conflict.active ? 'bg-emerald-500' : 'bg-slate-600'
                        }`}
                      />
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] text-slate-400 font-mono mt-2">
                  <div className="flex items-center gap-1">
                    <Crosshair className="w-3 h-3 text-cyan-500/70" />
                    <span>Strikes: <b className="text-slate-200">{stats.totalStrikes}</b></span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-3 h-3 text-cyan-500/70" />
                    <span>Casualties: <b className="text-slate-200">{stats.totalCasualties}</b></span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Flame className="w-3 h-3 text-cyan-500/70" />
                    <span className="truncate">Weapon: <b className="text-slate-200">{stats.dominantWeapon}</b></span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-cyan-500/70" />
                    <span>Latest: <b className="text-slate-200">{stats.latestEventDate}</b></span>
                  </div>
                </div>
              </div>

              {/* Intensity gauge at bottom */}
              <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[9px] font-hud">
                <div className="flex items-center gap-1">
                  <span className="text-slate-400">{t.intensity}:</span>
                  <span className="text-cyan-400 font-semibold">{conflict.intensity_score}%</span>
                </div>
                <div className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded border text-[8px] uppercase tracking-wider ${heatStyles}`}>
                  <AlertCircle className="w-2.5 h-2.5" />
                  <span>{conflict.heat_indicator}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
