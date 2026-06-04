'use client';

import React, { useState } from 'react';
import { CountryIntelligence, Event } from '../../lib/mock-data';
import { Language, translations } from '../../lib/translations';
import { Shield, ShieldAlert, Award, Compass, Users, HelpCircle } from 'lucide-react';

interface CountryIntelligenceProps {
  countries: CountryIntelligence[];
  events: Event[];
  onSelectEvent: (event: Event) => void;
  lang: Language;
}

export default function CountryIntelligenceComponent({
  countries,
  events,
  onSelectEvent,
  lang,
}: CountryIntelligenceProps) {
  const t = translations[lang];
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>(countries[0]?.code || '');

  const selectedCountry = countries.find((c) => c.code === selectedCountryCode);

  // Find related events
  const countryEvents = events.filter(
    (e) =>
      e.attacker.toLowerCase().includes(selectedCountry?.name.toLowerCase() || 'xyz') ||
      e.victim.toLowerCase().includes(selectedCountry?.name.toLowerCase() || 'xyz') ||
      e.country.toLowerCase().includes(selectedCountry?.name.toLowerCase() || 'xyz')
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
      
      {/* Sidebar - Country Selector */}
      <div className="bg-slate-950/80 border border-slate-800 rounded p-4 flex flex-col gap-2 h-[500px] overflow-y-auto">
        <div className="text-xs font-hud text-cyan-400 mb-2 uppercase tracking-widest border-b border-slate-850 pb-2">
          SELECT GEOPOLITICAL ENTITY
        </div>
        {countries.map((c) => (
          <button
            key={c.code}
            onClick={() => setSelectedCountryCode(c.code)}
            className={`w-full text-left p-3 rounded border font-hud text-xs tracking-wider flex items-center justify-between transition-all ${
              selectedCountryCode === c.code
                ? 'bg-cyan-500/10 border-cyan-400 text-cyan-400 shadow-[0_0_10px_rgba(0,240,255,0.08)]'
                : 'bg-slate-900 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            <span>{c.name}</span>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 uppercase font-mono text-slate-500">
              {c.code}
            </span>
          </button>
        ))}
      </div>

      {/* Main Panel - Country Geopolitical Profile */}
      {selectedCountry ? (
        <div className="md:col-span-2 space-y-6">
          
          {/* Main profile card */}
          <div className="hud-panel p-6 rounded relative space-y-4">
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyan-400" />
            <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-cyan-400" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
              <div className="flex items-center gap-3">
                <Shield className="w-8 h-8 text-cyan-400" />
                <div className="flex flex-col">
                  <h3 className="text-lg font-hud font-bold text-slate-100 glow-text-cyan uppercase">
                    {selectedCountry.name}
                  </h3>
                  <span className="text-[10px] font-mono text-slate-500">
                    GEOPOLITICAL CODE: {selectedCountry.code}
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded border border-cyan-500/30 text-xs font-hud text-cyan-400 uppercase tracking-widest bg-cyan-950/20">
                ACTIVE COALITIONS: {selectedCountry.alliances.join(', ')}
              </span>
            </div>

            {/* Strategic Indicators */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-2 font-mono">
              <div className="bg-slate-900/40 border border-slate-800 rounded p-3 text-center">
                <span className="text-[9px] text-slate-500 uppercase">AIR DEFENSE SHIELD</span>
                <div className="text-sm font-bold text-slate-200 mt-1 uppercase">
                  {selectedCountry.capabilities.airDefenseStrength} STRENGTH
                </div>
                <div className="w-full bg-slate-950 h-1.5 rounded-full mt-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      selectedCountry.capabilities.airDefenseStrength === 'High'
                        ? 'bg-emerald-500 w-full'
                        : selectedCountry.capabilities.airDefenseStrength === 'Medium'
                        ? 'bg-amber-500 w-2/3'
                        : 'bg-rose-500 w-1/3'
                    }`}
                  />
                </div>
              </div>

              <div className="bg-slate-900/40 border border-slate-800 rounded p-3 text-center">
                <span className="text-[9px] text-slate-500 uppercase">ACTIVE PERSONNEL</span>
                <div className="text-sm font-bold text-slate-200 mt-1">
                  {selectedCountry.capabilities.activePersonnel}
                </div>
                <div className="text-[8px] text-slate-500 mt-2">DEPLOYABLE STRENGTH</div>
              </div>

              <div className="bg-slate-900/40 border border-slate-800 rounded p-3 text-center">
                <span className="text-[9px] text-slate-500 uppercase">PRIMARY ARMS SUPPLIER</span>
                <div className="text-sm font-bold text-cyan-400 mt-1 truncate">
                  {selectedCountry.capabilities.primarySupplier}
                </div>
                <div className="text-[8px] text-slate-500 mt-2">SUPPLY LINE SOURCE</div>
              </div>
            </div>

            {/* Geopolitical intelligence memo */}
            <div className="space-y-1.5 font-mono text-xs">
              <div className="text-slate-500 font-hud text-[9px] uppercase tracking-wider">
                STRATEGIC SECURITY NOTES
              </div>
              <p className="bg-slate-900/20 border border-slate-800/60 rounded p-3 text-slate-300 leading-relaxed font-sans text-xs">
                {selectedCountry.geopoliticalNote}
              </p>
            </div>

          </div>

          {/* Related Strikes Map/List */}
          <div className="hud-panel p-4 rounded relative space-y-3">
            <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
            <h4 className="text-xs font-hud font-bold text-cyan-400 tracking-wider uppercase">
              ASSOCIATED GEOGRAPHIC ENGAGEMENTS ({countryEvents.length})
            </h4>

            {countryEvents.length > 0 ? (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {countryEvents.map((e) => (
                  <div
                    key={e.id}
                    onClick={() => onSelectEvent(e)}
                    className="p-2.5 bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/20 rounded flex items-center justify-between cursor-pointer font-mono text-[10px] transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <ShieldAlert className="w-3.5 h-3.5 text-cyan-500/70" />
                      <div className="flex flex-col">
                        <span className="text-slate-200 font-semibold">{e.attacker} ➔ {e.victim}</span>
                        <span className="text-slate-500 text-[8px]">{e.country} // {e.weapon_used}</span>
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
                NO RECENT DIRECT STRIKES DETECTED ON/FROM THIS NATION
              </div>
            )}
          </div>

        </div>
      ) : null}

    </div>
  );
}
