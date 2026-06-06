'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { Event, Conflict } from '../../lib/mock-data';
import { useIsClient } from '../../lib/hooks/use-is-client';
import dynamic from 'next/dynamic';

const Globe = dynamic(() => import('react-globe.gl'), {
  ssr: false,
  loading: () => <GlobeFallback />,
});

type GlobeInstance = {
  pointOfView: (coords: { lat: number; lng: number; altitude: number }, ms: number) => void;
};

function GlobeFallback() {
  return (
    <div className="flex h-[550px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]">
      <div className="mb-3 h-8 w-8 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent)]" />
      <div className="text-xs font-medium text-[var(--muted)]">Loading map…</div>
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
}

const EARTH_TEXTURE = 'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg';
const BUMP_TEXTURE = 'https://unpkg.com/three-globe/example/img/earth-topology.png';

function getSeverityColor(severity: string): string {
  switch (severity) {
    case 'extreme':
      return '#ef4444';
    case 'high':
      return '#f59e0b';
    case 'medium':
      return '#22c55e';
    case 'low':
    default:
      return '#6366f1';
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function generateEventHtmlLabel(event: Event): string {
  const color = getSeverityColor(event.severity);
  const dateStr = new Date(event.timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  const imageUrl = event.media_urls?.[0];
  const imageBlock = imageUrl
    ? `<img src="${escapeHtml(imageUrl)}" alt="" style="width:100%;max-height:88px;object-fit:cover;border-radius:6px;margin-bottom:8px;border:1px solid rgba(0,0,0,0.08);" />`
    : '';

  return `
    <div class="scene-tooltip" style="border-left: 3px solid ${color};">
      ${imageBlock}
      <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:6px;">
        <span style="font-weight:600;font-size:12px;">${escapeHtml(event.attacker)} → ${escapeHtml(event.victim)}</span>
        <span style="font-size:10px;color:#64748b;">${dateStr}</span>
      </div>
      <div style="font-size:11px;color:#334155;line-height:1.5;">
        <div><span style="color:#94a3b8;">Weapon:</span> ${escapeHtml(event.weapon_used)}</div>
        <div><span style="color:#94a3b8;">Location:</span> ${escapeHtml(event.country)}</div>
        <div><span style="color:#94a3b8;">Casualties:</span> <span style="color:#e11d48;font-weight:600;">${event.casualties.deaths}D / ${event.casualties.wounded}W</span></div>
      </div>
      <p style="font-size:11px;color:#64748b;margin-top:8px;padding-top:8px;border-top:1px solid #e2e8f0;">${escapeHtml(event.impact_description)}</p>
    </div>
  `;
}

export default function InteractiveGlobe({
  events,
  conflicts,
  onSelectEvent,
  isHeatmapMode,
  cameraCoords,
}: InteractiveGlobeProps) {
  const globeRef = useRef<GlobeInstance | null>(null);
  const mounted = useIsClient();

  useEffect(() => {
    if (mounted && globeRef.current && cameraCoords) {
      const { lat, lng, zoom } = cameraCoords;
      const altitude = 2.5 / zoom;
      globeRef.current.pointOfView({ lat, lng, altitude }, 2000);
    }
  }, [cameraCoords, mounted]);

  const arcEvents = useMemo(
    () =>
      events.filter(
        (e) =>
          e.route_origin_lat !== undefined &&
          e.route_origin_long !== undefined &&
          e.route_dest_lat !== undefined &&
          e.route_dest_long !== undefined
      ),
    [events]
  );

  const countryLabels = useMemo(() => {
    const byCountry = new Map<string, { lat: number; lng: number; name: string }>();
    for (const evt of events) {
      if (!byCountry.has(evt.country)) {
        byCountry.set(evt.country, { lat: evt.lat, lng: evt.long, name: evt.country });
      }
    }
    for (const c of conflicts) {
      if (!byCountry.has(c.name)) {
        byCountry.set(c.name, { lat: c.default_lat, lng: c.default_long, name: c.name });
      }
    }
    return Array.from(byCountry.values());
  }, [events, conflicts]);

  if (!mounted) return <GlobeFallback />;

  const heatmapExtras = isHeatmapMode
    ? {
        hexBinPointsData: events,
        hexBinPointLat: 'lat',
        hexBinPointLng: 'long',
        hexLabel: (bin: { points: object[] }) => {
          const pts = bin.points as Event[];
          const casualties = pts.reduce(
            (acc, cur) => acc + cur.casualties.deaths + cur.casualties.wounded,
            0
          );
          return `
          <div class="scene-tooltip">
            <div style="font-weight:600;font-size:12px;color:#e11d48;margin-bottom:4px;">Concentration zone</div>
            <div style="font-size:11px;color:#334155;">
              Events: ${pts.length}<br/>
              Casualties: ${casualties}
            </div>
          </div>
        `;
        },
        hexBinResolution: 4,
        hexBinMerge: true,
        hexBinAltitude: (bin: { points: object[] }) =>
          Math.min(bin.points.length * 0.08, 0.4),
      }
    : {};

  return (
    <div className="relative h-[550px] w-full select-none overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]">
      <div className="pointer-events-none absolute inset-0 z-10">
        <div className="absolute left-4 top-4 text-xs font-medium text-[var(--muted)]">
          Geographic incident map
        </div>
        <div className="absolute bottom-4 left-4 rounded-lg border border-[var(--border)] bg-white/90 px-3 py-2 text-[10px] text-[var(--muted)] shadow-sm backdrop-blur">
          <div className="mb-1 font-medium text-[var(--foreground)]">Threat level</div>
          <div className="flex flex-wrap gap-3">
            <span className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-full bg-indigo-500" /> Low</span>
            <span className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-full bg-emerald-500" /> Med</span>
            <span className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-full bg-amber-500" /> High</span>
            <span className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-full bg-rose-500" /> Critical</span>
          </div>
        </div>
      </div>

      <Globe
        ref={globeRef as React.RefObject<never>}
        globeImageUrl={EARTH_TEXTURE}
        bumpImageUrl={BUMP_TEXTURE}
        backgroundColor="rgba(248,250,252,0)"
        labelsData={countryLabels}
        labelLat="lat"
        labelLng="lng"
        labelText="name"
        labelSize={1.1}
        labelColor={() => 'rgba(15, 23, 42, 0.85)'}
        labelDotRadius={0.25}
        labelResolution={2}
        pointsData={!isHeatmapMode ? events : []}
        pointLat="lat"
        pointLng="long"
        pointColor={(e: object) => getSeverityColor((e as Event).severity)}
        pointRadius={0.4}
        pointAltitude={0.03}
        pointsMerge={false}
        pointLabel={(e: object) => generateEventHtmlLabel(e as Event)}
        onPointClick={(e: object) => onSelectEvent(e as Event)}
        {...heatmapExtras}
        arcsData={!isHeatmapMode ? arcEvents : []}
        arcStartLat="route_origin_lat"
        arcStartLng="route_origin_long"
        arcEndLat="route_dest_lat"
        arcEndLng="route_dest_long"
        arcColor={(e: object) => [
          getSeverityColor((e as Event).severity),
          'rgba(99, 102, 241, 0.2)',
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
