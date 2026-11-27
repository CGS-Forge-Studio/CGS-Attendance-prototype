'use client';

import React from 'react';
import { Settings, RotateCcw } from 'lucide-react';
import { SimulatedTime } from '../types/attendance';

interface TimeSimulatorProps {
  simulatedTime: SimulatedTime;
  isPastCutoff: boolean;
  isSimulationActive: boolean;
  onSetTime: (time: SimulatedTime) => void;
  onResetToLive: () => void;
}

export const TimeSimulator: React.FC<TimeSimulatorProps> = ({
  simulatedTime,
  isPastCutoff,
  isSimulationActive,
  onSetTime,
  onResetToLive,
}) => {
  const formattedTime = `${String(simulatedTime.hours).padStart(2, '0')}:${String(simulatedTime.minutes).padStart(2, '0')}`;

  return (
    <div className="fixed bottom-4 right-4 bg-light-surface-container-lowest p-gutter-lg rounded-xl shadow-ambient border border-light-outline-variant/40 z-50 w-80">
      <div className="flex items-center justify-between mb-gutter-sm">
        <h4 className="text-xs font-semibold text-light-on-surface flex items-center gap-1.5">
          <Settings size={14} className="text-light-primary" />
          <span className="font-mono tabular-nums">Time ({formattedTime})</span>
        </h4>
        <span
          className={`text-[11px] font-semibold px-gutter-sm py-0.5 rounded-full ${
            isPastCutoff ? 'bg-brand-coral text-on-brand-coral' : 'bg-success text-on-success'
          }`}
        >
          {isPastCutoff ? 'Locked' : 'Open'}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-gutter-xs mb-gutter-sm">
        <button
          type="button"
          onClick={onResetToLive}
          className={`py-gutter-sm px-gutter-xs rounded-full text-xs font-semibold transition-colors duration-state-change flex items-center justify-center gap-1 ${
            !isSimulationActive
              ? 'bg-brand-charcoal text-on-brand-charcoal'
              : 'bg-brand-stone text-on-brand-stone hover:bg-light-surface-container-high'
          }`}
        >
          <RotateCcw size={11} /> Live
        </button>
        <button
          type="button"
          onClick={() => onSetTime({ hours: 9, minutes: 30 })}
          className={`py-gutter-sm px-gutter-xs rounded-full text-xs font-semibold transition-colors duration-state-change tabular-nums ${
            isSimulationActive && !isPastCutoff
              ? 'bg-brand-lavender text-on-brand-lavender'
              : 'bg-brand-stone text-on-brand-stone hover:bg-light-surface-container-high'
          }`}
        >
          09:30 AM
        </button>
        <button
          type="button"
          onClick={() => onSetTime({ hours: 10, minutes: 0 })}
          className={`py-gutter-sm px-gutter-xs rounded-full text-xs font-semibold transition-colors duration-state-change tabular-nums ${
            isSimulationActive && isPastCutoff
              ? 'bg-brand-coral text-on-brand-coral'
              : 'bg-brand-stone text-on-brand-stone hover:bg-light-surface-container-high'
          }`}
        >
          10:00 AM
        </button>
      </div>

      <p className="text-[11px] text-light-on-surface-variant leading-snug">
        {!isSimulationActive
          ? 'Synced to live clock. Click 09:30 or 10:00 to test the 09:45 AM cutoff.'
          : 'Simulation active. Click Live to return to real-world time.'}
      </p>
    </div>
  );
};
