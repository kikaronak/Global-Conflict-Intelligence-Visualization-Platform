'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Language, translations } from '../../lib/translations';
import { ShieldAlert, Crosshair, Play, RefreshCw, Zap, AlertTriangle, ShieldCheck } from 'lucide-react';

interface SimulatorProfile {
  attacker: string;
  weapon: string;
  speed: number; // Mach
  defender: string;
  system: string;
  successRate: number; // %
}

const profiles: SimulatorProfile[] = [
  { attacker: 'Iran', weapon: 'Fateh-110', speed: 3.5, defender: 'Israel', system: 'Iron Dome', successRate: 85 },
  { attacker: 'Russia', weapon: 'Iskander-M', speed: 5.9, defender: 'Ukraine', system: 'Patriot PAC-3', successRate: 70 },
  { attacker: 'Houthi (Yemen)', weapon: 'Shahed-136', speed: 0.15, defender: 'UAE', system: 'THAAD', successRate: 95 },
  { attacker: 'Russia', weapon: 'FAB-1500 UMPK', speed: 0.9, defender: 'Ukraine', system: 'Gepard Flakpanzer', successRate: 50 }
];

export default function AirspaceViolation({ lang }: { lang: Language }) {
  const t = translations[lang];
  const [selectedProfileIndex, setSelectedProfileIndex] = useState<number>(0);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simulationStep, setSimulationStep] = useState<number>(0); // 0: Idle, 1: Launched, 2: Intercepting, 3: Result
  const [simulationResult, setSimulationResult] = useState<'success' | 'fail' | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const profile = profiles[selectedProfileIndex];

  const addLog = (msg: string) => {
    setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleStartSimulation = () => {
    if (isSimulating) return;
    
    setIsSimulating(true);
    setSimulationStep(1);
    setLogs([]);
    setSimulationResult(null);

    addLog(`INITIATING AIRSPACE INTERCEPTION PROTOCOL...`);
    addLog(`TARGET VECTOR RESOLVED: INCOMING Attacker ${profile.attacker} ${profile.weapon} (MACH ${profile.speed})`);
    
    // Step 1: 1.5 seconds later, target launches
    timerRef.current = setTimeout(() => {
      setSimulationStep(2);
      addLog(`TACTICAL WARNING: Radar locks on target. Deploying interceptor shield: ${profile.system}`);
      
      // Step 2: 2 seconds later, interception point
      timerRef.current = setTimeout(() => {
        const rand = Math.random() * 100;
        const isSuccess = rand <= profile.successRate;
        setSimulationResult(isSuccess ? 'success' : 'fail');
        setSimulationStep(3);
        
        if (isSuccess) {
          addLog(`ALERT: Tamir/PAC missile intersection confirmed at Altitude 45,000ft.`);
          addLog(`TELEMETRY: Target neutralized. Debris dispersal analyzed.`);
        } else {
          addLog(`WARNING: Interception vector deflection. System missed!`);
          addLog(`CRITICAL: Air defense boundary breached. Impact reported at destination.`);
        }
        setIsSimulating(false);
      }, 2500);

    }, 1500);
  };

  const handleReset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsSimulating(false);
    setSimulationStep(0);
    setSimulationResult(null);
    setLogs([]);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans pb-10">
      
      {/* Settings Panel */}
      <div className="hud-panel p-5 rounded relative flex flex-col justify-between h-[450px]">
        <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
        
        <div className="space-y-4">
          <div className="text-xs font-hud text-cyan-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <ShieldAlert className="w-4 h-4 text-cyan-400" />
            <span>SIMULATION CONFIGURATOR</span>
          </div>

          <div className="space-y-3">
            <label className="block text-[10px] font-hud text-slate-500 uppercase">
              SELECT SCENARIO PROFILE
            </label>
            <div className="flex flex-col gap-2">
              {profiles.map((p, idx) => (
                <button
                  key={idx}
                  disabled={isSimulating}
                  onClick={() => setSelectedProfileIndex(idx)}
                  className={`w-full text-left p-2.5 rounded border text-xs font-mono transition-all flex items-center justify-between ${
                    selectedProfileIndex === idx
                      ? 'bg-cyan-500/10 border-cyan-400 text-cyan-400'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="font-hud text-[10px]">{p.attacker} ➔ {p.defender}</span>
                    <span className="text-[9px] text-slate-500 mt-0.5">{p.weapon} vs {p.system}</span>
                  </div>
                  <span className="text-[9px] font-bold bg-slate-950 px-1 rounded border border-slate-800 text-slate-400">
                    S_RATE: {p.successRate}%
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800/80 flex items-center gap-2">
          <button
            onClick={handleStartSimulation}
            disabled={isSimulating || simulationStep > 0}
            className="flex-1 bg-cyan-500/10 hover:bg-cyan-500/20 disabled:bg-slate-900 disabled:text-slate-600 disabled:border-slate-850 border border-cyan-500/30 text-cyan-400 py-2.5 rounded text-xs font-hud tracking-wider flex items-center justify-center gap-2 transition-all"
          >
            <Play className="w-4 h-4" />
            <span>LAUNCH SIMULATION</span>
          </button>
          <button
            onClick={handleReset}
            className="p-2.5 bg-slate-900 border border-slate-800 rounded hover:bg-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 transition-all"
            title="Reset Simulator"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* SVG Canvas Animation Visualizer */}
      <div className="hud-panel p-5 rounded relative lg:col-span-2 h-[450px] flex flex-col justify-between overflow-hidden">
        <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-cyan-400" />
        
        <div className="text-[10px] font-hud text-slate-500 uppercase tracking-wider flex items-center justify-between border-b border-slate-800 pb-2 z-10">
          <span>INTERCEPTION RADAR RADIAL MONITOR (2D VECTOR GRAPH)</span>
          <span className="text-cyan-400 animate-pulse">TELEMETRY_STREAM: OK</span>
        </div>

        {/* Vector SVG Animation Area */}
        <div className="flex-1 w-full relative flex items-center justify-center bg-slate-950/80 rounded border border-slate-900/60 my-3">
          {/* Radar grids */}
          <div className="absolute inset-0 grid-overlay opacity-30" />
          
          <svg className="w-full h-full" viewBox="0 0 500 250">
            {/* Origin (Attacker) Point */}
            <circle cx="50" cy="200" r="5" fill="#ef4444" />
            <text x="30" y="220" fill="#ef4444" className="text-[9px] font-hud font-bold">
              {profile.attacker.toUpperCase()} (LAUNCHPOINT)
            </text>

            {/* Target (Defender) Point */}
            <circle cx="450" cy="200" r="5" fill="#10b981" />
            <text x="400" y="220" fill="#10b981" className="text-[9px] font-hud font-bold">
              {profile.defender.toUpperCase()} (SHIELD)
            </text>

            {/* Target Vector Line */}
            {simulationStep >= 1 && (
              <path
                d="M 50 200 Q 250 80 450 200"
                fill="none"
                stroke="rgba(239, 68, 68, 0.25)"
                strokeWidth="1.5"
                strokeDasharray="4,4"
              />
            )}

            {/* Threat flying dot */}
            {simulationStep === 2 && (
              <circle cx="150" cy="130" r="4" fill="#ef4444">
                <animate attributeName="cx" from="50" to="250" dur="2.5s" repeatCount="indefinite" />
                <animate attributeName="cy" from="200" to="110" dur="2.5s" repeatCount="indefinite" />
              </circle>
            )}

            {/* Interceptor Vector Line */}
            {simulationStep >= 2 && (
              <path
                d="M 450 200 Q 350 110 250 110"
                fill="none"
                stroke="rgba(0, 240, 255, 0.25)"
                strokeWidth="1.5"
                strokeDasharray="4,4"
              />
            )}

            {/* Interceptor flying dot */}
            {simulationStep === 2 && (
              <circle cx="350" cy="140" r="4.5" fill="#00f0ff">
                <animate attributeName="cx" from="450" to="250" dur="2.5s" repeatCount="indefinite" />
                <animate attributeName="cy" from="200" to="110" dur="2.5s" repeatCount="indefinite" />
              </circle>
            )}

            {/* Explosion flash at interception point */}
            {simulationStep === 3 && simulationResult === 'success' && (
              <>
                <circle cx="250" cy="110" r="15" fill="rgba(0, 240, 255, 0.3)">
                  <animate attributeName="r" from="5" to="25" dur="0.8s" repeatCount="1" />
                  <animate attributeName="opacity" from="1" to="0" dur="0.8s" repeatCount="1" />
                </circle>
                <circle cx="250" cy="110" r="4" fill="#fff" />
                <text x="220" y="85" fill="#00f0ff" className="text-[10px] font-hud font-bold animate-pulse">
                  {t.interceptionAlert}
                </text>
              </>
            )}

            {/* Deflection penetration fail point */}
            {simulationStep === 3 && simulationResult === 'fail' && (
              <>
                <circle cx="450" cy="200" r="20" fill="rgba(239, 68, 68, 0.4)">
                  <animate attributeName="r" from="5" to="30" dur="0.8s" repeatCount="1" />
                  <animate attributeName="opacity" from="1" to="0" dur="0.8s" repeatCount="1" />
                </circle>
                <circle cx="450" cy="200" r="5" fill="#ef4444" />
                <text x="360" y="170" fill="#ef4444" className="text-[10px] font-hud font-bold animate-pulse">
                  {t.interceptionFailed}
                </text>
              </>
            )}
          </svg>
        </div>

        {/* Real-time Logger Terminal at bottom */}
        <div className="h-28 bg-[#020508] border border-slate-900 rounded p-2.5 font-mono text-[9px] text-slate-400 overflow-y-auto space-y-1">
          {logs.length > 0 ? (
            logs.map((log, idx) => (
              <div key={idx} className={log.includes('CRITICAL') ? 'text-red-400 font-bold' : log.includes('ALERT') ? 'text-cyan-400 font-bold' : ''}>
                {log}
              </div>
            ))
          ) : (
            <div className="text-slate-600 italic">SYSTEM IDLE. AWAITING TELEMETRY LAUNCH INPUT...</div>
          )}
        </div>

      </div>

    </div>
  );
}
