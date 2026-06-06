'use client';

import React, { useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Info } from 'lucide-react';
import { Language, translations } from '../../lib/translations';

interface TimelineSliderProps {
  dates: string[]; // List of unique ISO date strings (YYYY-MM-DD)
  selectedDateIndex: number;
  onSelectDateIndex: (index: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  lang: Language;
}

export default function TimelineSlider({
  dates,
  selectedDateIndex,
  onSelectDateIndex,
  isPlaying,
  onTogglePlay,
  lang,
}: TimelineSliderProps) {
  const t = translations[lang];
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const indexRef = useRef(selectedDateIndex);

  useEffect(() => {
    indexRef.current = selectedDateIndex;
  }, [selectedDateIndex]);

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        const next =
          indexRef.current >= dates.length - 1 ? 0 : indexRef.current + 1;
        onSelectDateIndex(next);
      }, 2500);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, dates, onSelectDateIndex]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSelectDateIndex(parseInt(e.target.value, 10));
  };

  const currentFormattedDate = () => {
    if (!dates[selectedDateIndex]) return 'N/A';
    const dateObj = new Date(dates[selectedDateIndex]);
    return dateObj.toLocaleDateString(lang === 'en' ? 'en-US' : 'uk-UA', {
      weekday: 'short',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleStepPrev = () => {
    if (selectedDateIndex > 0) {
      onSelectDateIndex(selectedDateIndex - 1);
    } else {
      onSelectDateIndex(dates.length - 1); // Loop to end
    }
  };

  const handleStepNext = () => {
    if (selectedDateIndex < dates.length - 1) {
      onSelectDateIndex(selectedDateIndex + 1);
    } else {
      onSelectDateIndex(0); // Loop to start
    }
  };

  if (dates.length === 0) return null;

  return (
    <div className="sticky top-0 z-40 w-full border-b border-[var(--border)] bg-[var(--card)] px-6 py-4 backdrop-blur">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Playback Controls Panel */}
        <div className="flex items-center gap-3">
          <button
            onClick={onTogglePlay}
            className={`p-2.5 rounded border transition-all flex items-center justify-center font-hud text-xs tracking-wider gap-1.5 ${
              isPlaying
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-400 hover:bg-amber-500/20'
                : 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/20'
            }`}
            title={isPlaying ? t.pause : t.play}
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                <span>{t.pause}</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-cyan-400/20" />
                <span>{t.play}</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded p-1">
            <button
              onClick={handleStepPrev}
              className="p-1.5 rounded text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition-colors"
              title="Previous Day"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              onClick={handleStepNext}
              className="p-1.5 rounded text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition-colors"
              title="Next Day"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col ml-2 font-mono">
            <div className="text-[9px] text-cyan-500/60 font-hud tracking-widest uppercase">
              {t.dateSelector}
            </div>
            <div className="text-sm font-semibold text-slate-200 glow-text-cyan">
              {currentFormattedDate()}
            </div>
          </div>
        </div>

        {/* Dynamic Timeline Slider Track */}
        <div className="flex-1 flex flex-col gap-1.5 w-full">
          <div className="relative w-full">
            <input
              type="range"
              min={0}
              max={dates.length - 1}
              value={selectedDateIndex}
              onChange={handleSliderChange}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-none"
            />
            {/* Tick Marks for Days */}
            <div className="w-full flex justify-between px-1 mt-1 text-[8px] font-mono text-slate-600 select-none">
              {dates.map((date, index) => {
                const dateObj = new Date(date);
                const displayLabel = dateObj.toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                });
                const isSelected = index === selectedDateIndex;
                return (
                  <span
                    key={date}
                    onClick={() => onSelectDateIndex(index)}
                    className={`cursor-pointer transition-all ${
                      isSelected
                        ? 'text-cyan-400 font-bold scale-110'
                        : 'hover:text-slate-400'
                    }`}
                  >
                    {displayLabel}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tactical Info Badge */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded bg-slate-900/80 border border-slate-800/80 font-mono text-[10px] text-cyan-400/80">
          <Info className="w-3.5 h-3.5 text-cyan-500" />
          <span>DRAG TRACKER OR HIT AUTOPLAY TO OBSERVE CHRONOLOGICAL PATTERNS</span>
        </div>

      </div>
    </div>
  );
}
