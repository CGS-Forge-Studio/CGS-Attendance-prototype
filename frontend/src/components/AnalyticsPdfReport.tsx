'use client';

import React from 'react';
import { ClassAnalytics } from '../services/api';

interface AnalyticsPdfReportProps {
  analytics: ClassAnalytics;
  teacherName?: string;
}

export const AnalyticsPdfReport: React.FC<AnalyticsPdfReportProps> = ({
  analytics,
  teacherName = 'Swarnamugi Mam',
}) => {
  const generatedAt = new Date().toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // Reverse so chronological left -> right in bar chart (max 10 sessions)
  const chartSessions = analytics.recentHistory.slice(0, 10).slice().reverse();

  const totals = analytics.statusTotals || {
    present: analytics.recentHistory.reduce((s, r) => s + r.presentCount, 0),
    absent: analytics.recentHistory.reduce((s, r) => s + r.absentCount, 0),
    onDuty: analytics.recentHistory.reduce((s, r) => s + (r.odCount || 0), 0),
  };

  const totalMarks = totals.present + totals.absent + totals.onDuty;
  const prePct = totalMarks > 0 ? Number(((totals.present / totalMarks) * 100).toFixed(1)) : 0;
  const odPct = totalMarks > 0 ? Number(((totals.onDuty / totalMarks) * 100).toFixed(1)) : 0;
  const abPct = totalMarks > 0 ? Number(((totals.absent / totalMarks) * 100).toFixed(1)) : 0;

  // SVG Donut geometry
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const preLen = (prePct / 100) * circumference;
  const odLen = (odPct / 100) * circumference;
  const abLen = (abPct / 100) * circumference;

  const formatDateShort = (dateStr: string) => {
    const parts = dateStr.split('-');
    return parts.length === 3 ? `${parts[1]}/${parts[2]}` : dateStr;
  };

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

  return (
    <div className="flex flex-col gap-6 bg-[#FAF9F6] text-[#232323]">
      {/* 1. Header Strip */}
      <div className="rounded-2xl bg-[#232323] text-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block text-[11px] font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-[#B48DE6] text-[#232323] font-semibold mb-2">
            CGS Forge Studio · Looma Org
          </span>
          <h2 className="font-headline text-2xl font-semibold tracking-tight">
            Class 11-C Attendance Analytics Report
          </h2>
          <p className="text-xs text-white/75 mt-1">
            Teacher: <strong className="text-white">{teacherName}</strong> · Roll Range:{' '}
            <span className="font-mono">11C01–11C40</span>
          </p>
        </div>
        <div className="text-left sm:text-right">
          <span className="block text-[11px] uppercase tracking-wider text-white/60">Generated</span>
          <span className="font-mono text-xs text-white tabular-nums">{generatedAt}</span>
        </div>
      </div>

      {/* 2. 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#EEEDEA] border border-[#E2E0DA] p-5 flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#4A4450]">Total strength</span>
          <span className="font-headline text-3xl font-semibold tabular-nums font-mono text-[#232323]">
            {analytics.totalStrength}
          </span>
          <span className="text-[11px] text-[#4A4450]">Enrolled students</span>
        </div>

        <div className="rounded-2xl bg-[#EEEDEA] border border-[#E2E0DA] p-5 flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#4A4450]">Sessions logged</span>
          <span className="font-headline text-3xl font-semibold tabular-nums font-mono text-[#232323]">
            {analytics.totalSessions}
          </span>
          <span className="text-[11px] text-[#4A4450]">Instructional days</span>
        </div>

        <div className="rounded-2xl bg-[#B48DE6] border border-[#E2E0DA] p-5 flex flex-col gap-1 text-[#232323]">
          <span className="text-xs font-semibold">Average turnout</span>
          <span className="font-headline text-3xl font-semibold tabular-nums font-mono">
            {analytics.avgAttendanceRate}%
          </span>
          <span className="text-[11px] opacity-85">Present + On-Duty</span>
        </div>

        <div className="rounded-2xl bg-[#EEEDEA] border border-[#E2E0DA] p-5 flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#4A4450]">Highest turnout</span>
          <span className="font-headline text-3xl font-semibold tabular-nums font-mono text-[#232323]">
            {analytics.highestThisMonth ? `${analytics.highestThisMonth.rate}%` : 'N/A'}
          </span>
          <span className="text-[11px] font-mono text-[#4A4450]">
            {analytics.highestThisMonth ? analytics.highestThisMonth.date : 'This month'}
          </span>
        </div>
      </div>

      {/* 3. Pictorial Visualizations Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Visualization 1: Session Turnout Bar Chart (SVG) */}
        <div className="lg:col-span-7 rounded-2xl bg-[#EEEDEA] border border-[#E2E0DA] p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-headline text-base font-semibold text-[#232323]">
                Session Turnout Trend
              </h3>
              <p className="text-xs text-[#4A4450]">
                Daily turnout % (coral highlights sessions below 85%)
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#B48DE6]" /> ≥ 85%
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F24646]" /> &lt; 85%
              </span>
            </div>
          </div>

          {chartSessions.length === 0 ? (
            <div className="h-48 rounded-xl bg-white border border-[#E2E0DA] flex items-center justify-center text-xs text-[#4A4450]">
              No sessions recorded yet to plot.
            </div>
          ) : (
            <div className="rounded-xl bg-white border border-[#E2E0DA] p-3">
              <svg viewBox="0 0 560 200" className="w-full h-48" role="img" aria-label="Session turnout bar chart">
                {/* Horizontal gridlines */}
                {[25, 50, 75, 100].map((pct) => {
                  const y = 160 - (pct / 100) * 130;
                  return (
                    <g key={pct}>
                      <line x1="36" y1={y} x2="548" y2={y} stroke="#EEEDEA" strokeWidth="1" />
                      <text x="6" y={y + 3} fontSize="10" fill="#7C7481" fontFamily="JetBrains Mono, monospace">
                        {pct}%
                      </text>
                    </g>
                  );
                })}

                {chartSessions.map((s, idx) => {
                  const slotWidth = 500 / chartSessions.length;
                  const barWidth = Math.min(34, slotWidth * 0.58);
                  const x = 44 + idx * slotWidth + (slotWidth - barWidth) / 2;
                  const barHeight = Math.max(4, (s.rate / 100) * 130);
                  const y = 160 - barHeight;
                  const fill = s.rate < 85 ? '#F24646' : '#B48DE6';

                  return (
                    <g key={s.date}>
                      <rect x={x} y={y} width={barWidth} height={barHeight} rx="6" fill={fill} />
                      <text
                        x={x + barWidth / 2}
                        y={y - 5}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="600"
                        fill="#232323"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {s.rate}%
                      </text>
                      <text
                        x={x + barWidth / 2}
                        y="182"
                        textAnchor="middle"
                        fontSize="10"
                        fill="#4A4450"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {formatDateShort(s.date)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>

        {/* Visualization 2: Attendance Status Distribution (SVG Donut + Stacked Bar) */}
        <div className="lg:col-span-5 rounded-2xl bg-[#EEEDEA] border border-[#E2E0DA] p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-headline text-base font-semibold text-[#232323]">
              Status Distribution
            </h3>
            <p className="text-xs text-[#4A4450]">Overall PRE / AB / OD breakdown</p>
          </div>

          <div className="rounded-xl bg-white border border-[#E2E0DA] p-4 flex items-center gap-5">
            <svg viewBox="0 0 140 140" className="w-32 h-32 shrink-0" role="img" aria-label="Attendance status donut chart">
              <circle cx="70" cy="70" r={radius} fill="none" stroke="#EEEDEA" strokeWidth="18" />
              {totalMarks > 0 && (
                <>
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="#B48DE6"
                    strokeWidth="18"
                    strokeDasharray={`${preLen} ${circumference}`}
                    transform="rotate(-90 70 70)"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="18"
                    strokeDasharray={`${odLen} ${circumference}`}
                    strokeDashoffset={-preLen}
                    transform="rotate(-90 70 70)"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="#F24646"
                    strokeWidth="18"
                    strokeDasharray={`${abLen} ${circumference}`}
                    strokeDashoffset={-(preLen + odLen)}
                    transform="rotate(-90 70 70)"
                  />
                </>
              )}
              <text x="70" y="67" textAnchor="middle" fontSize="16" fontWeight="700" fill="#232323" fontFamily="JetBrains Mono, monospace">
                {totalMarks}
              </text>
              <text x="70" y="83" textAnchor="middle" fontSize="10" fill="#4A4450">
                marks
              </text>
            </svg>

            <div className="flex-1 flex flex-col gap-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#B48DE6]" /> Present (PRE)
                </span>
                <span className="font-mono font-semibold tabular-nums">
                  {totals.present} ({prePct}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" /> On-Duty (OD)
                </span>
                <span className="font-mono font-semibold tabular-nums">
                  {totals.onDuty} ({odPct}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F24646]" /> Absent (AB)
                </span>
                <span className="font-mono font-semibold tabular-nums">
                  {totals.absent} ({abPct}%)
                </span>
              </div>
            </div>
          </div>

          {/* Stacked Proportion Bar */}
          <div className="h-3 rounded-full overflow-hidden bg-white border border-[#E2E0DA] flex">
            <div style={{ width: `${prePct}%` }} className="bg-[#B48DE6]" />
            <div style={{ width: `${odPct}%` }} className="bg-[#2563EB]" />
            <div style={{ width: `${abPct}%` }} className="bg-[#F24646]" />
          </div>
        </div>
      </div>

      {/* 4. Session History Table */}
      <div className="rounded-2xl bg-[#EEEDEA] border border-[#E2E0DA] p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-headline text-base font-semibold text-[#232323]">
              Recent Session History
            </h3>
            <p className="text-xs text-[#4A4450]">Daily attendance breakdown</p>
          </div>
          <span className="font-mono text-xs font-semibold px-3 py-1 rounded-full bg-white border border-[#E2E0DA] tabular-nums">
            {analytics.recentHistory.length} sessions
          </span>
        </div>

        <div className="rounded-xl bg-white border border-[#E2E0DA] overflow-hidden">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#FAF9F6] text-[11px] uppercase tracking-wider text-[#4A4450] border-b border-[#E2E0DA]">
              <tr>
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold text-center">Present</th>
                <th className="py-3 px-4 font-semibold text-center">On-Duty</th>
                <th className="py-3 px-4 font-semibold text-center">Absent</th>
                <th className="py-3 px-4 font-semibold text-right">Turnout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEDEA]">
              {analytics.recentHistory.map((session) => (
                <tr key={session.date}>
                  <td className="py-3 px-4 font-medium text-[#232323] whitespace-nowrap">
                    {formatDateDisplay(session.date)}
                  </td>
                  <td className="py-3 px-4 text-center font-mono tabular-nums">
                    {session.presentCount}
                  </td>
                  <td className="py-3 px-4 text-center font-mono tabular-nums text-[#2563EB]">
                    {session.odCount || 0}
                  </td>
                  <td className="py-3 px-4 text-center font-mono tabular-nums text-[#F24646]">
                    {session.absentCount}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-mono text-xs font-semibold tabular-nums ${
                        session.rate >= 85
                          ? 'bg-[#B48DE6] text-[#232323]'
                          : 'bg-[#F24646] text-white'
                      }`}
                    >
                      {session.rate}%
                    </span>
                  </td>
                </tr>
              ))}
              {analytics.recentHistory.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#4A4450]">
                    No attendance sessions recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
