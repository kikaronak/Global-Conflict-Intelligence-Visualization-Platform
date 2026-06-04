'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Event, Conflict } from '../../lib/mock-data';
import { Language, translations } from '../../lib/translations';
import { ShieldAlert, Crosshair, Users, Info } from 'lucide-react';

// Dynamically import react-globe.gl to prevent SSR errors
import dynamic from 'next/dynamic';
const Globe = dynamic(() => import('react-globe.gl'), {
  ssr: false,
  loading: () => <GlobeFallback />,
});

// Fullback loading state representing a tactical military radar sweep
function GlobeFallback() {
  return (
    <div className="w-full h-[550px] bg-[#03060a] border border-cyan-500/10 rounded-lg flex flex-col items-center justify-center relative overflow-hidden">
      {/* Radar sweep lines */}
      <div className="absolute w-[300px] h-[300px] rounded-full border border-cyan-500/20 flex items-center justify-center">
        <div className="absolute w-[200px] h-[200px] rounded-full border border-cyan-500/15 flex items-center justify-center">
          <div className="absolute w-[100px] h-[100px] rounded-full border border-cyan-500/10" />
        </div>
        {/* Sweep arm */}
        <div className="absolute top-0 left-0 w-1/2 h-1/2 bg-gradient-to-tr from-cyan-500/20 to-transparent origin-bottom-right animate-radar" style={{ transformOrigin: '100% 100%' }} />
      </div>
      <div className="z-10 font-hud text-xs text-cyan-400 tracking-widest uppercase animate-pulse">
        CALIBRATING GLOBAL TELEMETRY SENSORS...
      </div>
    </div>
  );
}

interface InteractiveGlobeProps {
  events: Event[];
  conflicts: Conflict[];
  selectedConflict: string | null;
  onSelectEvent: (event: Event) => void;
  isHeatmapMode: boolean;
  cameraCoords: { lat: number; lng: number; zoom: number } | null;
  lang: Language;
}

