'use client';

import React from 'react';
import { Student, Status } from '../types/attendance';

interface StudentRowProps {
  student: Student;
  status: Status;
  isPastCutoff: boolean;
  onMarkAttendance: (studentId: number, status: 'pre' | 'ab' | 'od') => void;
}

export const StudentRow: React.FC<StudentRowProps> = ({
  student,
  status,
  isPastCutoff,
  onMarkAttendance,
}) => {
  const shortCode = student.rollNumber
    ? student.rollNumber.slice(-2).toUpperCase()
    : String(student.id).padStart(2, '0');

  return (
    <div className="rounded-xl bg-brand-stone text-on-brand-stone p-gutter-md sm:p-gutter-lg flex items-center justify-between gap-gutter-md transition-colors duration-state-change hover:bg-light-surface-container-high">
      <div className="flex items-center gap-gutter-md min-w-0">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center font-mono text-xs font-semibold tabular-nums shrink-0 ${
            status === 'pre'
              ? 'bg-success text-on-success'
              : status === 'ab'
              ? 'bg-brand-coral text-on-brand-coral'
              : status === 'od'
              ? 'bg-brand-lavender text-on-brand-lavender'
              : 'bg-brand-charcoal text-on-brand-charcoal'
          }`}
        >
          {shortCode}
        </div>
        <div className="min-w-0">
          <span className="font-headline font-semibold text-sm sm:text-base text-light-on-surface truncate block">
            {student.name}
          </span>
          {student.rollNumber && (
            <span className="text-xs text-light-on-surface-variant font-mono tabular-nums block">
              #{student.rollNumber}
            </span>
          )}
        </div>
      </div>

      {/* Segmented Pill Controls */}
      <div className="flex items-center bg-light-surface-container-lowest rounded-full p-gutter-xs gap-gutter-xs shrink-0">
        <button
          type="button"
          disabled={isPastCutoff}
          onClick={() => onMarkAttendance(student.id, 'pre')}
          className={`px-gutter-md sm:px-gutter-lg py-gutter-xs sm:py-gutter-sm rounded-full text-xs font-semibold transition-colors duration-state-change ${
            status === 'pre'
              ? 'bg-success text-on-success'
              : 'text-light-on-surface-variant hover:bg-brand-stone disabled:opacity-45 disabled:hover:bg-transparent'
          }`}
          title="Mark Present"
        >
          PRE
        </button>
        <button
          type="button"
          disabled={isPastCutoff}
          onClick={() => onMarkAttendance(student.id, 'ab')}
          className={`px-gutter-md sm:px-gutter-lg py-gutter-xs sm:py-gutter-sm rounded-full text-xs font-semibold transition-colors duration-state-change ${
            status === 'ab'
              ? 'bg-brand-coral text-on-brand-coral'
              : 'text-light-on-surface-variant hover:bg-brand-stone disabled:opacity-45 disabled:hover:bg-transparent'
          }`}
          title="Mark Absent"
        >
          AB
        </button>
        <button
          type="button"
          disabled={isPastCutoff}
          onClick={() => onMarkAttendance(student.id, 'od')}
          className={`px-gutter-md sm:px-gutter-lg py-gutter-xs sm:py-gutter-sm rounded-full text-xs font-semibold transition-colors duration-state-change ${
            status === 'od'
              ? 'bg-brand-lavender text-on-brand-lavender'
              : 'text-light-on-surface-variant hover:bg-brand-stone disabled:opacity-45 disabled:hover:bg-transparent'
          }`}
          title="Mark On Duty"
        >
          OD
        </button>
      </div>
    </div>
  );
};
