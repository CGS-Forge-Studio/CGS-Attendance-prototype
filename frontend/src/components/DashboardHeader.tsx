'use client';

import React from 'react';
import Link from 'next/link';
import { BarChart3, LogOut } from 'lucide-react';

interface DashboardHeaderProps {
  availableDates: Date[];
  selectedDateStr: string;
  onSelectDate: (dateStr: string) => void;
  isDayPending: (dateStr: string) => boolean;
  formatDate: (date: Date) => string;
  onSignOut?: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  availableDates,
  selectedDateStr,
  onSelectDate,
  isDayPending,
  formatDate,
  onSignOut,
}) => {
  return (
    <header className="flex flex-col gap-gutter-lg">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[42px] tracking-[-0.4px] lg:tracking-[-0.5px] font-semibold text-light-on-surface">
            Class 11-C attendance
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant">
            Daily digital attendance register
          </p>
        </div>

        {/* Action Pills */}
        <div className="flex items-center gap-gutter-sm">
          <Link
            href="/analytics"
            className="inline-flex items-center gap-gutter-xs rounded-full bg-brand-stone text-on-brand-stone px-gutter-lg py-gutter-sm text-xs font-semibold transition-colors duration-state-change hover:bg-light-surface-container-high"
            title="Attendance Performance & Analytics"
          >
            <BarChart3 size={15} className="text-light-primary" />
            <span>Analytics</span>
          </Link>

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-gutter-xs rounded-full bg-brand-charcoal text-on-brand-charcoal px-gutter-lg py-gutter-sm text-xs font-semibold transition-colors duration-state-change hover:bg-brand-coral hover:text-on-brand-coral"
            >
              <LogOut size={14} />
              <span>Sign out</span>
            </button>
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
