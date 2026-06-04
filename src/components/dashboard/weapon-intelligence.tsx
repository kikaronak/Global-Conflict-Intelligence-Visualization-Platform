'use client';

import React, { useState } from 'react';
import { Weapon, Event } from '../../lib/mock-data';
import { Language, translations } from '../../lib/translations';
import { Crosshair, ShieldAlert, Award, Compass, DollarSign } from 'lucide-react';

interface WeaponIntelligenceProps {
  weapons: Weapon[];
  events: Event[];
  onSelectEvent: (event: Event) => void;
  lang: Language;
}

export default function WeaponIntelligence({
  weapons,
  events,
  onSelectEvent,
  lang,
}: WeaponIntelligenceProps) {
  const t = translations[lang];
  const [selectedWeaponId, setSelectedWeaponId] = useState<string>(weapons[0]?.id || '');

  const selectedWeapon = weapons.find((w) => w.id === selectedWeaponId);

  // Find events where this weapon was used
  const relatedEvents = events.filter(
    (e) =>
      e.weapon_used.toLowerCase().includes(selectedWeapon?.name.toLowerCase() || 'xyz') ||
      selectedWeapon?.name.toLowerCase().includes(e.weapon_used.toLowerCase() || 'xyz')
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
      
      {/* Sidebar - Weapon Systems List */}
      <div className="bg-slate-950/80 border border-slate-800 rounded p-4 flex flex-col gap-2 h-[500px] overflow-y-auto">
        <div className="text-xs font-hud text-cyan-400 mb-2 uppercase tracking-widest border-b border-slate-850 pb-2">
          SELECT SYSTEM FOR ANALYSIS
        </div>
        {weapons.map((w) => (
          <button
            key={w.id}
            onClick={() => setSelectedWeaponId(w.id)}
            className={`w-full text-left p-3 rounded border font-hud text-xs tracking-wider flex items-center justify-between transition-all ${
              selectedWeaponId === w.id
                ? 'bg-cyan-500/10 border-cyan-400 text-cyan-400 shadow-[0_0_10px_rgba(0,240,255,0.08)]'
                : 'bg-slate-900 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-base">{w.icon_url}</span>
              <span>{w.name}</span>
            </div>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 uppercase font-mono text-slate-500">
              {w.class}
            </span>
          </button>
        ))}
      </div>

      {/* Main Panel - System Details */}
      {selectedWeapon ? (
        <div className="md:col-span-2 space-y-6">
          
          {/* Main Card */}
          <div className="hud-panel p-6 rounded relative space-y-4">
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyan-400" />
            <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-cyan-400" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedWeapon.icon_url}</span>
                <div className="flex flex-col">
                  <h3 className="text-lg font-hud font-bold text-slate-100 glow-text-cyan uppercase">
                    {selectedWeapon.name}
                  </h3>
                  <span className="text-[10px] font-mono text-slate-500">
                    MANUFACTURER: {selectedWeapon.manufacturer}
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded border border-cyan-500/30 text-xs font-hud text-cyan-400 uppercase tracking-widest bg-cyan-950/20">
                {selectedWeapon.class}
              </span>
            </div>

            {/* Performance Gauges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-2 font-mono">
              <div className="bg-slate-900/40 border border-slate-800 rounded p-3 text-center">
                <span className="text-[9px] text-slate-500 uppercase">OPERATIONAL RANGE</span>
                <div className="text-lg font-bold text-slate-200 mt-1">
                  {selectedWeapon.range_km} <span className="text-xs font-normal">KM</span>
                </div>
                <div className="w-full bg-slate-950 h-1 rounded-full mt-2 overflow-hidden">
                  <div
                    className="bg-cyan-400 h-full rounded-full"
                    style={{ width: `${Math.min((selectedWeapon.range_km / 2500) * 100, 100)}%` }}
                  />
                </div>
              </div>

              <div className="bg-slate-900/40 border border-slate-800 rounded p-3 text-center">
                <span className="text-[9px] text-slate-500 uppercase">VELOCITY RATIO</span>
                <div className="text-lg font-bold text-slate-200 mt-1">
                  MACH {selectedWeapon.speed_mach}
                </div>
                <div className="w-full bg-slate-950 h-1 rounded-full mt-2 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full"
                    style={{ width: `${Math.min((selectedWeapon.speed_mach / 6) * 100, 100)}%` }}
                  />
                </div>
              </div>

              <div className="bg-slate-900/40 border border-slate-800 rounded p-3 text-center">
                <span className="text-[9px] text-slate-500 uppercase">PAYLOAD CAPACITY</span>
                <div className="text-lg font-bold text-slate-200 mt-1">
                  {selectedWeapon.payload_kg} <span className="text-xs font-normal">KG</span>
                </div>
                <div className="w-full bg-slate-950 h-1 rounded-full mt-2 overflow-hidden">
                  <div
                    className="bg-rose-500 h-full rounded-full"
                    style={{ width: `${Math.min((selectedWeapon.payload_kg / 1000) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Detailed Spec List */}
            <div className="space-y-3 font-mono text-xs">
              <div className="bg-slate-900/30 border border-slate-800/80 rounded p-3 space-y-2">
                <div className="text-slate-500 font-hud text-[9px] uppercase tracking-wider">
                  TECHNICAL SPECIFICATIONS
                </div>
                <div className="grid grid-cols-2 gap-y-1.5 gap-x-4">
                  <div className="flex justify-between border-b border-slate-900 pb-1">
                    <span className="text-slate-500">GUIDANCE SYSTEM</span>
                    <span className="text-slate-300 text-right max-w-[160px] truncate">{selectedWeapon.specs.guidance}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-1">
                    <span className="text-slate-500">PROPULSION TYPE</span>
                    <span className="text-slate-300 text-right max-w-[160px] truncate">{selectedWeapon.specs.propulsion}</span>
                  </div>
                  {selectedWeapon.specs.unitCost && (
                    <div className="flex justify-between border-b border-slate-900 pb-1">
                      <span className="text-slate-500">EST. UNIT COST</span>
                      <span className="text-cyan-400 font-bold">{selectedWeapon.specs.unitCost}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Historical Usage Text */}
              <div className="space-y-1">
                <div className="text-slate-500 font-hud text-[9px] uppercase tracking-wider">
                  HISTORICAL COMBAT USAGE
                </div>
                <p className="bg-slate-900/20 border border-slate-800/60 rounded p-3 text-slate-300 leading-relaxed font-sans text-xs">
                  {selectedWeapon.historical_usage}
                </p>
              </div>
            </div>

          </div>

          {/* Related Strikes Map/List */}
          <div className="hud-panel p-4 rounded relative space-y-3">
            <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
            <h4 className="text-xs font-hud font-bold text-cyan-400 tracking-wider uppercase">
              ASSOCIATED STRIKE LOGS ({relatedEvents.length})
            </h4>

            {relatedEvents.length > 0 ? (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {relatedEvents.map((e) => (
                  <div
                    key={e.id}
                    onClick={() => onSelectEvent(e)}
                    className="p-2.5 bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/20 rounded flex items-center justify-between cursor-pointer font-mono text-[10px] transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <Crosshair className="w-3.5 h-3.5 text-cyan-500/70" />
                      <div className="flex flex-col">
                        <span className="text-slate-200 font-semibold">{e.attacker} ➔ {e.victim}</span>
                        <span className="text-slate-500 text-[8px]">{e.country} ({e.lat.toFixed(2)}, {e.long.toFixed(2)})</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-rose-400 font-bold">
                        {e.casualties.deaths} D / {e.casualties.wounded} W
                      </span>
                      <span className="text-[8px] font-hud bg-slate-950 px-1 rounded border border-slate-800 text-slate-500">
                        ANALYZE
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 border border-dashed border-slate-800 rounded font-mono text-[10px] text-slate-500">
                NO ACTIVE RECORDED STRIKES ASSOCIATED WITH THIS WEAPON
              </div>
            )}
          </div>

        </div>
      ) : null}

    </div>
  );
}
