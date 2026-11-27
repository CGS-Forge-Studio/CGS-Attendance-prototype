'use client';

import React from 'react';
import Link from 'next/link';
import { ClipboardCheck, BarChart3, ArrowLeftRight, Sparkles } from 'lucide-react';

interface AppShellProps {
  activeNav: 'attendance' | 'analytics';
  teacherName?: string;
  classLabel?: string;
  onSwitchPortal?: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeNav,
  teacherName = 'Swarnamugi Mam',
  classLabel = 'Class 11-C',
  onSwitchPortal,
  children,
}) => {
  const initials = teacherName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface">
      {/* Persistent Charcoal Sidebar Navigation (Desktop) */}
      <aside className="hidden lg:flex w-60 shrink-0 min-h-screen sticky top-0 h-screen bg-brand-charcoal text-on-brand-charcoal p-gutter-xl flex-col justify-between">
        <div className="flex flex-col gap-gutter-2xl">
          {/* Org Brand Mark */}
          <div className="flex items-center gap-gutter-md px-gutter-sm">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-lavender text-on-brand-lavender shrink-0">
              <Sparkles size={18} strokeWidth={2.2} />
            </span>
            <div className="flex flex-col">
              <span className="font-headline text-[18px] font-semibold leading-tight tracking-[-0.2px]">
                CGS Hub
              </span>
              <span className="font-mono text-[11px] opacity-70">Attendance</span>
            </div>
          </div>

          {/* Primary Nav Links */}
          <nav aria-label="Primary web navigation" className="flex flex-col gap-gutter-sm">
            <Link
              href="/"
              aria-current={activeNav === 'attendance' ? 'page' : undefined}
              className={`flex items-center gap-gutter-md px-gutter-lg py-gutter-md rounded-full text-sm font-semibold transition-colors duration-state-change ${
                activeNav === 'attendance'
                  ? 'bg-brand-lavender text-on-brand-lavender'
                  : 'text-on-brand-charcoal hover:bg-light-surface-container-highest hover:text-light-on-surface'
              }`}
            >
              <ClipboardCheck size={18} />
              <span>Attendance</span>
            </Link>

            <Link
              href="/analytics"
              aria-current={activeNav === 'analytics' ? 'page' : undefined}
              className={`flex items-center gap-gutter-md px-gutter-lg py-gutter-md rounded-full text-sm font-semibold transition-colors duration-state-change ${
                activeNav === 'analytics'
                  ? 'bg-brand-lavender text-on-brand-lavender'
                  : 'text-on-brand-charcoal hover:bg-light-surface-container-highest hover:text-light-on-surface'
              }`}
            >
              <BarChart3 size={18} />
              <span>Analytics</span>
            </Link>

            {onSwitchPortal && (
              <button
                type="button"
                onClick={onSwitchPortal}
                className="flex items-center gap-gutter-md px-gutter-lg py-gutter-md rounded-full text-sm font-semibold text-on-brand-charcoal hover:bg-light-surface-container-highest hover:text-light-on-surface transition-colors duration-state-change text-left"
              >
                <ArrowLeftRight size={18} />
                <span>Class Portal</span>
              </button>
            )}
          </nav>
        </div>

        {/* Signed-in Teacher Footer */}
        <div className="flex items-center gap-gutter-md px-gutter-sm pt-gutter-xl border-t border-light-outline-variant/20">
          <div className="w-10 h-10 rounded-full bg-brand-lavender text-on-brand-lavender font-headline font-semibold text-sm flex items-center justify-center shrink-0">
            {initials || 'SM'}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold truncate">{teacherName}</span>
            <span className="text-[11px] font-medium opacity-75 truncate">{classLabel}</span>
          </div>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex-1 min-w-0 px-page-margin-mobile lg:px-page-margin-web py-gutter-xl lg:py-gutter-2xl pb-28 lg:pb-gutter-2xl">
        <div className="max-w-[1200px] mx-auto flex flex-col gap-gutter-xl">
          {children}
        </div>
      </div>

      {/* Floating Charcoal Bottom Navigation (Mobile) */}
      <nav
        aria-label="Primary mobile navigation"
        className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-40px)] max-w-[350px] z-30 rounded-full bg-brand-charcoal text-on-brand-charcoal p-gutter-sm grid grid-cols-3 gap-gutter-xs shadow-ambient"
      >
        <Link
          href="/"
          aria-current={activeNav === 'attendance' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center py-gutter-sm rounded-full transition-colors duration-state-change ${
            activeNav === 'attendance'
              ? 'bg-brand-lavender text-on-brand-lavender'
              : 'text-on-brand-charcoal hover:bg-light-surface-container-highest hover:text-light-on-surface'
          }`}
        >
          <ClipboardCheck size={18} />
          <span className="text-[11px] font-medium mt-0.5">Attendance</span>
        </Link>

        <Link
          href="/analytics"
          aria-current={activeNav === 'analytics' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center py-gutter-sm rounded-full transition-colors duration-state-change ${
            activeNav === 'analytics'
              ? 'bg-brand-lavender text-on-brand-lavender'
              : 'text-on-brand-charcoal hover:bg-light-surface-container-highest hover:text-light-on-surface'
          }`}
        >
          <BarChart3 size={18} />
          <span className="text-[11px] font-medium mt-0.5">Analytics</span>
        </Link>

        {onSwitchPortal ? (
          <button
            type="button"
            onClick={onSwitchPortal}
            className="flex flex-col items-center justify-center py-gutter-sm rounded-full text-on-brand-charcoal hover:bg-light-surface-container-highest hover:text-light-on-surface transition-colors duration-state-change"
          >
            <ArrowLeftRight size={18} />
            <span className="text-[11px] font-medium mt-0.5">Portal</span>
          </button>
        ) : (
          <Link
            href="/"
            className="flex flex-col items-center justify-center py-gutter-sm rounded-full text-on-brand-charcoal hover:bg-light-surface-container-highest hover:text-light-on-surface transition-colors duration-state-change"
          >
            <ArrowLeftRight size={18} />
            <span className="text-[11px] font-medium mt-0.5">Portal</span>
          </Link>
        )}
      </nav>
    </div>
  );
};
