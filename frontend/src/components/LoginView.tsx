'use client';

import React, { useState } from 'react';
import { Sparkles, ArrowRight, Users, TrendingUp, Check, AlertCircle } from 'lucide-react';
import { ClassDetails, AuthUser } from '../types/attendance';
import { apiService } from '../services/api';

interface LoginViewProps {
  classDetails: ClassDetails;
  onLogin: (user: AuthUser) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ classDetails, onLogin }) => {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginId.trim() || !password) {
      setError('Enter your Unique ID and password.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.login(loginId, password);
      onLogin(res.user);
    } catch (err: any) {
      setError(err.message || 'Sign-in failed. Check your ID and password.');
    } finally {
      setLoading(false);
    }
  };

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

        {/* Warm Stone Sign-In Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-brand-stone text-on-brand-stone p-gutter-xl flex flex-col gap-gutter-md"
        >
          <div className="grid grid-cols-2 gap-gutter-md mb-gutter-xs">
            <div className="rounded-xl bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between text-light-on-surface-variant">
                <span className="text-xs font-semibold">Strength</span>
                <Users size={15} className="text-light-primary" />
              </div>
              <span className="font-headline text-[28px] leading-[34px] font-semibold tabular-nums text-light-on-surface">
                {classDetails.strength}
              </span>
            </div>

            <div className="rounded-xl bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between text-light-on-surface-variant">
                <span className="text-xs font-semibold">Avg. present</span>
                <TrendingUp size={15} className="text-success" />
              </div>
              <span className="font-headline text-[28px] leading-[34px] font-semibold tabular-nums text-light-on-surface">
                {classDetails.avgAttendance}
              </span>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-brand-coral text-on-brand-coral px-gutter-md py-gutter-sm text-xs font-semibold flex items-center gap-gutter-xs">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <label className="flex flex-col gap-gutter-xs text-xs font-semibold text-light-on-surface">
            <span>Unique ID</span>
            <input
              type="text"
              autoComplete="username"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="e.g. TCH11C"
              className="h-11 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 px-gutter-md text-sm font-mono text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs text-xs font-semibold text-light-on-surface">
            <span>Password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="h-11 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 px-gutter-md text-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-gutter-xs w-full rounded-full bg-brand-charcoal text-on-brand-charcoal px-gutter-xl py-gutter-lg font-label text-sm font-semibold flex items-center justify-center gap-gutter-sm transition-colors duration-state-change hover:bg-light-primary disabled:opacity-60"
          >
            <span>{loading ? 'Signing in...' : 'Sign in to register'}</span>
            <ArrowRight size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};
