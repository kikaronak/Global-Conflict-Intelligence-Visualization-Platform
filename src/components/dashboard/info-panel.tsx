'use client';

import React from 'react';
import { Event, Weapon } from '../../lib/mock-data';
import { Language, translations } from '../../lib/translations';
import { X, Calendar, MapPin, ShieldCheck, Flame, Users, ChevronRight, Link2, AlertTriangle } from 'lucide-react';
import Image from 'next/image';

interface InfoPanelProps {
  event: Event | null;
  onClose: () => void;
  weapons: Weapon[];
  lang: Language;
}

export default function InfoPanel({ event, onClose, weapons, lang }: InfoPanelProps) {
  const t = translations[lang];

  if (!event) return null;

  const weaponSpec = weapons.find(
    (w) => w.name.toLowerCase() === event.weapon_used.toLowerCase()
  );

  // Map confidence scores to visual HUD badges
  const confidenceLabels = {
    low: { text: t.low, color: 'text-red-400 border-red-500/20 bg-red-950/20' },
    medium: { text: t.medium, color: 'text-amber-400 border-amber-500/20 bg-amber-950/20' },
    verified: { text: t.verified, color: 'text-cyan-400 border-cyan-500/20 bg-cyan-950/20' },
    osint: { text: 'OSINT ANALYST VERIFIED', color: 'text-emerald-400 border-emerald-500/20 bg-emerald-950/20' },
    government: { text: t.government, color: 'text-purple-400 border-purple-500/20 bg-purple-950/20' },
  };

  const confidence = confidenceLabels[event.confidence_score] || confidenceLabels.medium;

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[480px] bg-slate-950/95 border-l border-cyan-500/20 shadow-[-10px_0_30px_rgba(0,0,0,0.8)] backdrop-blur-md z-50 flex flex-col font-sans transition-all duration-300">
      
      {/* HUD Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80 bg-slate-900/40 relative">
        {/* Tactical Corner accents */}
        <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyan-400" />
        <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-cyan-400" />

        <div className="flex flex-col">
          <span className="text-[10px] font-hud text-cyan-400/60 uppercase tracking-widest">
            {t.subtitle}
          </span>
          <h2 className="text-sm font-hud font-bold text-slate-100 uppercase tracking-wider mt-0.5">
            EVENT PROFILE // {event.id.toUpperCase().substring(0, 12)}
          </h2>
        </div>

        <button
          onClick={onClose}
          className="p-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/30 text-slate-400 hover:text-cyan-400 transition-all"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content Container */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
        
        {/* Confidence Validation Indicator */}
        <div className={`border rounded p-2.5 flex items-center justify-between text-xs ${confidence.color}`}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            <div className="flex flex-col">
              <span className="text-[9px] font-hud uppercase tracking-widest text-slate-400">
                {t.reliability}
              </span>
              <span className="font-semibold font-hud">{confidence.text}</span>
            </div>
          </div>
          <span className="text-[9px] font-mono opacity-60">SCORE: 9.8 // STABLE</span>
        </div>

        {/* Dynamic Strike Origin to Destination Routes */}
        {event.route_origin_lat !== undefined && (
          <div className="bg-slate-900/40 border border-slate-800/80 rounded p-3 font-mono text-[10px] space-y-2">
            <div className="text-slate-500 font-hud text-[9px] tracking-wider uppercase">
              {t.strikeRoute}
            </div>
            <div className="flex items-center justify-between bg-slate-950/80 p-2 rounded border border-slate-900">
              <div className="flex flex-col">
                <span className="text-slate-400 font-semibold">{event.attacker} (ORIGIN)</span>
                <span className="text-slate-500 text-[8px]">
                  LAT: {event.route_origin_lat?.toFixed(4)} / LNG: {event.route_origin_long?.toFixed(4)}
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-cyan-400 animate-pulse" />
              <div className="flex flex-col text-right">
                <span className="text-rose-400 font-semibold">{event.victim} (DESTINATION)</span>
                <span className="text-slate-500 text-[8px]">
                  LAT: {event.route_dest_lat?.toFixed(4)} / LNG: {event.route_dest_long?.toFixed(4)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Media Image Slideshow */}
        {event.media_urls && event.media_urls.length > 0 ? (
          <div className="space-y-1.5">
            <div className="text-slate-500 font-hud text-[9px] tracking-wider uppercase mb-1">
              FIELD SENSORY FEED ( aftermath imagery )
            </div>
            <div className="relative h-44 w-full rounded border border-slate-800 overflow-hidden bg-slate-950">
              <Image
                src={event.media_urls[0]}
                alt="Aftermath"
                fill
                className="object-cover opacity-80"
                sizes="(max-width: 480px) 100vw, 480px"
              />
              <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-slate-950/90 border border-slate-800 text-[8px] font-mono text-cyan-400">
                CAM_FEED_01 // SECURE
              </div>
            </div>
          </div>
        ) : (
          <div className="h-28 w-full border border-dashed border-slate-800/80 rounded flex flex-col items-center justify-center text-slate-600 font-mono text-[9px]">
            <AlertTriangle className="w-5 h-5 text-slate-500 mb-1" />
            NO MEDIA RECEIVED FOR THIS SECURE RECORD
          </div>
        )}

        {/* Tactical Event Specifications */}
        <div className="grid grid-cols-2 gap-3 font-mono text-[10px]">
          <div className="bg-slate-900/30 border border-slate-800/80 rounded p-2.5 flex flex-col justify-between">
            <span className="text-slate-500 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-cyan-500/70" />
              TIMESTAMP (UTC)
            </span>
            <span className="text-slate-200 mt-1 font-semibold">
              {new Date(event.timestamp).toLocaleString()}
            </span>
          </div>

          <div className="bg-slate-900/30 border border-slate-800/80 rounded p-2.5 flex flex-col justify-between">
            <span className="text-slate-500 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-cyan-500/70" />
              GEOLOCATION
            </span>
            <span className="text-slate-200 mt-1 font-semibold truncate">
              {event.country} ({event.lat.toFixed(2)}, {event.long.toFixed(2)})
            </span>
          </div>

          <div className="bg-slate-900/30 border border-slate-800/80 rounded p-2.5 flex flex-col justify-between">
            <span className="text-slate-500 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-cyan-500/70" />
              {t.weaponUsed}
            </span>
            <span className="text-cyan-400 mt-1 font-semibold">
              {event.weapon_used} ({event.weapon_class})
            </span>
          </div>

          <div className="bg-slate-900/30 border border-slate-800/80 rounded p-2.5 flex flex-col justify-between">
            <span className="text-slate-500 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-cyan-500/70" />
              {t.casualties}
            </span>
            <span className="text-rose-400 mt-1 font-bold">
              {event.casualties.deaths} D / {event.casualties.wounded} W
            </span>
          </div>
        </div>

        {/* Detailed Impact Narrative */}
        <div className="space-y-1.5">
          <h3 className="text-slate-400 font-hud text-[9px] tracking-wider uppercase">
            {t.impactDesc}
          </h3>
          <div className="bg-slate-900/40 border border-slate-800/80 rounded p-3 text-xs leading-relaxed text-slate-300 font-sans">
            {event.impact_description}
            
            {event.infrastructure_affected && event.infrastructure_affected.length > 0 && (
              <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-1.5">
                <span className="text-slate-500 text-[9px] font-mono mr-1 uppercase">{t.infrastructure}:</span>
                {event.infrastructure_affected.map((asset) => (
                  <span key={asset} className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[8px] text-cyan-400 font-mono">
                    {asset}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Weapon Specifications (Dynamic Integration) */}
        {weaponSpec && (
          <div className="bg-slate-950 border border-cyan-500/10 rounded p-3.5 space-y-2 relative">
            <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
            <div className="absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r border-cyan-400" />
            
            <h4 className="text-[10px] font-hud text-cyan-400 tracking-wider flex items-center gap-1.5">
              <span>SYSTEM INTEL: {weaponSpec.name.toUpperCase()}</span>
            </h4>

            <div className="grid grid-cols-3 gap-2 font-mono text-[9px] pt-1 text-slate-400">
              <div className="flex flex-col bg-slate-900/50 p-1.5 rounded">
                <span>RANGE</span>
                <span className="text-slate-100 font-bold mt-0.5">{weaponSpec.range_km} KM</span>
              </div>
              <div className="flex flex-col bg-slate-900/50 p-1.5 rounded">
                <span>SPEED</span>
                <span className="text-slate-100 font-bold mt-0.5">MACH {weaponSpec.speed_mach}</span>
              </div>
              <div className="flex flex-col bg-slate-900/50 p-1.5 rounded">
                <span>PAYLOAD</span>
                <span className="text-slate-100 font-bold mt-0.5">{weaponSpec.payload_kg} KG</span>
              </div>
            </div>
            <p className="text-[9px] text-slate-500 leading-relaxed font-mono mt-1">
              MANUFACTURER: {weaponSpec.manufacturer}<br/>
              SPEC: {weaponSpec.specs.guidance}
            </p>
          </div>
        )}

        {/* References and Links */}
        {event.source_links && event.source_links.length > 0 && (
          <div className="space-y-1.5">
            <h3 className="text-slate-400 font-hud text-[9px] tracking-wider uppercase">
              {t.sources}
            </h3>
            <div className="flex flex-col gap-1.5">
              {event.source_links.map((link, idx) => (
                <a
                  key={idx}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2 rounded bg-slate-900/40 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/20 text-[10px] text-cyan-400 hover:text-cyan-300 font-mono transition-all"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Link2 className="w-3.5 h-3.5 text-cyan-500/70" />
                    {link.title}
                  </span>
                  <span className="text-[8px] bg-slate-950 px-1 rounded border border-slate-800 text-slate-500">
                    HTTP_REF
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
