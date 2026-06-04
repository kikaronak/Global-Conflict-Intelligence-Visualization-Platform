'use client';

import React, { useState, useEffect } from 'react';
import { DbClient } from '../../lib/db/client';
import { Conflict, Event, Weapon } from '../../lib/mock-data';
import { Plus, Trash2, Copy, Save, FileJson, FileSpreadsheet, ArrowLeft, Eye, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

// Dynamically import globe for preview to prevent SSR issues
const Globe = dynamic(() => import('react-globe.gl'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[220px] bg-slate-950 border border-slate-900 rounded flex items-center justify-center font-mono text-[9px] text-slate-500">
      LOADING PREVIEW TELEMETRY...
    </div>
  ),
});

export default function AdminPanel() {
  const [events, setEvents] = useState<Event[]>([]);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [weapons, setWeapons] = useState<Weapon[]>([]);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [isSavedAlert, setIsSavedAlert] = useState<boolean>(false);
  const [csvInput, setCsvInput] = useState<string>('');
  const [showBulkModal, setShowBulkModal] = useState<'csv' | 'json' | null>(null);

  // Load database on mount
  useEffect(() => {
    async function loadData() {
      const dbConflicts = await DbClient.getConflicts();
      const dbEvents = await DbClient.getEvents();
      const dbWeapons = await DbClient.getWeapons();
      setConflicts(dbConflicts);
      setEvents(dbEvents);
      setWeapons(dbWeapons);
      if (dbEvents.length > 0) {
        setSelectedRowId(dbEvents[0].id);
      }
    }
    loadData();
  }, []);

  const selectedEvent = events.find((e) => e.id === selectedRowId) || null;

  // Handle cell edit
  const handleCellEdit = (index: number, field: string, value: any) => {
    const updated = [...events];
    if (field === 'deaths' || field === 'wounded' || field === 'civilianImpact') {
      const curCas = updated[index].casualties || { deaths: 0, wounded: 0, civilianImpact: false };
      updated[index] = {
        ...updated[index],
        casualties: {
          ...curCas,
          [field]: field === 'civilianImpact' ? value : parseInt(value, 10) || 0,
        },
      };
    } else if (['lat', 'long', 'duration', 'route_origin_lat', 'route_origin_long', 'route_dest_lat', 'route_dest_long'].includes(field)) {
      updated[index] = {
        ...updated[index],
        [field]: value === '' ? undefined : parseFloat(value) || 0,
      };
    } else if (field === 'tags') {
      updated[index] = {
        ...updated[index],
        tags: value.split(',').map((t: string) => t.trim()),
      };
    } else {
      updated[index] = {
        ...updated[index],
        [field]: value,
      };
    }
    setEvents(updated);
  };

  // Add new row
  const handleAddRow = () => {
    const newEvent: Event = {
      id: `new-evt-${Date.now()}`,
      conflict_id: conflicts[0]?.id || 'russia-ukraine',
      timestamp: new Date().toISOString(),
      country: 'Ukraine',
      lat: 50.4501,
      long: 30.5234,
      attacker: 'Russia',
      victim: 'Ukraine',
      weapon_used: 'Shahed-136',
      weapon_class: 'Drone',
      duration: 10,
      casualties: {
        deaths: 0,
        wounded: 0,
        civilianImpact: false,
      },
      impact_description: 'Describe details of impact damage here...',
      media_urls: [],
      source_links: [],
      confidence_score: 'medium',
      severity: 'medium',
      infrastructure_affected: [],
      tags: [],
      ceasefire_status: false,
    };

    setEvents([newEvent, ...events]);
    setSelectedRowId(newEvent.id);
  };

  // Duplicate selected row
  const handleDuplicateRow = (id: string) => {
    const target = events.find((e) => e.id === id);
    if (!target) return;
    const duplicated: Event = {
      ...target,
      id: `dup-evt-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    const index = events.findIndex((e) => e.id === id);
    const copy = [...events];
    copy.splice(index + 1, 0, duplicated);
    setEvents(copy);
    setSelectedRowId(duplicated.id);
  };

  // Delete row
  const handleDeleteRow = (id: string) => {
    const filtered = events.filter((e) => e.id !== id);
    setEvents(filtered);
    if (selectedRowId === id) {
      setSelectedRowId(filtered[0]?.id || null);
    }
  };

  // Commit changes to database
  const handleCommit = async () => {
    // Write everything to our database client
    // For local demo, this writes all rows in local storage.
    // For Supabase, it syncs them.
    // In our simplified logic, we clear events in localStorage and re-save everything.
    if (typeof window !== 'undefined') {
      localStorage.setItem('gcip_events', JSON.stringify(events));
      setIsSavedAlert(true);
      setTimeout(() => setIsSavedAlert(false), 3000);
    }
  };

  // Reset database to seed data
  const handleResetDefaults = () => {
    if (confirm('Are you sure you want to reset all modifications to default seed data?')) {
      DbClient.resetLocalDatabase();
      window.location.reload();
    }
  };

  // Bulk Import CSV
  const handleCsvImport = () => {
    try {
      const lines = csvInput.split('\n').filter((l) => l.trim() !== '');
      if (lines.length < 2) return;
      const headers = lines[0].split(',').map((h) => h.trim());
      const newEvents: Event[] = [];

      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.trim());
        const row: any = {};
        headers.forEach((h, idx) => {
          row[h] = cols[idx];
        });

        const newEvt: Event = {
          id: `csv-evt-${Date.now()}-${i}`,
          conflict_id: row.conflict_id || conflicts[0]?.id || 'russia-ukraine',
          timestamp: row.timestamp || new Date().toISOString(),
          country: row.country || 'Unknown',
          lat: parseFloat(row.lat) || 0,
          long: parseFloat(row.long) || 0,
          attacker: row.attacker || 'Attacker',
          victim: row.victim || 'Victim',
          weapon_used: row.weapon_used || 'Other',
          weapon_class: (row.weapon_class as any) || 'Drone',
          duration: parseInt(row.duration, 10) || 0,
          casualties: {
            deaths: parseInt(row.deaths, 10) || 0,
            wounded: parseInt(row.wounded, 10) || 0,
            civilianImpact: row.civilianImpact === 'true',
          },
          impact_description: row.impact_description || '',
          media_urls: row.media_urls ? [row.media_urls] : [],
          source_links: [],
          confidence_score: (row.confidence_score as any) || 'medium',
          severity: (row.severity as any) || 'medium',
          infrastructure_affected: row.infrastructure_affected ? [row.infrastructure_affected] : [],
          tags: row.tags ? row.tags.split(';') : [],
          ceasefire_status: row.ceasefire_status === 'true',
        };
        newEvents.push(newEvt);
      }

      setEvents([...newEvents, ...events]);
      setSelectedRowId(newEvents[0].id);
      setShowBulkModal(null);
      setCsvInput('');
    } catch (e) {
      alert('Failed to parse CSV. Please check headers format.');
    }
  };

  // Preview properties for mini globe
  const previewPoints = selectedEvent ? [selectedEvent] : [];
  const previewArcs = selectedEvent && selectedEvent.route_origin_lat ? [selectedEvent] : [];

  return (
    <div className="flex-1 flex flex-col bg-[#05080c] min-h-screen text-slate-100 font-sans relative overflow-x-hidden">
      {/* Scanline Overlay */}
      <div className="scanlines" />

      {/* Grid Overlay */}
      <div className="absolute inset-0 grid-overlay opacity-20 pointer-events-none" />

      {/* Top Admin Header */}
      <div className="px-6 py-4 bg-slate-950/90 border-b border-cyan-500/10 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="p-1.5 rounded bg-slate-900 border border-slate-800 hover:border-cyan-500/30 text-slate-400 hover:text-cyan-400 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex flex-col">
            <h1 className="text-base font-hud font-bold text-cyan-400 tracking-wider glow-text-cyan">
              GLOBAL WARFARE DATABASE TERMINAL v4.1
            </h1>
            <span className="text-[9px] font-mono text-slate-500 uppercase">
              ADMIN CONTROL PANEL // SYSTEM DATA REPOSITORY
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isSavedAlert && (
            <span className="text-[10px] font-hud text-emerald-400 animate-pulse border border-emerald-500/20 bg-emerald-950/20 px-2 py-1 rounded">
              CHANGES DEPLOYED SECURELY
            </span>
          )}

          <button
            onClick={handleCommit}
            className="bg-emerald-500/10 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-400 px-3.5 py-1.5 rounded text-xs font-hud tracking-wider flex items-center gap-1.5 transition-all shadow-[0_0_10px_rgba(16,185,129,0.05)]"
          >
            <Save className="w-4 h-4" />
            <span>SAVE TO DATABASE</span>
          </button>

          <button
            onClick={handleResetDefaults}
            className="bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 px-3.5 py-1.5 rounded text-xs font-hud tracking-wider flex items-center gap-1.5 transition-all"
            title="Reset Database to default mock values"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>RESET DEFAULTS</span>
          </button>
        </div>
      </div>

      {/* Workspace Grid Splitter */}
      <div className="flex-1 flex flex-col lg:flex-row z-10 overflow-hidden">
        
        {/* Spreadsheet Area (Left Panel) */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 border-r border-slate-900/60 lg:max-h-[calc(100vh-77px)]">
          
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/60 border border-slate-900 rounded p-3">
            <div className="flex items-center gap-2">
              <button
                onClick={handleAddRow}
                className="bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 px-3 py-1.5 rounded text-[10px] font-hud tracking-wider flex items-center gap-1 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>ADD NEW STRIKE LOG</span>
              </button>

              <button
                onClick={() => setShowBulkModal('csv')}
                className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 px-3 py-1.5 rounded text-[10px] font-hud tracking-wider flex items-center gap-1.5 transition-all"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
                <span>BULK CSV IMPORT</span>
              </button>
            </div>

            <div className="text-[10px] font-mono text-slate-500">
              ACTIVE STRIKE ENTRIES: <b className="text-slate-300">{events.length}</b>
            </div>
          </div>

          {/* Excel Spreadsheet Table */}
          <div className="bg-slate-950/65 border border-slate-900 rounded overflow-x-auto max-h-[500px]">
            <table className="w-full text-left border-collapse text-[10px] font-mono select-none">
              <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-900 sticky top-0 z-10">
                <tr>
                  <th className="p-2 border-r border-slate-900 w-10 text-center">VIEW</th>
                  <th className="p-2 border-r border-slate-900 w-36">TIMESTAMP (UTC)</th>
                  <th className="p-2 border-r border-slate-900 w-28">SECTOR</th>
                  <th className="p-2 border-r border-slate-900 w-20">COUNTRY</th>
                  <th className="p-2 border-r border-slate-900 w-16">LAT</th>
                  <th className="p-2 border-r border-slate-900 w-16">LONG</th>
                  <th className="p-2 border-r border-slate-900 w-24">ATTACKER</th>
                  <th className="p-2 border-r border-slate-900 w-24">VICTIM</th>
                  <th className="p-2 border-r border-slate-900 w-28">WEAPON</th>
                  <th className="p-2 border-r border-slate-900 w-24">W_CLASS</th>
                  <th className="p-2 border-r border-slate-900 w-12 text-center">DEATHS</th>
                  <th className="p-2 border-r border-slate-900 w-12 text-center">CIVILIAN</th>
                  <th className="p-2 w-20 text-center">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {events.map((evt, idx) => {
                  const isSelected = selectedRowId === evt.id;
                  return (
                    <tr
                      key={evt.id}
                      className={`border-b border-slate-900/80 transition-colors ${
                        isSelected ? 'bg-cyan-950/15' : 'hover:bg-slate-900/20'
                      }`}
                    >
                      <td className="p-1 border-r border-slate-900 text-center">
                        <button
                          onClick={() => setSelectedRowId(evt.id)}
                          className={`p-1 rounded transition-colors ${
                            isSelected ? 'text-cyan-400' : 'text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </td>

                      {/* Cell Timestamp */}
                      <td className="p-1 border-r border-slate-900">
                        <input
                          type="text"
                          value={evt.timestamp}
                          onChange={(e) => handleCellEdit(idx, 'timestamp', e.target.value)}
                          className="w-full bg-transparent p-1 focus:bg-slate-950 focus:outline-none text-slate-300 font-mono"
                        />
                      </td>

                      {/* Cell Sector */}
                      <td className="p-1 border-r border-slate-900">
                        <select
                          value={evt.conflict_id}
                          onChange={(e) => handleCellEdit(idx, 'conflict_id', e.target.value)}
                          className="w-full bg-transparent p-1 focus:bg-slate-950 focus:outline-none text-slate-300 font-mono"
                        >
                          {conflicts.map((c) => (
                            <option key={c.id} value={c.id} className="bg-slate-950 text-slate-200">
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Cell Country */}
                      <td className="p-1 border-r border-slate-900">
                        <input
                          type="text"
                          value={evt.country}
                          onChange={(e) => handleCellEdit(idx, 'country', e.target.value)}
                          className="w-full bg-transparent p-1 focus:bg-slate-950 focus:outline-none text-slate-300"
                        />
                      </td>

                      {/* Cell Lat */}
                      <td className="p-1 border-r border-slate-900">
                        <input
                          type="text"
                          value={evt.lat}
                          onChange={(e) => handleCellEdit(idx, 'lat', e.target.value)}
                          className="w-full bg-transparent p-1 focus:bg-slate-950 focus:outline-none text-slate-300"
                        />
                      </td>

                      {/* Cell Long */}
                      <td className="p-1 border-r border-slate-900">
                        <input
                          type="text"
                          value={evt.long}
                          onChange={(e) => handleCellEdit(idx, 'long', e.target.value)}
                          className="w-full bg-transparent p-1 focus:bg-slate-950 focus:outline-none text-slate-300"
                        />
                      </td>

                      {/* Cell Attacker */}
                      <td className="p-1 border-r border-slate-900">
                        <input
                          type="text"
                          value={evt.attacker}
                          onChange={(e) => handleCellEdit(idx, 'attacker', e.target.value)}
                          className="w-full bg-transparent p-1 focus:bg-slate-950 focus:outline-none text-slate-300"
                        />
                      </td>

                      {/* Cell Victim */}
                      <td className="p-1 border-r border-slate-900">
                        <input
                          type="text"
                          value={evt.victim}
                          onChange={(e) => handleCellEdit(idx, 'victim', e.target.value)}
                          className="w-full bg-transparent p-1 focus:bg-slate-950 focus:outline-none text-slate-300"
                        />
                      </td>

                      {/* Cell Weapon */}
                      <td className="p-1 border-r border-slate-900">
                        <input
                          type="text"
                          value={evt.weapon_used}
                          onChange={(e) => handleCellEdit(idx, 'weapon_used', e.target.value)}
                          className="w-full bg-transparent p-1 focus:bg-slate-950 focus:outline-none text-slate-300"
                        />
                      </td>

                      {/* Cell Weapon Class */}
                      <td className="p-1 border-r border-slate-900">
                        <select
                          value={evt.weapon_class}
                          onChange={(e) => handleCellEdit(idx, 'weapon_class', e.target.value)}
                          className="w-full bg-transparent p-1 focus:bg-slate-950 focus:outline-none text-slate-300 font-mono"
                        >
                          <option value="Drone" className="bg-slate-950 text-slate-200">Drone</option>
                          <option value="Ballistic Missile" className="bg-slate-950 text-slate-200">Ballistic</option>
                          <option value="Cruise Missile" className="bg-slate-950 text-slate-200">Cruise</option>
                          <option value="Glide Bomb" className="bg-slate-950 text-slate-200">Glide Bomb</option>
                          <option value="Fighter Jet" className="bg-slate-950 text-slate-200">Fighter Jet</option>
                          <option value="Artillery" className="bg-slate-950 text-slate-200">Artillery</option>
                          <option value="Infantry" className="bg-slate-950 text-slate-200">Infantry</option>
                        </select>
                      </td>

                      {/* Cell Deaths */}
                      <td className="p-1 border-r border-slate-900 text-center font-bold text-rose-400">
                        <input
                          type="text"
                          value={evt.casualties?.deaths || 0}
                          onChange={(e) => handleCellEdit(idx, 'deaths', e.target.value)}
                          className="w-full bg-transparent p-1 focus:bg-slate-950 focus:outline-none text-center"
                        />
                      </td>

                      {/* Cell Civilian Impact */}
                      <td className="p-1 border-r border-slate-900 text-center">
                        <input
                          type="checkbox"
                          checked={evt.casualties?.civilianImpact || false}
                          onChange={(e) => handleCellEdit(idx, 'civilianImpact', e.target.checked)}
                          className="accent-cyan-400 cursor-pointer"
                        />
                      </td>

                      {/* Duplicate & Delete Row Actions */}
                      <td className="p-1 text-center flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleDuplicateRow(evt.id)}
                          className="p-1 text-slate-500 hover:text-cyan-400 rounded transition-colors"
                          title="Duplicate Row"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteRow(evt.id)}
                          className="p-1 text-slate-500 hover:text-red-400 rounded transition-colors"
                          title="Delete Row"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Visualizer Pane (Right Panel) */}
        <div className="w-full lg:w-[460px] bg-slate-950/80 border-t lg:border-t-0 border-l border-slate-900 p-6 space-y-5 overflow-y-auto max-h-[calc(100vh-77px)] flex flex-col justify-between">
          
          <div className="space-y-4">
            <div className="text-xs font-hud text-cyan-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-800 pb-2">
              <Eye className="w-4 h-4 text-cyan-400" />
              <span>LIVE GIS PREVIEW VISUALIZER</span>
            </div>

            {selectedEvent ? (
              <div className="space-y-4 font-mono text-[10px]">
                {/* 3D Mini Globe Preview */}
                <div className="border border-slate-900 rounded overflow-hidden">
                  <Globe
                    width={410}
                    height={220}
                    globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
                    backgroundImageUrl="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                    pointsData={previewPoints}
                    pointLat="lat"
                    pointLng="long"
                    pointColor={() => '#ef4444'}
                    pointRadius={1.2}
                    pointAltitude={0.03}
                    arcsData={previewArcs}
                    arcStartLat="route_origin_lat"
                    arcStartLng="route_origin_long"
                    arcEndLat="route_dest_lat"
                    arcEndLng="route_dest_long"
                    arcColor={() => ['#ef4444', '#00f0ff']}
                    arcDashLength={0.5}
                    arcDashGap={1}
                    arcDashAnimateTime={2000}
                  />
                </div>

                {/* Info Card Preview */}
                <div className="bg-slate-900/40 border border-slate-850 p-4 rounded space-y-2 relative">
                  <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
                  
                  <div className="text-slate-500 font-hud text-[8px] tracking-wider uppercase">
                    HUD CARD PREVIEW
                  </div>
                  
                  <div className="text-xs font-bold text-slate-100 font-hud">
                    {selectedEvent.attacker} ➔ {selectedEvent.victim}
                  </div>

                  <div className="text-slate-400 space-y-1 font-mono text-[9px] pt-1 border-t border-slate-950">
                    <div><b>Date:</b> {new Date(selectedEvent.timestamp).toLocaleDateString()}</div>
                    <div><b>Location:</b> {selectedEvent.country} ({selectedEvent.lat.toFixed(2)}, {selectedEvent.long.toFixed(2)})</div>
                    <div><b>Weapon:</b> {selectedEvent.weapon_used} ({selectedEvent.weapon_class})</div>
                    <div><b>Casualties:</b> {selectedEvent.casualties?.deaths} Deaths, {selectedEvent.casualties?.wounded} Injured</div>
                    <div className="text-[8px] text-slate-500 leading-normal pt-1.5 italic">
                      "{selectedEvent.impact_description}"
                    </div>
                  </div>
                </div>

                {/* Additional Route settings (Excel columns expansion) */}
                <div className="bg-slate-900/10 border border-slate-900 p-3.5 rounded space-y-3 font-mono text-[9px]">
                  <div className="text-slate-500 font-hud text-[8px] tracking-wider uppercase border-b border-slate-900 pb-1.5">
                    ROUTE VECTORS & DETAILS CONFIG
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-slate-500">ORIGIN LAT</label>
                      <input
                        type="text"
                        value={selectedEvent.route_origin_lat || ''}
                        onChange={(e) => handleCellEdit(events.findIndex(e => e.id === selectedRowId), 'route_origin_lat', e.target.value)}
                        placeholder="N/A"
                        className="w-full bg-slate-950 border border-slate-850 p-1.5 rounded text-slate-300 mt-1 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="text-slate-500">ORIGIN LONG</label>
                      <input
                        type="text"
                        value={selectedEvent.route_origin_long || ''}
                        onChange={(e) => handleCellEdit(events.findIndex(e => e.id === selectedRowId), 'route_origin_long', e.target.value)}
                        placeholder="N/A"
                        className="w-full bg-slate-950 border border-slate-850 p-1.5 rounded text-slate-300 mt-1 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="text-slate-500">DEST LAT</label>
                      <input
                        type="text"
                        value={selectedEvent.route_dest_lat || ''}
                        onChange={(e) => handleCellEdit(events.findIndex(e => e.id === selectedRowId), 'route_dest_lat', e.target.value)}
                        placeholder="N/A"
                        className="w-full bg-slate-950 border border-slate-850 p-1.5 rounded text-slate-300 mt-1 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="text-slate-500">DEST LONG</label>
                      <input
                        type="text"
                        value={selectedEvent.route_dest_long || ''}
                        onChange={(e) => handleCellEdit(events.findIndex(e => e.id === selectedRowId), 'route_dest_long', e.target.value)}
                        placeholder="N/A"
                        className="w-full bg-slate-950 border border-slate-850 p-1.5 rounded text-slate-300 mt-1 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-slate-500">TAGS (COMMA SEPARATED)</label>
                    <input
                      type="text"
                      value={selectedEvent.tags?.join(', ') || ''}
                      onChange={(e) => handleCellEdit(events.findIndex(e => e.id === selectedRowId), 'tags', e.target.value)}
                      placeholder="e.g. UAV, intercept, oil"
                      className="w-full bg-slate-950 border border-slate-850 p-1.5 rounded text-slate-300 mt-1 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-600 italic">
                SELECT A ROW LOG ENTRY TO ENGAGE GIS RADAR PREVIEW
              </div>
            )}
          </div>

          <div className="text-[8px] text-slate-600 font-mono border-t border-slate-900/60 pt-4 leading-normal">
            DATA RETRIEVAL PROTOCOL: SECURE V4 // SYNC AUTOMATED IN DEMO LOCAL STORAGE. BIND IN SUPABASE ENVIRONMENT VARIABLES TO COMMIT ON REMOTE DB.
          </div>
        </div>

      </div>

      {/* Bulk CSV Modal Overlay */}
      {showBulkModal === 'csv' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-slate-950 border border-cyan-500/20 max-w-xl w-full rounded p-6 space-y-4 font-mono relative">
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyan-400" />
            <div className="text-xs font-hud text-cyan-400 uppercase tracking-widest border-b border-slate-850 pb-2">
              BULK CSV IMPORT PROTOCOL
            </div>
            
            <p className="text-[9px] text-slate-400 leading-normal">
              PASTE CSV CONTENT BELOW. HEADERS FORMAT MUST BE EXACTLY:<br/>
              <code className="text-slate-200 block bg-slate-900 p-1.5 rounded my-1.5 border border-slate-850 overflow-x-auto select-all">
                timestamp,conflict_id,country,lat,long,attacker,victim,weapon_used,weapon_class,duration,deaths,wounded,civilianImpact,impact_description
              </code>
            </p>

            <textarea
              value={csvInput}
              onChange={(e) => setCsvInput(e.target.value)}
              placeholder="2026-05-15T12:00:00Z,russia-ukraine,Ukraine,50.4501,30.5234,Russia,Ukraine,Iskander-M,Ballistic Missile,8,2,10,true,Rail depot hit"
              className="w-full h-36 bg-slate-900 border border-slate-850 rounded p-2.5 text-[10px] focus:outline-none focus:border-cyan-400 text-slate-200 font-mono"
            />

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowBulkModal(null)}
                className="px-4 py-2 border border-slate-850 rounded text-slate-400 hover:text-slate-200 text-[10px] font-hud tracking-wider transition-all"
              >
                CANCEL
              </button>
              <button
                onClick={handleCsvImport}
                className="px-4 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 rounded text-[10px] font-hud tracking-wider transition-all"
              >
                COMMIT ROWS
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
