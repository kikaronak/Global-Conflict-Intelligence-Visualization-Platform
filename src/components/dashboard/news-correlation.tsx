'use client';

import React from 'react';
import { NewsCorrelation, Event } from '../../lib/mock-data';
import { Language, translations } from '../../lib/translations';
import { MessageSquareCode, Globe2, HeartHandshake, ShieldAlert, Scale, ArrowDown } from 'lucide-react';

interface NewsCorrelationProps {
  news: NewsCorrelation[];
  events: Event[];
  onSelectEvent: (event: Event) => void;
  lang: Language;
}

export default function NewsCorrelationComponent({
  news,
  events,
  onSelectEvent,
  lang,
}: NewsCorrelationProps) {
  const t = translations[lang];

  // Helper to map news categories to visual icons/colors
  const getCategoryStyles = (category: string) => {
    switch (category) {
      case 'sanctions':
        return {
          icon: <Scale className="w-4 h-4" />,
          color: 'text-red-400 border-red-500/20 bg-red-950/10',
          label: 'ECONOMIC SANCTIONS'
        };
      case 'humanitarian':
        return {
          icon: <HeartHandshake className="w-4 h-4" />,
          color: 'text-emerald-400 border-emerald-500/20 bg-emerald-950/10',
          label: 'HUMANITARIAN AID'
        };
      case 'military':
        return {
          icon: <ShieldAlert className="w-4 h-4" />,
          color: 'text-amber-400 border-amber-500/20 bg-amber-950/10',
          label: 'MILITARY MANEUVER'
        };
      case 'diplomatic':
      default:
        return {
          icon: <Globe2 className="w-4 h-4" />,
          color: 'text-cyan-400 border-cyan-500/20 bg-cyan-950/10',
          label: 'DIPLOMATIC RESPONSE'
        };
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans pb-10">
      
      <div className="hud-panel p-4 rounded relative flex items-center justify-between">
        <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
        <div className="flex items-center gap-3">
          <MessageSquareCode className="w-8 h-8 text-cyan-400 animate-pulse" />
          <div className="flex flex-col">
            <h3 className="text-xs font-hud font-bold text-slate-100 tracking-wider">
              NEWS CORRELATION & CHAIN OF RESPONSE
            </h3>
            <span className="text-[9px] font-mono text-slate-500 uppercase">
              CROSS-REFERENCING KINETIC ACTIONS WITH DIPLOMATIC & SANCTION FEEDBACK
            </span>
          </div>
        </div>
      </div>

      <div className="relative border-l border-slate-800 ml-4 pl-8 space-y-12">
        
        {news.map((item) => {
          const matchingEvent = events.find((e) => e.id === item.event_id);
          const categoryStyle = getCategoryStyles(item.category);

          if (!matchingEvent) return null;

          return (
            <div key={item.id} className="relative space-y-4">
              
              {/* Timeline dot */}
              <div className="absolute -left-[41px] top-0 bg-slate-950 border-2 border-slate-800 w-6 h-6 rounded-full flex items-center justify-center text-[10px] text-cyan-400 font-mono shadow-[0_0_10px_rgba(0,240,255,0.1)]">
                ★
              </div>

              {/* Step 1: Kinetic Incident Strike card */}
              <div className="bg-slate-900/40 border border-slate-800/80 rounded p-4 max-w-2xl font-mono text-[10px] space-y-2 relative">
                <div className="text-red-400/90 font-hud text-[9px] tracking-wider uppercase flex items-center justify-between">
                  <span>STEP 1: KINETIC MILITARY STRIKE REGISTERED</span>
                  <span className="text-[8px] opacity-60">
                    {new Date(matchingEvent.timestamp).toLocaleDateString()}
                  </span>
                </div>
                
                <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded border border-slate-900">
                  <div className="flex flex-col">
                    <span className="text-slate-200 font-bold text-xs">
                      {matchingEvent.attacker} ➔ {matchingEvent.victim}
                    </span>
                    <span className="text-slate-400 mt-1 text-[9px]">
                      WEAPON: <span className="text-cyan-400 font-semibold">{matchingEvent.weapon_used}</span> // TARGET: {matchingEvent.country}
                    </span>
                  </div>
                  <button
                    onClick={() => onSelectEvent(matchingEvent)}
                    className="px-2 py-1 rounded bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 text-[8px] font-hud tracking-wider transition-all"
                  >
                    ANALYZE EVENT
                  </button>
                </div>
                <p className="text-slate-500 text-[9px] leading-relaxed pt-1">
                  IMPACT: {matchingEvent.impact_description}
                </p>
              </div>

              {/* Visual Flow Arrow */}
              <div className="flex items-center pl-8 text-slate-700 animate-bounce">
                <ArrowDown className="w-5 h-5" />
                <span className="text-[8px] font-mono ml-1.5 tracking-widest text-slate-500 uppercase">
                  Triggering Chain Response
                </span>
              </div>

              {/* Step 2: Global Diplomatic / Sanction reaction card */}
              <div className={`border rounded p-4 max-w-2xl space-y-2.5 relative ml-6 ${categoryStyle.color}`}>
                {/* Accent corners */}
                <div className="absolute top-0 right-0 w-1.5 h-1.5 border-t border-r border-slate-700" />
                <div className="absolute bottom-0 left-0 w-1.5 h-1.5 border-b border-l border-slate-700" />

                <div className="flex items-center justify-between text-[9px] font-mono">
                  <div className="flex items-center gap-1.5 font-hud font-bold">
                    {categoryStyle.icon}
                    <span>{categoryStyle.label}</span>
                  </div>
                  <span className="opacity-60">{new Date(item.timestamp).toLocaleTimeString()}</span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-xs font-hud font-bold text-slate-100 uppercase tracking-wide">
                    {item.headline}
                  </h4>
                  <p className="text-[11px] text-slate-300 leading-relaxed font-sans pt-1">
                    {item.description}
                  </p>
                </div>

                <div className="border-t border-slate-800/40 pt-2 flex items-center justify-between text-[9px] font-mono text-slate-500">
                  <span>DISPATCHED AGENCY: {item.source}</span>
                  <span className="px-1 py-0.5 rounded bg-slate-950 border border-slate-900 text-cyan-400">
                    RESOLVED
                  </span>
                </div>
              </div>

            </div>
          );
        })}

      </div>
    </div>
  );
}
