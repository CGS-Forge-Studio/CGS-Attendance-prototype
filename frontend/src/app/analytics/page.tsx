'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  TrendingUp,
  Award,
  CalendarCheck,
  Users,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { apiService, ClassAnalytics } from '../../services/api';

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<ClassAnalytics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getClassAnalytics('11-C');
      setAnalytics(data);
    } catch (err: unknown) {
      console.error('[Analytics] Fetch error:', err);
      const msg = err instanceof Error ? err.message : 'Failed to load attendance analytics.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const formatDateDisplay = (dateStr: string): string => {
    try {
      const d = new Date(dateStr + (dateStr.includes('T') ? '' : 'T00:00:00.000Z'));
      return d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const getRateBadge = (rate: number) => {
    if (rate >= 90) {
      return (
        <span className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full text-xs font-semibold tabular-nums bg-success text-on-success">
          {rate}%
        </span>
      );
    }
    if (rate >= 75) {
      return (
        <span className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full text-xs font-semibold tabular-nums bg-warning text-on-warning">
          {rate}%
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full text-xs font-semibold tabular-nums bg-brand-coral text-on-brand-coral">
        {rate}%
      </span>
    );
  };

  return (
    <AppShell activeNav="analytics">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[42px] tracking-[-0.4px] lg:tracking-[-0.5px] font-semibold text-light-on-surface">
            Class 11-C analytics
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant">
            Turnout trends and recorded session history
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-gutter-xs rounded-full bg-brand-stone text-on-brand-stone px-gutter-lg py-gutter-sm text-xs font-semibold hover:bg-light-surface-container-high transition-colors duration-state-change"
          >
            <ArrowLeft size={14} />
            <span>Back to register</span>
          </Link>

          <button
            type="button"
            onClick={fetchAnalytics}
            disabled={loading}
            className="inline-flex items-center gap-gutter-xs rounded-full bg-brand-charcoal text-on-brand-charcoal px-gutter-lg py-gutter-sm text-xs font-semibold hover:bg-light-primary transition-colors duration-state-change disabled:opacity-50"
            title="Refresh Analytics"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      {/* Loading State */}
      {loading && (
        <div className="space-y-gutter-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-light-surface-container-lowest p-gutter-xl rounded-xl animate-pulse">
                <div className="h-4 bg-brand-stone rounded w-2/3 mb-3" />
                <div className="h-9 bg-brand-stone rounded w-1/2" />
              </div>
            ))}
          </div>
          <div className="bg-brand-stone p-gutter-xl rounded-2xl animate-pulse">
            <div className="h-6 bg-light-surface-container-highest rounded w-1/4 mb-4" />
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 bg-light-surface-container-lowest rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-2xl bg-brand-coral text-on-brand-coral p-gutter-xl text-center max-w-md mx-auto my-gutter-xl">
          <AlertCircle size={32} className="mx-auto mb-gutter-sm" />
          <h3 className="font-headline text-lg font-semibold mb-1">Could not load analytics</h3>
          <p className="text-xs opacity-90 mb-gutter-lg">{error}</p>
          <button
            type="button"
            onClick={fetchAnalytics}
            className="px-gutter-xl py-gutter-sm bg-brand-charcoal text-on-brand-charcoal text-xs font-semibold rounded-full hover:bg-light-primary transition-colors duration-state-change"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loaded State */}
      {!loading && !error && analytics && (
        <div className="flex flex-col gap-gutter-xl">
          {/* KPI Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            {/* Avg Attendance (Featured Lavender) */}
            <div className="rounded-xl bg-brand-lavender text-on-brand-lavender p-gutter-xl flex flex-col justify-between gap-gutter-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Avg attendance</span>
                <span className="w-8 h-8 rounded-full bg-light-surface-container-lowest text-light-primary flex items-center justify-center">
                  <TrendingUp size={16} />
                </span>
              </div>
              <div>
                <span className="font-headline text-[32px] leading-[38px] lg:text-[40px] lg:leading-[46px] tracking-[-0.75px] font-semibold tabular-nums">
                  {analytics.avgAttendanceRate}%
                </span>
                <p className="text-xs opacity-85 mt-1">Across all recorded sessions</p>
              </div>
            </div>

            {/* Monthly Peak */}
            <div className="rounded-xl bg-light-surface-container-lowest p-gutter-xl flex flex-col justify-between gap-gutter-md">
              <div className="flex items-center justify-between text-light-on-surface-variant">
                <span className="text-xs font-semibold">Monthly peak</span>
                <span className="w-8 h-8 rounded-full bg-brand-stone text-success flex items-center justify-center">
                  <Award size={16} />
                </span>
              </div>
              <div>
                <span className="font-headline text-[32px] leading-[38px] lg:text-[40px] lg:leading-[46px] tracking-[-0.75px] font-semibold tabular-nums text-light-on-surface">
                  {analytics.highestThisMonth ? `${analytics.highestThisMonth.rate}%` : 'N/A'}
                </span>
                <p className="text-xs text-light-on-surface-variant mt-1 truncate">
                  {analytics.highestThisMonth
                    ? `${analytics.highestThisMonth.presentCount} present on ${analytics.highestThisMonth.date.slice(5)}`
                    : 'No sessions this month'}
                </p>
              </div>
            </div>

            {/* Recorded Sessions */}
            <div className="rounded-xl bg-light-surface-container-lowest p-gutter-xl flex flex-col justify-between gap-gutter-md">
              <div className="flex items-center justify-between text-light-on-surface-variant">
                <span className="text-xs font-semibold">Recorded sessions</span>
                <span className="w-8 h-8 rounded-full bg-brand-stone text-light-primary flex items-center justify-center">
                  <CalendarCheck size={16} />
                </span>
              </div>
              <div>
                <span className="font-headline text-[32px] leading-[38px] lg:text-[40px] lg:leading-[46px] tracking-[-0.75px] font-semibold tabular-nums text-light-on-surface">
                  {analytics.totalSessions}
                </span>
                <p className="text-xs text-light-on-surface-variant mt-1">Total attendance days</p>
              </div>
            </div>

            {/* Total Strength */}
            <div className="rounded-xl bg-light-surface-container-lowest p-gutter-xl flex flex-col justify-between gap-gutter-md">
              <div className="flex items-center justify-between text-light-on-surface-variant">
                <span className="text-xs font-semibold">Total strength</span>
                <span className="w-8 h-8 rounded-full bg-brand-stone text-light-on-surface flex items-center justify-center">
                  <Users size={16} />
                </span>
              </div>
              <div>
                <span className="font-headline text-[32px] leading-[38px] lg:text-[40px] lg:leading-[46px] tracking-[-0.75px] font-semibold tabular-nums text-light-on-surface">
                  {analytics.totalStrength}
                </span>
                <p className="text-xs text-light-on-surface-variant mt-1">Enrolled students</p>
              </div>
            </div>
          </div>

          {/* Recent Session History */}
          <div className="rounded-2xl bg-brand-stone text-on-brand-stone p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                  Recent session history
                </h2>
                <p className="text-xs text-light-on-surface-variant mt-0.5">
                  Breakdown of recent daily turnouts
                </p>
              </div>
              <span className="font-mono text-xs font-semibold px-gutter-md py-gutter-xs bg-light-surface-container-lowest text-light-on-surface rounded-full tabular-nums">
                {analytics.recentHistory.length} sessions
              </span>
            </div>

            {analytics.recentHistory.length === 0 ? (
              <div className="rounded-xl bg-light-surface-container-lowest p-gutter-2xl text-center text-light-on-surface-variant">
                <CalendarCheck size={36} className="mx-auto mb-gutter-sm opacity-50" />
                <p className="text-sm font-medium">No attendance sessions recorded yet.</p>
                <Link
                  href="/"
                  className="inline-block mt-gutter-md px-gutter-lg py-gutter-sm rounded-full bg-brand-charcoal text-on-brand-charcoal text-xs font-semibold hover:bg-light-primary transition-colors duration-state-change"
                >
                  Open attendance register
                </Link>
              </div>
            ) : (
              <div className="rounded-xl bg-light-surface-container-lowest overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-light-surface-container-low text-xs text-light-on-surface-variant border-b border-light-outline-variant/30">
                      <tr>
                        <th className="py-gutter-md px-gutter-lg font-semibold">Date</th>
                        <th className="py-gutter-md px-gutter-lg font-semibold text-center">Present</th>
                        <th className="py-gutter-md px-gutter-lg font-semibold text-center">Absent</th>
                        <th className="py-gutter-md px-gutter-lg font-semibold text-right">Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant/20">
                      {analytics.recentHistory.map((session) => (
                        <tr
                          key={session.date}
                          className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change"
                        >
                          <td className="py-gutter-md px-gutter-lg font-medium text-light-on-surface whitespace-nowrap">
                            {formatDateDisplay(session.date)}
                          </td>
                          <td className="py-gutter-md px-gutter-lg text-center">
                            <span className="inline-flex items-center justify-center min-w-[32px] px-gutter-sm py-0.5 rounded-full font-mono text-xs font-semibold tabular-nums bg-brand-stone text-success">
                              {session.presentCount}
                            </span>
                          </td>
                          <td className="py-gutter-md px-gutter-lg text-center">
                            <span className="inline-flex items-center justify-center min-w-[32px] px-gutter-sm py-0.5 rounded-full font-mono text-xs font-semibold tabular-nums bg-brand-stone text-brand-coral">
                              {session.absentCount}
                            </span>
                          </td>
                          <td className="py-gutter-md px-gutter-lg text-right whitespace-nowrap">
                            {getRateBadge(session.rate)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
