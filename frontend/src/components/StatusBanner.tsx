'use client';

import React from 'react';
import { CheckCircle2, CalendarOff } from 'lucide-react';

interface StatusBannerProps {
  isHoliday?: boolean;
}

export const StatusBanner: React.FC<StatusBannerProps> = ({ isHoliday = false }) => {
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
    <div className="rounded-xl p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md bg-brand-lavender text-on-brand-lavender">
      <div className="flex items-center gap-gutter-md">
        <div className="w-10 h-10 rounded-full bg-light-surface-container-lowest text-success flex items-center justify-center shrink-0">
          <CheckCircle2 size={20} />
        </div>
        <div>
          <h3 className="font-headline text-base font-semibold leading-tight">
            Submission open
          </h3>
          <p className="text-xs sm:text-sm opacity-90 mt-0.5">
            Mark student statuses and submit to save to Central Memory.
          </p>
        </div>
      </div>

      <span className="bg-light-surface-container-lowest text-light-on-surface px-gutter-md py-gutter-xs rounded-full text-xs font-semibold">
        Active
      </span>
    </div>
  );
};