export default function InteractiveGlobe({
  events,
  conflicts,
  selectedConflict,
  onSelectEvent,
  isHeatmapMode,
  cameraCoords,
  lang,
}: InteractiveGlobeProps) {
  const globeRef = useRef<any>();
  const [mounted, setMounted] = useState(false);
  const t = translations[lang];

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle camera adjustments from page-level card selection clicks
  useEffect(() => {
    if (mounted && globeRef.current && cameraCoords) {
      const { lat, lng, zoom } = cameraCoords;
      // Convert zoom factor into altitude (e.g. smaller value is closer)
      const altitude = 2.5 / zoom;
      globeRef.current.pointOfView({ lat, lng, altitude }, 2000);
    }
  }, [cameraCoords, mounted]);

  if (!mounted) return <GlobeFallback />;

  // Get color hex values according to strike severity index
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'extreme':
        return '#ef4444'; // Red-orange
      case 'high':
        return '#f59e0b'; // Amber
      case 'medium':
        return '#10b981'; // Green
      case 'low':
      default:
        return '#06b6d4'; // Cyan
    }
  };

  // Filter events that have both origin and destination coordinates to show paths
  const arcEvents = events.filter(
    (e) =>
      e.route_origin_lat !== undefined &&
      e.route_origin_long !== undefined &&
      e.route_dest_lat !== undefined &&
      e.route_dest_long !== undefined
  );

  // Construct HTML Tooltip Card dynamically for hover events
  const generateEventHtmlLabel = (event: Event) => {
    const color = getSeverityColor(event.severity);
    const dateStr = new Date(event.timestamp).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    return `
      <div class="scene-tooltip font-sans" style="border-left: 3px solid ${color} !important;">
        <div class="flex items-center justify-between gap-4 mb-2">
          <span class="font-hud font-bold text-xs uppercase tracking-wider text-cyan-400" style="text-shadow: 0 0 6px rgba(0, 240, 255, 0.4)">
            ${event.attacker} ➔ ${event.victim}
          </span>
          <span class="text-[9px] font-mono text-slate-400">${dateStr}</span>
        </div>
        <div class="text-[10px] text-slate-300 font-mono mb-2 flex flex-col gap-0.5">
          <div class="flex items-center gap-1">
            <span class="text-slate-500">Weapon:</span> <span class="text-slate-200 font-semibold">${event.weapon_used}</span>
          </div>
          <div class="flex items-center gap-1">
            <span class="text-slate-500">Location:</span> <span class="text-slate-200">${event.country} (${event.lat.toFixed(2)}, ${event.long.toFixed(2)})</span>
          </div>
          <div class="flex items-center gap-1">
            <span class="text-slate-500">Casualties:</span> <span class="text-rose-400 font-bold">${event.casualties.deaths} Deaths, ${event.casualties.wounded} Injured</span>
          </div>
        </div>
        <p class="text-[10px] text-slate-400 leading-relaxed border-t border-slate-800 pt-1.5">${event.impact_description}</p>
      </div>
    `;
  };

  return (
    <div className="relative w-full h-[550px] bg-[#03060a] border border-cyan-500/10 rounded-lg overflow-hidden select-none">
      
      {/* HUD Telemetry Frame Brackets */}
      <div className="absolute inset-0 pointer-events-none z-10">
        <div className="absolute top-3 left-3 font-hud text-[9px] text-cyan-500/40 tracking-wider">
          TACTICAL GIS SPATIAL COMPASS // AUTONOMIC GRID
        </div>
        <div className="absolute bottom-3 left-3 font-mono text-[9px] text-cyan-500/30">
          ALT: 6500KM // GRID_DRIFT: OK // SCAN_FREQ: 9.4GHZ
        </div>
        <div className="absolute bottom-3 right-3 flex items-center gap-4 text-slate-500 font-mono text-[9px]">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full" />
            <span>LOW</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full" />
            <span>MED</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 bg-amber-500 rounded-full" />
            <span>HIGH</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 bg-rose-500 rounded-full" />
            <span>CRIT</span>
          </div>
        </div>
        {/* Border corner accents */}
        <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-cyan-400/40" />
        <div className="absolute top-0 right-0 w-3 h-3 border-t border-r border-cyan-400/40" />
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-cyan-400/40" />
        <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-cyan-400/40" />
      </div>

      <Globe
        ref={globeRef}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        backgroundImageUrl="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" // Transparent gif
        
        // --- 1. Vector Strike Pins (Normal Mode) ---
        pointsData={!isHeatmapMode ? events : []}
        pointLat="lat"
        pointLng="long"
        pointColor={(e: any) => getSeverityColor((e as Event).severity)}
        pointRadius={0.4}
        pointAltitude={0.03}
        pointsMerge={false}
        pointLabel={generateEventHtmlLabel}
        onPointClick={(e: any) => onSelectEvent(e as Event)}

        // --- 2. 3D Glowing Heatmap Pillars (Heatmap Mode) ---
        hexBinPointsData={isHeatmapMode ? events : []}
        hexBinPointLat="lat"
        hexBinPointLng="long"
        hexLabel={(bin: any) => `
          <div class="scene-tooltip font-sans">
            <div class="font-hud font-bold text-xs text-rose-400 mb-1">CONCENTRATION ZONE</div>
            <div class="text-[10px] text-slate-300 font-mono">
              Events: ${bin.points.length}<br/>
              Total Casualties: ${bin.points.reduce((acc: number, cur: any) => acc + cur.casualties.deaths + cur.casualties.wounded, 0)}
            </div>
          </div>
        `}
        hexBinResolution={4}
        hexBinMerge={true}
        hexColor={() => 'rgba(239, 68, 68, 0.7)'}
        hexAltitude={(bin: any) => Math.min(bin.points.length * 0.08, 0.4)}
        
        // --- 3. Animated Trajectory Arcs (Drones/Missiles) ---
        arcsData={!isHeatmapMode ? arcEvents : []}
        arcStartLat="route_origin_lat"
        arcStartLng="route_origin_long"
        arcEndLat="route_dest_lat"
        arcEndLng="route_dest_long"
        arcColor={(e: any) => [
          getSeverityColor((e as Event).severity), 
          'rgba(239, 68, 68, 0.1)'
        ]}
        arcDashLength={0.4}
        arcDashGap={1.5}
        arcDashAnimateTime={2000}
        arcStroke={0.5}
        arcAltitude={0.25}
      />
    </div>
  );
}
