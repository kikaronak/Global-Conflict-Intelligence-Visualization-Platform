'use client';

import React, { useState } from 'react';
import { Conflict, Event } from '../../lib/mock-data';
import { Language, translations } from '../../lib/translations';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { BarChart3, ShieldAlert, Crosshair, Users, Activity } from 'lucide-react';

interface ComparisonViewProps {
  conflicts: Conflict[];
  events: Event[];
  lang: Language;
}

export default function ComparisonView({ conflicts, events, lang }: ComparisonViewProps) {
  const t = translations[lang];
  const [conflictAId, setConflictAId] = useState<string>(conflicts[0]?.id || '');
  const [conflictBId, setConflictBId] = useState<string>(conflicts[1]?.id || '');

  const conflictA = conflicts.find((c) => c.id === conflictAId);
  const conflictB = conflicts.find((c) => c.id === conflictBId);

  const getConflictStats = (conflictId: string) => {
    const cEvents = events.filter((e) => e.conflict_id === conflictId);
    const strikes = cEvents.length;
    let deaths = 0;
    let wounded = 0;
    const weaponCounts: Record<string, number> = {};

    cEvents.forEach((e) => {
      deaths += e.casualties.deaths;
      wounded += e.casualties.wounded;
      const wClass = e.weapon_class || 'Other';
      weaponCounts[wClass] = (weaponCounts[wClass] || 0) + 1;
    });

    return {
      strikes,
      deaths,
      wounded,
      casualties: deaths + wounded,
      weaponCounts,
    };
  };

  const statsA = getConflictStats(conflictAId);
  const statsB = getConflictStats(conflictBId);

  // Chart data 1: General comparison
  const generalComparisonData = [
    {
      name: 'Total Strikes',
      [conflictA?.name || 'Conflict A']: statsA.strikes,
      [conflictB?.name || 'Conflict B']: statsB.strikes,
    },
    {
      name: 'Total Casualties',
      [conflictA?.name || 'Conflict A']: statsA.casualties,
      [conflictB?.name || 'Conflict B']: statsB.casualties,
    },
    {
      name: 'Fatalities',
      [conflictA?.name || 'Conflict A']: statsA.deaths,
      [conflictB?.name || 'Conflict B']: statsB.deaths,
    },
  ];

  // Chart data 2: Weapon classes
  const allWeaponClasses = Array.from(
    new Set([...Object.keys(statsA.weaponCounts), ...Object.keys(statsB.weaponCounts)])
  );
  
  const weaponComparisonData = allWeaponClasses.map((wClass) => ({
    subject: wClass.toUpperCase(),
    [conflictA?.name || 'Conflict A']: statsA.weaponCounts[wClass] || 0,
    [conflictB?.name || 'Conflict B']: statsB.weaponCounts[wClass] || 0,
  }));

  return (
    <div className="space-y-6 font-sans pb-10">
      
      {/* Selector Headers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        {/* Selector A */}
        <div className="bg-slate-900/40 border border-slate-800 rounded p-4">
          <label className="block text-[10px] font-hud font-semibold text-slate-400 uppercase mb-2">
            SELECT SECTOR ALPHA
          </label>
          <select
            value={conflictAId}
            onChange={(e) => setConflictAId(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs font-hud text-slate-200 focus:outline-none focus:border-indigo-400 cursor-pointer"
          >
            {conflicts.map((c) => (
              <option key={c.id} value={c.id} disabled={c.id === conflictBId} className="bg-slate-950">
                {c.name.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Selector B */}
        <div className="bg-slate-900/40 border border-slate-800 rounded p-4">
          <label className="block text-[10px] font-hud font-semibold text-slate-400 uppercase mb-2">
            SELECT SECTOR BETA
          </label>
          <select
            value={conflictBId}
            onChange={(e) => setConflictBId(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs font-hud text-slate-200 focus:outline-none focus:border-indigo-400 cursor-pointer"
          >
            {conflicts.map((c) => (
              <option key={c.id} value={c.id} disabled={c.id === conflictAId} className="bg-slate-950">
                {c.name.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

      </div>

      {/* Numerical Metrics Grid */}
      {conflictA && conflictB && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs">
          
          <div className="bg-slate-900/20 border border-slate-800 rounded p-3 text-center">
            <span className="text-[9px] text-slate-500 uppercase">STRIKES</span>
            <div className="text-sm font-hud font-bold text-slate-355 mt-1 flex justify-center gap-4">
              <span className="text-indigo-400">{statsA.strikes}</span>
              <span className="text-slate-600">vs</span>
              <span className="text-rose-400">{statsB.strikes}</span>
            </div>
          </div>

          <div className="bg-slate-900/20 border border-slate-800 rounded p-3 text-center">
            <span className="text-[9px] text-slate-500 uppercase">CASUALTIES</span>
            <div className="text-sm font-hud font-bold text-slate-355 mt-1 flex justify-center gap-4">
              <span className="text-indigo-400">{statsA.casualties}</span>
              <span className="text-slate-600">vs</span>
              <span className="text-rose-400">{statsB.casualties}</span>
            </div>
          </div>

          <div className="bg-slate-900/20 border border-slate-800 rounded p-3 text-center">
            <span className="text-[9px] text-slate-500 uppercase">FATALITIES</span>
            <div className="text-sm font-hud font-bold text-slate-355 mt-1 flex justify-center gap-4">
              <span className="text-indigo-400">{statsA.deaths}</span>
              <span className="text-slate-600">vs</span>
              <span className="text-rose-400">{statsB.deaths}</span>
            </div>
          </div>

          <div className="bg-slate-900/20 border border-slate-800 rounded p-3 text-center">
            <span className="text-[9px] text-slate-500 uppercase">INTENSITY LEVELS</span>
            <div className="text-sm font-hud font-bold text-slate-355 mt-1 flex justify-center gap-4">
              <span className="text-indigo-400">{conflictA.intensity_score}%</span>
              <span className="text-slate-600">vs</span>
              <span className="text-rose-400">{conflictB.intensity_score}%</span>
            </div>
          </div>

        </div>
      )}

      {/* Comparative Charts */}
      {conflictA && conflictB && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Side by side Bar Chart */}
          <div className="hud-panel p-4 rounded h-[320px] flex flex-col justify-between">
            <h3 className="text-xs font-hud font-bold text-indigo-400 tracking-wider uppercase mb-3 flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              <span>ALPHA VS BETA COMBAT COMPARATIVE WEIGHT</span>
            </h3>
            <div className="flex-1 w-full text-[10px] font-mono">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={generalComparisonData}>
                  <XAxis dataKey="name" stroke="#334155" />
                  <YAxis stroke="#334155" />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#6366f133', color: '#fff' }} />
                  <Legend />
                  <Bar dataKey={conflictA.name} fill="#6366f1" />
                  <Bar dataKey={conflictB.name} fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Overlapping Radar Chart */}
          <div className="hud-panel p-4 rounded h-[320px] flex flex-col justify-between">
            <h3 className="text-xs font-hud font-bold text-indigo-400 tracking-wider uppercase mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4" />
              <span>WEAPONS CLASS CORRELATION RADAR</span>
            </h3>
            <div className="flex-1 w-full text-[10px] font-mono">
              {weaponComparisonData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={weaponComparisonData}>
                    <PolarGrid stroke="#1e293b" />
                    <PolarAngleAxis dataKey="subject" stroke="#64748b" />
                    <PolarRadiusAxis stroke="#1e293b" />
                    <Radar name={conflictA.name} dataKey={conflictA.name} stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} />
                    <Radar name={conflictB.name} dataKey={conflictB.name} stroke="#ef4444" fill="#ef4444" fillOpacity={0.15} />
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500 italic text-[10px]">
                  NO SUFFICIENT WEAPON INCIDENTS STAGE DATA AVAILABLE TO COMPILE RADAR
                </div>
              )}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
