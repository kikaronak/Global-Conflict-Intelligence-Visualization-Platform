'use client';

import React from 'react';
import { Event } from '../../lib/mock-data';
import { Language, translations } from '../../lib/translations';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import { HeartCrack, ShieldAlert, AlertTriangle, Users } from 'lucide-react';

interface CasualtyAnalyticsProps {
  events: Event[];
  lang: Language;
}

export default function CasualtyAnalytics({ events, lang }: CasualtyAnalyticsProps) {
  const t = translations[lang];

  // 1. Calculate Timeline Data
  const timelineData = [...events]
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    .map((e) => {
      const date = new Date(e.timestamp);
      return {
        dateStr: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        deaths: e.casualties.deaths,
        wounded: e.casualties.wounded,
      };
    });

  // 2. Weapon Class Distribution
  const weaponDataMap: Record<string, number> = {};
  events.forEach((e) => {
    const wClass = e.weapon_class || 'Other';
    weaponDataMap[wClass] = (weaponDataMap[wClass] || 0) + 1;
  });
  const weaponData = Object.entries(weaponDataMap).map(([name, count]) => ({
    name,
    count,
  }));

  // 3. Civilian Impact Ratio
  let civilianCount = 0;
  let militaryCount = 0;
  events.forEach((e) => {
    if (e.casualties.civilianImpact) {
      civilianCount += e.casualties.deaths + e.casualties.wounded;
    } else {
      militaryCount += e.casualties.deaths + e.casualties.wounded;
    }
  });

  const civilianRatioData = [
    { name: 'Civilian Impact', value: civilianCount || 1 },
    { name: 'Military Assets Only', value: militaryCount || 1 },
  ];

  // 4. Severity Index Stats
  const severityMap: Record<string, number> = { low: 0, medium: 0, high: 0, extreme: 0 };
  events.forEach((e) => {
    if (e.severity in severityMap) {
      severityMap[e.severity]++;
    }
  });
  const radarData = Object.entries(severityMap).map(([subject, A]) => ({
    subject: subject.toUpperCase(),
    A,
  }));

  const COLORS = ['#ef4444', '#00f0ff'];

  return (
    <div className="space-y-6">
      
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-hud">
        <div className="hud-panel p-4 rounded relative flex items-center gap-3">
          <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
          <HeartCrack className="w-8 h-8 text-rose-500 animate-pulse" />
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest">CRITICAL FATALITIES</span>
            <span className="text-xl font-bold text-slate-200 glow-text-red">
              {events.reduce((acc, cur) => acc + cur.casualties.deaths, 0)}
            </span>
          </div>
        </div>

        <div className="hud-panel p-4 rounded relative flex items-center gap-3">
          <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
          <Users className="w-8 h-8 text-cyan-400" />
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest">TACTICAL INJURIES</span>
            <span className="text-xl font-bold text-slate-200 glow-text-cyan">
              {events.reduce((acc, cur) => acc + cur.casualties.wounded, 0)}
            </span>
          </div>
        </div>

        <div className="hud-panel p-4 rounded relative flex items-center gap-3">
          <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
          <ShieldAlert className="w-8 h-8 text-amber-500" />
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest">TOTAL ENGAGEMENTS</span>
            <span className="text-xl font-bold text-slate-200 glow-text-yellow">
              {events.length}
            </span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Casualty Timeline Area Chart */}
        <div className="hud-panel p-4 rounded relative h-[300px] flex flex-col justify-between">
          <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
          <h3 className="text-xs font-hud font-bold text-cyan-400/90 tracking-wider uppercase mb-3 flex items-center gap-2">
            <span>CHRONOLOGICAL CASUALTY ANALYSIS</span>
          </h3>
          <div className="flex-1 w-full text-[10px] font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData}>
                <defs>
                  <linearGradient id="colorDeaths" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorWounded" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#00f0ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="dateStr" stroke="#334155" />
                <YAxis stroke="#334155" />
                <Tooltip contentStyle={{ backgroundColor: '#020617', borderColor: '#00f0ff33', color: '#fff' }} />
                <Area type="monotone" dataKey="deaths" stroke="#ef4444" fillOpacity={1} fill="url(#colorDeaths)" name={t.deaths} />
                <Area type="monotone" dataKey="wounded" stroke="#00f0ff" fillOpacity={1} fill="url(#colorWounded)" name={t.wounded} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weapons Frequency Bar Chart */}
        <div className="hud-panel p-4 rounded relative h-[300px] flex flex-col justify-between">
          <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
          <h3 className="text-xs font-hud font-bold text-cyan-400/90 tracking-wider uppercase mb-3">
            WEAPON CLASS USAGE FREQUENCY
          </h3>
          <div className="flex-1 w-full text-[10px] font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weaponData}>
                <XAxis dataKey="name" stroke="#334155" />
                <YAxis stroke="#334155" />
                <Tooltip contentStyle={{ backgroundColor: '#020617', borderColor: '#00f0ff33', color: '#fff' }} />
                <Bar dataKey="count" fill="#00f0ff" name="Strikes">
                  {weaponData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#00f0ff' : '#10b981'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Civilian Impact Pie Chart */}
        <div className="hud-panel p-4 rounded relative h-[300px] flex flex-col justify-between">
          <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
          <h3 className="text-xs font-hud font-bold text-cyan-400/90 tracking-wider uppercase mb-3">
            CIVILIAN COLLATERAL DAMAGE RATIO
          </h3>
          <div className="flex-1 w-full text-[10px] font-mono relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={civilianRatioData}
                  cx="50%"
                  cy="45%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {civilianRatioData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#020617', borderColor: '#00f0ff33', color: '#fff' }} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tactical Threat Severity Radar */}
        <div className="hud-panel p-4 rounded relative h-[300px] flex flex-col justify-between">
          <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
          <h3 className="text-xs font-hud font-bold text-cyan-400/90 tracking-wider uppercase mb-3">
            SECTOR THREAT SEVERITY SPREAD
          </h3>
          <div className="flex-1 w-full text-[10px] font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" radius="70%" data={radarData}>
                <PolarGrid stroke="#1e293b" />
                <PolarAngleAxis dataKey="subject" stroke="#64748b" />
                <PolarRadiusAxis stroke="#1e293b" />
                <Radar name="Severity" dataKey="A" stroke="#00f0ff" fill="#00f0ff" fillOpacity={0.15} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
