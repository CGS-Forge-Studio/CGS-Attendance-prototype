'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, AlertCircle, RefreshCw, FileDown } from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { AnalyticsPdfReport } from '../../components/AnalyticsPdfReport';
import { apiService, ClassAnalytics } from '../../services/api';

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<ClassAnalytics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [teacherName, setTeacherName] = useState<string>('Swarnamugi Mam');

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getClassAnalytics('11-C');
      setAnalytics(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Server Offline — Could Not Load Analytics';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const stored = apiService.getStoredUser();
    if (stored?.name) setTeacherName(stored.name);
    fetchAnalytics();
  }, [fetchAnalytics]);

  const handleDownloadPdf = () => {
    window.print();
  };

  return (
    <AppShell activeNav="analytics" teacherName={teacherName}>
      {/* Top Bar (Hidden when printing PDF) */}
      <header className="flex flex-wrap items-center justify-between gap-gutter-md print:hidden">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[42px] tracking-[-0.4px] lg:tracking-[-0.5px] font-semibold text-light-on-surface">
            Class 11-C analytics
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant">
            Turnout trends, status distribution, and A4 PDF export
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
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
            className="inline-flex items-center gap-gutter-xs rounded-full bg-brand-stone text-on-brand-stone px-gutter-lg py-gutter-sm text-xs font-semibold hover:bg-light-surface-container-high transition-colors duration-state-change disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={loading || !analytics}
            className="inline-flex items-center gap-gutter-xs rounded-full bg-brand-charcoal text-on-brand-charcoal px-gutter-lg py-gutter-sm text-xs font-semibold hover:bg-light-primary transition-colors duration-state-change disabled:opacity-50"
          >
            <FileDown size={14} />
            <span>Download PDF Report</span>
          </button>
        </div>
      </header>

      {/* Loading State */}
      {loading && (
        <div className="space-y-gutter-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-brand-stone p-gutter-xl rounded-xl animate-pulse">
                <div className="h-4 bg-light-surface-container-highest rounded w-2/3 mb-3" />
                <div className="h-9 bg-light-surface-container-highest rounded w-1/2" />
              </div>
            ))}
          </div>
          <div className="bg-brand-stone p-gutter-xl rounded-2xl animate-pulse h-64" />
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-2xl bg-brand-coral text-on-brand-coral p-gutter-xl text-center max-w-md mx-auto my-gutter-xl">
          <AlertCircle size={32} className="mx-auto mb-gutter-sm" />
          <h3 className="font-headline text-lg font-semibold mb-1">Server Offline — Could Not Load Analytics</h3>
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

      {/* Visual Analytics + Printable Looma PDF Report */}
      {!loading && !error && analytics && (
        <AnalyticsPdfReport analytics={analytics} teacherName={teacherName} />
      )}
    </AppShell>
  );
}
