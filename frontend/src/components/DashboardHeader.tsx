'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { BarChart3, Clock, RotateCcw, X, Calendar } from 'lucide-react';
import { SimulatedTime } from '../types/attendance';

interface DashboardHeaderProps {
  availableDates: Date[];
  selectedDateStr: string;
  onSelectDate: (dateStr: string) => void;
  isDayPending: (dateStr: string) => boolean;
  formatDate: (date: Date) => string;
  simulatedTime?: SimulatedTime;
  isPastCutoff?: boolean;
  isSimulationActive?: boolean;
  onSetTime?: (time: SimulatedTime) => void;
  onResetToLive?: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  availableDates,
  selectedDateStr,
  onSelectDate,
  isDayPending,
  formatDate,
  simulatedTime = { hours: 9, minutes: 30 },
  isPastCutoff = false,
  isSimulationActive = false,
  onSetTime,
  onResetToLive,
}) => {
  const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsTimeDropdownOpen(false);
      }
    };

    if (isTimeDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isTimeDropdownOpen]);

  const formattedTime = `${String(simulatedTime.hours).padStart(2, '0')}:${String(simulatedTime.minutes).padStart(2, '0')}`;

  return (
    <header className="flex flex-col gap-gutter-lg">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[42px] tracking-[-0.4px] lg:tracking-[-0.5px] font-semibold text-light-on-surface">
            Class 11-C attendance
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant">
            Daily roll call and 09:45 AM cutoff tracker
          </p>
        </div>

        {/* Action Pills & Time Controller */}
        <div className="flex items-center gap-gutter-sm relative" ref={dropdownRef}>
          <Link
            href="/analytics"
            className="inline-flex items-center gap-gutter-xs rounded-full bg-brand-stone text-on-brand-stone px-gutter-lg py-gutter-sm text-xs font-semibold transition-colors duration-state-change hover:bg-light-surface-container-high"
            title="Attendance Performance & Analytics"
          >
            <BarChart3 size={15} className="text-light-primary" />
            <span className="hidden sm:inline">Analytics</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsTimeDropdownOpen((prev) => !prev)}
            aria-label="Time Controller"
            className={`inline-flex items-center gap-gutter-sm rounded-full px-gutter-lg py-gutter-sm text-xs font-semibold transition-colors duration-state-change ${
              isTimeDropdownOpen
                ? 'bg-brand-lavender text-on-brand-lavender'
                : 'bg-brand-charcoal text-on-brand-charcoal hover:bg-light-primary'
            }`}
            title={`Time: ${formattedTime} (${isPastCutoff ? 'Locked' : 'Open'})`}
          >
            <Clock size={14} />
            <span className="font-mono tabular-nums">{formattedTime}</span>
            <span
              className={`w-2 h-2 rounded-full ${
                isSimulationActive
                  ? 'bg-warning'
                  : isPastCutoff
                  ? 'bg-brand-coral'
                  : 'bg-success'
              }`}
            />
          </button>

          {/* Time Controller Popover */}
          {isTimeDropdownOpen && (
            <div className="absolute right-0 top-12 z-50 w-72 bg-light-surface-container-lowest rounded-xl shadow-ambient border border-light-outline-variant/40 p-gutter-lg">
              <div className="flex items-center justify-between mb-gutter-md pb-gutter-sm border-b border-light-outline-variant/30">
                <div className="flex items-center gap-gutter-xs">
                  <Clock size={15} className="text-light-primary" />
                  <span className="text-xs font-semibold text-light-on-surface">Time control</span>
                </div>
                <div className="flex items-center gap-gutter-sm">
                  <span
                    className={`text-[11px] font-semibold px-gutter-sm py-0.5 rounded-full ${
                      isPastCutoff
                        ? 'bg-brand-coral text-on-brand-coral'
                        : 'bg-success text-on-success'
                    }`}
                  >
                    {isPastCutoff ? 'Locked' : 'Open'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsTimeDropdownOpen(false)}
                    className="text-light-on-surface-variant hover:text-light-on-surface p-0.5 rounded-full"
                    aria-label="Close"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              <div className="bg-brand-stone p-gutter-md rounded-DEFAULT mb-gutter-md flex items-center justify-between">
                <span className="text-xs text-light-on-surface-variant font-medium">Active time</span>
                <span className="text-sm font-mono font-semibold tabular-nums text-light-on-surface">
                  {formattedTime}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-gutter-xs mb-gutter-sm">
                <button
                  type="button"
                  onClick={() => onResetToLive?.()}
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
                  onClick={() => onSetTime?.({ hours: 9, minutes: 30 })}
                  className={`py-gutter-sm px-gutter-xs rounded-full text-xs font-semibold transition-colors duration-state-change tabular-nums ${
                    isSimulationActive && !isPastCutoff
                      ? 'bg-brand-lavender text-on-brand-lavender'
                      : 'bg-brand-stone text-on-brand-stone hover:bg-light-surface-container-high'
                  }`}
                >
                  09:30
                </button>
                <button
                  type="button"
                  onClick={() => onSetTime?.({ hours: 10, minutes: 0 })}
                  className={`py-gutter-sm px-gutter-xs rounded-full text-xs font-semibold transition-colors duration-state-change tabular-nums ${
                    isSimulationActive && isPastCutoff
                      ? 'bg-brand-coral text-on-brand-coral'
                      : 'bg-brand-stone text-on-brand-stone hover:bg-light-surface-container-high'
                  }`}
                >
                  10:00
                </button>
              </div>

              <p className="text-[11px] text-light-on-surface-variant leading-snug">
                {!isSimulationActive
                  ? 'Synced with live clock. Switch to 10:00 to test the 09:45 AM lock.'
                  : 'Simulation active. Click Live to revert to real-world time.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* High-Contrast Charcoal Week Strip */}
      <nav
        aria-label="Working days"
        className="rounded-xl bg-brand-charcoal text-on-brand-charcoal p-gutter-sm flex sm:grid sm:grid-cols-7 gap-gutter-xs overflow-x-auto scrollbar-hide"
      >
        {availableDates.map((date) => {
          const dateStr = formatDate(date);
          const isSelected = selectedDateStr === dateStr;
          const pending = isDayPending(dateStr);

          return (
            <button
              key={dateStr}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectDate(dateStr)}
              className={`relative flex flex-col items-center justify-center min-w-[56px] flex-1 py-gutter-sm px-gutter-sm rounded-DEFAULT transition-colors duration-state-change select-none ${
                isSelected
                  ? 'bg-brand-lavender text-on-brand-lavender'
                  : 'text-on-brand-charcoal hover:bg-light-surface-container-highest hover:text-light-on-surface'
              }`}
            >
              <span
                className={`text-[11px] font-medium ${
                  isSelected ? 'opacity-100' : 'opacity-70'
                }`}
              >
                {date.toLocaleDateString('en-US', { weekday: 'short' })}
              </span>
              <span className="font-headline text-base font-semibold tabular-nums mt-0.5">
                {date.getDate()}
              </span>

              {pending && (
                <span
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-coral"
                  title="Attendance pending"
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
