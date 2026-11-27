'use client';

import React from 'react';
import { Clock, AlertCircle, PlayCircle, CalendarOff } from 'lucide-react';

interface StatusBannerProps {
  isPastCutoff: boolean;
  isHoliday?: boolean;
  currentTimeFormatted?: string;
  isSimulated?: boolean;
  onUnlockSimulation?: () => void;
}

export const StatusBanner: React.FC<StatusBannerProps> = ({
  isPastCutoff,
  isHoliday = false,
  currentTimeFormatted,
  isSimulated,
  onUnlockSimulation,
}) => {
  if (isHoliday) {
    return (
      <div className="rounded-xl bg-brand-stone text-on-brand-stone p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <div className="w-10 h-10 rounded-full bg-light-surface-container-lowest text-warning flex items-center justify-center shrink-0">
            <CalendarOff size={20} />
          </div>
          <div>
            <h3 className="font-headline text-base font-semibold leading-tight">
              School closed / Holiday
            </h3>
            <p className="text-xs sm:text-sm text-light-on-surface-variant mt-0.5">
              Non-instructional day — attendance submission is disabled.
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold px-gutter-md py-gutter-xs rounded-full bg-warning text-on-warning">
          Off day
        </span>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md transition-colors duration-state-change ${
        isPastCutoff
          ? 'bg-brand-coral text-on-brand-coral'
          : 'bg-brand-lavender text-on-brand-lavender'
      }`}
    >
      <div className="flex items-center gap-gutter-md">
        <div className="w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface flex items-center justify-center shrink-0">
          {isPastCutoff ? (
            <AlertCircle size={20} className="text-brand-coral" />
          ) : (
            <Clock size={20} className="text-light-primary" />
          )}
        </div>
        <div>
          <h3 className="font-headline text-base font-semibold leading-tight">
            {isPastCutoff ? 'Attendance locked' : 'Submission open'}
          </h3>
          <p className="text-xs sm:text-sm opacity-90 mt-0.5">
            {isPastCutoff
              ? 'The 09:45 AM deadline has passed for today.'
              : 'Daily cutoff is 09:45 AM. Submit attendance on time.'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-gutter-sm">
        {isPastCutoff && onUnlockSimulation && (
          <button
            type="button"
            onClick={onUnlockSimulation}
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full text-xs font-semibold bg-brand-charcoal text-on-brand-charcoal hover:bg-light-primary transition-colors duration-state-change"
            title="Set simulated time to 09:30 AM to test attendance submission"
          >
            <PlayCircle size={14} /> Test 09:30 AM
          </button>
        )}

        {currentTimeFormatted && (
          <span className="inline-flex items-center gap-gutter-xs bg-light-surface-container-lowest text-light-on-surface px-gutter-md py-gutter-xs rounded-full text-xs font-mono font-semibold tabular-nums">
            <span>{currentTimeFormatted}</span>
            <span className="text-[11px] font-body font-medium text-light-on-surface-variant">
              {isSimulated ? 'Sim' : 'Live'}
            </span>
          </span>
        )}
      </div>
    </div>
  );
};
