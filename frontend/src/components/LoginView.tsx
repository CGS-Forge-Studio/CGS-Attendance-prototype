'use client';

import React from 'react';
import { Sparkles, ArrowRight, Users, TrendingUp, Check } from 'lucide-react';
import { ClassDetails } from '../types/attendance';

interface LoginViewProps {
  classDetails: ClassDetails;
  onLogin: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ classDetails, onLogin }) => {
  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center px-page-margin-mobile py-gutter-2xl">
      <div className="max-w-md w-full flex flex-col gap-gutter-lg">
        {/* Top Brand Pill */}
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-gutter-sm rounded-full bg-brand-charcoal text-on-brand-charcoal px-gutter-lg py-gutter-sm">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-brand-lavender text-on-brand-lavender">
              <Sparkles size={13} />
            </span>
            <span className="font-headline text-sm font-semibold tracking-tight">CGS Attendance</span>
          </div>
          <span className="font-mono text-xs bg-brand-stone text-on-brand-stone px-gutter-md py-gutter-xs rounded-full">
            Teacher Portal
          </span>
        </div>

        {/* Featured Lavender Class Card */}
        <div className="rounded-2xl bg-brand-lavender text-on-brand-lavender p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-md">
            <span className="text-xs font-semibold bg-light-surface-container-lowest text-light-on-surface px-gutter-md py-gutter-xs rounded-full">
              Assigned Class
            </span>
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-brand-charcoal text-on-brand-charcoal">
              <Check size={14} />
            </span>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-[36px] leading-[42px] tracking-[-0.5px] font-semibold tabular-nums">
              Class {classDetails.name}-{classDetails.section}
            </h1>
            <p className="font-body text-sm opacity-90">
              {classDetails.teacherName
                ? `Class teacher: ${classDetails.teacherName}`
                : 'Daily digital attendance register'}
            </p>
          </div>
        </div>

        {/* Warm Stone Metrics Card */}
        <div className="rounded-2xl bg-brand-stone text-on-brand-stone p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="grid grid-cols-2 gap-gutter-md">
            <div className="rounded-xl bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between text-light-on-surface-variant">
                <span className="text-xs font-semibold">Strength</span>
                <Users size={15} className="text-light-primary" />
              </div>
              <span className="font-headline text-[32px] leading-[38px] tracking-[-0.5px] font-semibold tabular-nums text-light-on-surface">
                {classDetails.strength}
              </span>
            </div>

            <div className="rounded-xl bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between text-light-on-surface-variant">
                <span className="text-xs font-semibold">Avg. present</span>
                <TrendingUp size={15} className="text-success" />
              </div>
              <span className="font-headline text-[32px] leading-[38px] tracking-[-0.5px] font-semibold tabular-nums text-light-on-surface">
                {classDetails.avgAttendance}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogin}
            className="w-full rounded-full bg-brand-charcoal text-on-brand-charcoal px-gutter-xl py-gutter-lg font-label text-sm font-semibold flex items-center justify-center gap-gutter-sm transition-colors duration-state-change hover:bg-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span>Open attendance register</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
