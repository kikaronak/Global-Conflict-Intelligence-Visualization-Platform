'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { DbClient } from '../../lib/db/client';
import { Conflict, Event } from '../../lib/mock-data';
import {
  Plus,
  Trash2,
  Copy,
  Save,
  FileSpreadsheet,
  ArrowLeft,
  Eye,
  RefreshCw,
  Upload,
  LogOut,
} from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const Globe = dynamic(() => import('react-globe.gl'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[220px] w-full items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs text-[var(--muted)]">
      Loading map…
    </div>
  ),
});

type CellValue = string | number | boolean;

export default function AdminPanel() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [isSavedAlert, setIsSavedAlert] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [csvInput, setCsvInput] = useState('');
  const [showBulkModal, setShowBulkModal] = useState(false);

  useEffect(() => {
    async function loadData() {
      const dbConflicts = await DbClient.getConflicts();
      const dbEvents = await DbClient.getEvents();
      setConflicts(dbConflicts);
      setEvents(dbEvents);
      if (dbEvents.length > 0) {
        setSelectedRowId(dbEvents[0].id);
      }
    }
    loadData();
  }, []);

  const selectedEvent = events.find((e) => e.id === selectedRowId) || null;
  const selectedEventIndex = selectedRowId
    ? events.findIndex((e) => e.id === selectedRowId)
    : -1;

  const handleCellEdit = (index: number, field: string, value: CellValue) => {
    if (index < 0 || index >= events.length) return;
    const updated = [...events];
    if (field === 'deaths' || field === 'wounded' || field === 'civilianImpact') {
      const curCas = updated[index].casualties || { deaths: 0, wounded: 0, civilianImpact: false };
      updated[index] = {
        ...updated[index],
        casualties: {
          ...curCas,
          [field]: field === 'civilianImpact' ? Boolean(value) : parseInt(String(value), 10) || 0,
        },
      };
    } else if (
      ['lat', 'long', 'duration', 'route_origin_lat', 'route_origin_long', 'route_dest_lat', 'route_dest_long'].includes(
        field
      )
    ) {
      updated[index] = {
        ...updated[index],
        [field]: value === '' ? undefined : parseFloat(String(value)) || 0,
      };
    } else if (field === 'tags') {
      updated[index] = {
        ...updated[index],
        tags: String(value)
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };
    } else {
      updated[index] = {
        ...updated[index],
        [field]: value,
      };
    }
    setEvents(updated);
  };

  const handleAddRow = () => {
    const newEvent: Event = {
      id: `new-evt-${crypto.randomUUID()}`,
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
      casualties: { deaths: 0, wounded: 0, civilianImpact: false },
      impact_description: 'Describe impact details…',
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

  const handleDuplicateRow = (id: string) => {
    const target = events.find((e) => e.id === id);
    if (!target) return;
    const duplicated: Event = {
      ...target,
      id: `dup-evt-${crypto.randomUUID()}`,
      timestamp: new Date().toISOString(),
    };
    const index = events.findIndex((e) => e.id === id);
    const copy = [...events];
    copy.splice(index + 1, 0, duplicated);
    setEvents(copy);
    setSelectedRowId(duplicated.id);
  };

  const handleDeleteRow = (id: string) => {
    const filtered = events.filter((e) => e.id !== id);
    setEvents(filtered);
    if (selectedRowId === id) {
      setSelectedRowId(filtered[0]?.id || null);
    }
  };

  const handleCommit = async () => {
    setSaveError('');
    try {
      await DbClient.saveEventsViaAdminApi(events);
      setIsSavedAlert(true);
      setTimeout(() => setIsSavedAlert(false), 3000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  const handleResetDefaults = () => {
    if (confirm('Reset all data to default seed values?')) {
      DbClient.resetLocalDatabase();
      window.location.reload();
    }
  };

  const handleImageUpload = async (file: File) => {
    if (!selectedEvent) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('eventId', selectedEvent.id);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Upload failed');
      }
      const urls = [...(selectedEvent.media_urls || []), data.url];
      setEvents((prev) =>
        prev.map((e) => (e.id === selectedEvent.id ? { ...e, media_urls: urls } : e))
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleCsvImport = () => {
    try {
      const lines = csvInput.split('\n').filter((l) => l.trim() !== '');
      if (lines.length < 2) return;
      const headers = lines[0].split(',').map((h) => h.trim());
      const newEvents: Event[] = [];

      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.trim());
        const row: Record<string, string> = {};
        headers.forEach((h, idx) => {
          row[h] = cols[idx] ?? '';
        });

        newEvents.push({
          id: `csv-evt-${crypto.randomUUID()}`,
          conflict_id: row.conflict_id || conflicts[0]?.id || 'russia-ukraine',
          timestamp: row.timestamp || new Date().toISOString(),
          country: row.country || 'Unknown',
          lat: parseFloat(row.lat) || 0,
          long: parseFloat(row.long) || 0,
          attacker: row.attacker || 'Attacker',
          victim: row.victim || 'Victim',
          weapon_used: row.weapon_used || 'Other',
          weapon_class: (row.weapon_class as Event['weapon_class']) || 'Drone',
          duration: parseInt(row.duration, 10) || 0,
          casualties: {
            deaths: parseInt(row.deaths, 10) || 0,
            wounded: parseInt(row.wounded, 10) || 0,
            civilianImpact: row.civilianImpact === 'true',
          },
          impact_description: row.impact_description || '',
          media_urls: row.media_urls ? [row.media_urls] : [],
          source_links: [],
          confidence_score: (row.confidence_score as Event['confidence_score']) || 'medium',
          severity: (row.severity as Event['severity']) || 'medium',
          infrastructure_affected: row.infrastructure_affected ? [row.infrastructure_affected] : [],
          tags: row.tags ? row.tags.split(';') : [],
          ceasefire_status: row.ceasefire_status === 'true',
        });
      }

      setEvents([...newEvents, ...events]);
      setSelectedRowId(newEvents[0].id);
      setShowBulkModal(false);
      setCsvInput('');
    } catch {
      alert('Failed to parse CSV. Check header format.');
    }
  };

  const previewPoints = selectedEvent ? [selectedEvent] : [];
  const previewArcs = selectedEvent?.route_origin_lat ? [selectedEvent] : [];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)] text-[var(--foreground)]">
      <header className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--card)] px-6 py-4">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-base font-semibold">Database administration</h1>
            <p className="text-xs text-[var(--muted)]">Manage events, media, and routes</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isSavedAlert && (
            <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs text-emerald-700">
              Saved successfully
            </span>
          )}
          {saveError && (
            <span className="rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-xs text-red-700">
              {saveError}
            </span>
          )}
          <button
            type="button"
            onClick={handleCommit}
            className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
          >
            <Save className="h-4 w-4" />
            Save to database
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset defaults
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)] hover:bg-[var(--accent-muted)]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </header>

      <div className="flex flex-1 flex-col overflow-hidden lg:flex-row">
        <div className="flex-1 space-y-4 overflow-y-auto border-r border-[var(--border)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--card)] p-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleAddRow}
                className="flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--accent-muted)]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add record
              </button>
              <button
                type="button"
                onClick={() => setShowBulkModal(true)}
                className="flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs hover:bg-[var(--accent-muted)]"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                CSV import
              </button>
            </div>
            <span className="text-xs text-[var(--muted)]">
              {events.length} active entries
            </span>
          </div>

          <div className="max-h-[500px] overflow-x-auto rounded-lg border border-[var(--border)]">
            <table className="w-full border-collapse text-left text-[11px]">
              <thead className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--accent-muted)] text-[var(--muted)]">
                <tr>
                  <th className="p-2">View</th>
                  <th className="p-2">Timestamp</th>
                  <th className="p-2">Sector</th>
                  <th className="p-2">Country</th>
                  <th className="p-2">Lat</th>
                  <th className="p-2">Lng</th>
                  <th className="p-2">Attacker</th>
                  <th className="p-2">Victim</th>
                  <th className="p-2">Weapon</th>
                  <th className="p-2">Class</th>
                  <th className="p-2">Deaths</th>
                  <th className="p-2">Civ.</th>
                  <th className="p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((evt, idx) => {
                  const isSelected = selectedRowId === evt.id;
                  return (
                    <tr
                      key={evt.id}
                      className={`border-b border-[var(--border)] ${isSelected ? 'bg-[var(--accent-muted)]' : 'hover:bg-neutral-50'}`}
                    >
                      <td className="p-1 text-center">
                        <button type="button" onClick={() => setSelectedRowId(evt.id)}>
                          <Eye className={`h-3.5 w-3.5 ${isSelected ? 'text-[var(--accent)]' : 'text-[var(--muted)]'}`} />
                        </button>
                      </td>
                      <td className="p-1">
                        <input
                          value={evt.timestamp}
                          onChange={(e) => handleCellEdit(idx, 'timestamp', e.target.value)}
                          className="w-full bg-transparent p-1 outline-none"
                        />
                      </td>
                      <td className="p-1">
                        <select
                          value={evt.conflict_id}
                          onChange={(e) => handleCellEdit(idx, 'conflict_id', e.target.value)}
                          className="w-full bg-transparent p-1"
                        >
                          {conflicts.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-1">
                        <input
                          value={evt.country}
                          onChange={(e) => handleCellEdit(idx, 'country', e.target.value)}
                          className="w-full bg-transparent p-1"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          value={evt.lat}
                          onChange={(e) => handleCellEdit(idx, 'lat', e.target.value)}
                          className="w-full bg-transparent p-1"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          value={evt.long}
                          onChange={(e) => handleCellEdit(idx, 'long', e.target.value)}
                          className="w-full bg-transparent p-1"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          value={evt.attacker}
                          onChange={(e) => handleCellEdit(idx, 'attacker', e.target.value)}
                          className="w-full bg-transparent p-1"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          value={evt.victim}
                          onChange={(e) => handleCellEdit(idx, 'victim', e.target.value)}
                          className="w-full bg-transparent p-1"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          value={evt.weapon_used}
                          onChange={(e) => handleCellEdit(idx, 'weapon_used', e.target.value)}
                          className="w-full bg-transparent p-1"
                        />
                      </td>
                      <td className="p-1">
                        <select
                          value={evt.weapon_class}
                          onChange={(e) => handleCellEdit(idx, 'weapon_class', e.target.value)}
                          className="w-full bg-transparent p-1"
                        >
                          <option value="Drone">Drone</option>
                          <option value="Ballistic Missile">Ballistic</option>
                          <option value="Cruise Missile">Cruise</option>
                          <option value="Glide Bomb">Glide Bomb</option>
                          <option value="Fighter Jet">Fighter Jet</option>
                          <option value="Artillery">Artillery</option>
                          <option value="Infantry">Infantry</option>
                        </select>
                      </td>
                      <td className="p-1">
                        <input
                          value={evt.casualties?.deaths ?? 0}
                          onChange={(e) => handleCellEdit(idx, 'deaths', e.target.value)}
                          className="w-full bg-transparent p-1 text-center text-red-600"
                        />
                      </td>
                      <td className="p-1 text-center">
                        <input
                          type="checkbox"
                          checked={evt.casualties?.civilianImpact ?? false}
                          onChange={(e) => handleCellEdit(idx, 'civilianImpact', e.target.checked)}
                        />
                      </td>
                      <td className="p-1">
                        <div className="flex justify-center gap-1">
                          <button type="button" onClick={() => handleDuplicateRow(evt.id)}>
                            <Copy className="h-3.5 w-3.5 text-[var(--muted)]" />
                          </button>
                          <button type="button" onClick={() => handleDeleteRow(evt.id)}>
                            <Trash2 className="h-3.5 w-3.5 text-[var(--muted)] hover:text-red-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="w-full space-y-4 overflow-y-auto border-t border-[var(--border)] p-6 lg:w-[440px] lg:border-t-0">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Eye className="h-4 w-4" />
            Preview
          </h2>

          {selectedEvent ? (
            <div className="space-y-4 text-xs">
              <div className="overflow-hidden rounded-lg border border-[var(--border)]">
                <Globe
                  width={400}
                  height={220}
                  globeImageUrl="https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
                  backgroundColor="rgba(248,250,252,0)"
                  pointsData={previewPoints}
                  pointLat="lat"
                  pointLng="long"
                  pointColor={() => '#ef4444'}
                  pointRadius={1.2}
                  arcsData={previewArcs}
                  arcStartLat="route_origin_lat"
                  arcStartLng="route_origin_long"
                  arcEndLat="route_dest_lat"
                  arcEndLng="route_dest_long"
                  arcColor={() => ['#ef4444', '#6366f1']}
                  arcDashAnimateTime={2000}
                />
              </div>

              <div className="rounded-lg border border-[var(--border)] p-4">
                <p className="font-semibold">
                  {selectedEvent.attacker} → {selectedEvent.victim}
                </p>
                <p className="mt-2 text-[var(--muted)]">{selectedEvent.impact_description}</p>
              </div>

              <div className="rounded-lg border border-[var(--border)] p-4">
                <p className="mb-2 font-medium">Event image</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleImageUpload(file);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--border)] py-3 text-[var(--muted)] hover:bg-[var(--accent-muted)]"
                >
                  <Upload className="h-4 w-4" />
                  {uploading ? 'Uploading…' : 'Upload to Supabase Storage'}
                </button>
                {selectedEvent.media_urls?.[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selectedEvent.media_urls[0]}
                    alt="Event"
                    className="mt-3 h-32 w-full rounded-lg object-cover"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-lg border border-[var(--border)] p-4">
                {(
                  [
                    ['route_origin_lat', 'Origin lat'],
                    ['route_origin_long', 'Origin lng'],
                    ['route_dest_lat', 'Dest lat'],
                    ['route_dest_long', 'Dest lng'],
                  ] as const
                ).map(([field, label]) => (
                  <div key={field}>
                    <label className="text-[var(--muted)]">{label}</label>
                    <input
                      value={String(selectedEvent[field] ?? '')}
                      onChange={(e) => handleCellEdit(selectedEventIndex, field, e.target.value)}
                      className="mt-1 w-full rounded border border-[var(--border)] p-1.5"
                    />
                  </div>
                ))}
                <div className="col-span-2">
                  <label className="text-[var(--muted)]">Tags (comma separated)</label>
                  <input
                    value={selectedEvent.tags?.join(', ') ?? ''}
                    onChange={(e) => handleCellEdit(selectedEventIndex, 'tags', e.target.value)}
                    className="mt-1 w-full rounded border border-[var(--border)] p-1.5"
                  />
                </div>
              </div>
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-[var(--muted)]">Select a row to preview</p>
          )}
        </div>
      </div>

      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6 backdrop-blur-sm">
          <div className="w-full max-w-xl space-y-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-lg">
            <h3 className="text-sm font-semibold">CSV import</h3>
            <p className="text-xs text-[var(--muted)]">
              Headers: timestamp, conflict_id, country, lat, long, attacker, victim, weapon_used,
              weapon_class, duration, deaths, wounded, civilianImpact, impact_description
            </p>
            <textarea
              value={csvInput}
              onChange={(e) => setCsvInput(e.target.value)}
              className="h-36 w-full rounded-lg border border-[var(--border)] p-3 text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCsvImport}
                className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs text-white"
              >
                Import rows
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
