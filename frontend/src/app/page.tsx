'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { LoginView } from '../components/LoginView';
import { AppShell } from '../components/AppShell';
import { DashboardHeader } from '../components/DashboardHeader';
import { StatusBanner } from '../components/StatusBanner';
import { StudentList } from '../components/StudentList';
import { Student, Status, ClassDetails, AuthUser } from '../types/attendance';
import { apiService } from '../services/api';
import { CheckCircle2, CheckCheck, Check, CalendarOff, AlertCircle, RefreshCw } from 'lucide-react';

const formatLocalDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function AttendanceApp() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [students, setStudents] = useState<Student[]>([]);
  const [classDetails, setClassDetails] = useState<ClassDetails>({
    name: '11',
    section: 'C',
    strength: 40,
    avgAttendance: '92%',
    teacherName: 'Swarnamugi Mam',
  });

  const [availableDates, setAvailableDates] = useState<Date[]>([]);
  const [selectedDateStr, setSelectedDateStr] = useState<string>('');
  const [attendanceData, setAttendanceData] = useState<Record<string, Record<number, Status>>>({});
  const [savedDates, setSavedDates] = useState<Record<string, boolean>>({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<Record<string, boolean>>({});
  const [holidays, setHolidays] = useState<Record<string, boolean>>({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [offlineError, setOfflineError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const token = apiService.getToken();
    const storedUser = apiService.getStoredUser();
    if (token && storedUser) {
      setUser(storedUser);
    }
    setAuthChecked(true);
  }, []);

  const loadAttendanceForDate = useCallback(async (dateStr: string) => {
    const records = await apiService.getAttendanceForDate(dateStr);
    if (Object.keys(records).length > 0) {
      setAttendanceData((prev) => ({
        ...prev,
        [dateStr]: {
          ...(prev[dateStr] || {}),
          ...records,
        },
      }));
      setSavedDates((prev) => ({ ...prev, [dateStr]: true }));
      setHasUnsavedChanges((prev) => ({ ...prev, [dateStr]: false }));
    } else {
      setSavedDates((prev) => ({ ...prev, [dateStr]: false }));
    }
  }, []);

  const loadAllInitialData = useCallback(async () => {
    setIsLoadingData(true);
    setOfflineError(null);

    const dates: Date[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dates.push(new Date(today));

    const d = new Date(today);
    d.setDate(d.getDate() - 1);
    while (dates.length < 7) {
      if (d.getDay() !== 0) {
        dates.unshift(new Date(d));
      }
      d.setDate(d.getDate() - 1);
    }
    setAvailableDates(dates);

    const activeDateStr = formatLocalDate(today);
    setSelectedDateStr((prev) => prev || activeDateStr);

    try {
      const [details, fetchedStudents, holidayRows] = await Promise.all([
        apiService.getClassDetails('11', 'c'),
        apiService.getClassStudents('11', 'c'),
        apiService.getHolidays(),
      ]);

      setClassDetails(details);
      setStudents(fetchedStudents);

      const holidayMap: Record<string, boolean> = {};
      holidayRows.forEach((h) => {
        holidayMap[h.date] = true;
      });
      setHolidays(holidayMap);

      const initialData: Record<string, Record<number, Status>> = {};
      dates.forEach((date) => {
        const dateStr = formatLocalDate(date);
        initialData[dateStr] = {};
        fetchedStudents.forEach((s) => {
          initialData[dateStr][s.id] = null;
        });
      });
      setAttendanceData(initialData);

      await Promise.all(dates.map((date) => loadAttendanceForDate(formatLocalDate(date))));
    } catch (err: any) {
      setOfflineError(err.message || 'Server Offline — Changes Not Saved');
    } finally {
      setIsLoadingData(false);
    }
  }, [loadAttendanceForDate]);

  useEffect(() => {
    loadAllInitialData();
  }, [loadAllInitialData]);

  useEffect(() => {
    if (selectedDateStr && user) {
      loadAttendanceForDate(selectedDateStr).catch((err: any) => {
        setOfflineError(err.message || 'Server Offline — Changes Not Saved');
      });
    }
  }, [selectedDateStr, user, loadAttendanceForDate]);

  const isCurrentHoliday = !!holidays[selectedDateStr];

  const handleMarkAttendance = (studentId: number, status: 'pre' | 'ab' | 'od') => {
    if (isCurrentHoliday) return;
    setAttendanceData((prev) => ({
      ...prev,
      [selectedDateStr]: {
        ...prev[selectedDateStr],
        [studentId]: status,
      },
    }));
    setHasUnsavedChanges((prev) => ({ ...prev, [selectedDateStr]: true }));
  };

  const handleToggleHoliday = async () => {
    const nextState = !holidays[selectedDateStr];
    setOfflineError(null);
    try {
      if (nextState) {
        const res = await apiService.markHoliday(selectedDateStr, 'Holiday / Off Day');
        setHolidays((prev) => ({ ...prev, [selectedDateStr]: true }));
        setSavedDates((prev) => ({ ...prev, [selectedDateStr]: false }));
        setHasUnsavedChanges((prev) => ({ ...prev, [selectedDateStr]: false }));
        setAttendanceData((prev) => {
          const blankDay: Record<number, Status> = {};
          students.forEach((s) => {
            blankDay[s.id] = null;
          });
          return { ...prev, [selectedDateStr]: blankDay };
        });
        setNotification({
          type: 'success',
          message:
            res.purgedCount > 0
              ? `Marked ${selectedDateStr} as Holiday — purged ${res.purgedCount} prior records.`
              : `Marked ${selectedDateStr} as Holiday / Off Day.`,
        });
      } else {
        await apiService.removeHoliday(selectedDateStr);
        setHolidays((prev) => ({ ...prev, [selectedDateStr]: false }));
        setNotification({
          type: 'success',
          message: `Holiday removed for ${selectedDateStr}. Regular attendance enabled.`,
        });
      }
    } catch (err: any) {
      setOfflineError(err.message || 'Server Offline — Changes Not Saved');
    }
  };

  const handleMarkAllPresent = () => {
    if (isCurrentHoliday) return;
    setAttendanceData((prev) => {
      const updatedDay: Record<number, Status> = {};
      students.forEach((s) => {
        updatedDay[s.id] = 'pre';
      });
      return { ...prev, [selectedDateStr]: updatedDay };
    });
    setHasUnsavedChanges((prev) => ({ ...prev, [selectedDateStr]: true }));
    setNotification({
      type: 'success',
      message: `Marked all ${students.length} students as Present for ${selectedDateStr}. Click "Submit attendance" to save.`,
    });
  };

  const isDayPending = (dateStr: string): boolean => {
    if (holidays[dateStr]) return false;
    return !savedDates[dateStr];
  };

  const handleSubmit = async () => {
    if (isCurrentHoliday || isSubmitting) return;

    const currentRecords = attendanceData[selectedDateStr] || {};
    const records = Object.entries(currentRecords)
      .filter(([_, status]) => status !== null)
      .map(([studentId, status]) => ({
        studentId: Number(studentId),
        status: status as 'pre' | 'ab' | 'od',
      }));

    if (records.length === 0) {
      setNotification({
        type: 'error',
        message: 'Please mark at least one student before submitting.',
      });
      return;
    }

    setIsSubmitting(true);
    setNotification(null);
    setOfflineError(null);

    try {
      await apiService.submitAttendance({
        date: selectedDateStr,
        records,
      });

      setSavedDates((prev) => ({ ...prev, [selectedDateStr]: true }));
      setHasUnsavedChanges((prev) => ({ ...prev, [selectedDateStr]: false }));
      await loadAttendanceForDate(selectedDateStr);

      setNotification({
        type: 'success',
        message: `Attendance for ${selectedDateStr} saved to Central Memory.`,
      });
    } catch (err: any) {
      setOfflineError(err.message || 'Server Offline — Changes Not Saved');
      setNotification({
        type: 'error',
        message: err.message || 'Server Offline — Changes Not Saved',
      });
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setNotification(null), 4000);
    }
  };

  const handleSignOut = () => {
    apiService.logout();
    setUser(null);
  };

  if (!authChecked) {
    return <div className="min-h-screen bg-light-surface" />;
  }

  if (!user) {
    return (
      <LoginView
        classDetails={classDetails}
        onLogin={(loggedInUser) => {
          setUser(loggedInUser);
          loadAllInitialData();
        }}
      />
    );
  }

  const isSaved = !!savedDates[selectedDateStr];
  const isDirty = !!hasUnsavedChanges[selectedDateStr];
  const canSubmit = !isLoadingData && !isCurrentHoliday && !isSubmitting && (isDirty || !isSaved);

  const currentDayMap = attendanceData[selectedDateStr] || {};
  const presentCount = students.filter((s) => currentDayMap[s.id] === 'pre').length;
  const absentCount = students.filter((s) => currentDayMap[s.id] === 'ab').length;
  const odCount = students.filter((s) => currentDayMap[s.id] === 'od').length;
  const unmarkedCount = Math.max(0, students.length - (presentCount + absentCount + odCount));

  return (
    <AppShell
      activeNav="attendance"
      teacherName={user.name || classDetails.teacherName || 'Swarnamugi Mam'}
      classLabel={`Class ${classDetails.name}-${classDetails.section}`}
      onSwitchPortal={handleSignOut}
    >
      <DashboardHeader
        availableDates={availableDates}
        selectedDateStr={selectedDateStr}
        onSelectDate={setSelectedDateStr}
        isDayPending={isDayPending}
        formatDate={formatLocalDate}
        onSignOut={handleSignOut}
      />

      {/* Offline / Server Error Banner */}
      {offlineError && (
        <div className="p-gutter-lg rounded-xl bg-brand-coral text-on-brand-coral flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <AlertCircle size={20} className="shrink-0" />
            <div>
              <p className="text-sm font-semibold">Server Offline — Changes Not Saved</p>
              <p className="text-xs opacity-90">{offlineError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadAllInitialData}
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-brand-charcoal text-on-brand-charcoal text-xs font-semibold hover:bg-light-primary transition-colors"
          >
            <RefreshCw size={13} /> Retry
          </button>
        </div>
      )}

      {/* Toast Notification */}
      {notification && (
        <div
          className={`p-gutter-lg rounded-xl flex items-center gap-gutter-md transition-colors duration-state-change ${
            notification.type === 'success'
              ? 'bg-success text-on-success'
              : 'bg-brand-coral text-on-brand-coral'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 size={20} className="shrink-0" />
          ) : (
            <AlertCircle size={20} className="shrink-0" />
          )}
          <span className="text-sm font-semibold">{notification.message}</span>
        </div>
      )}

      {/* 12-Column Content Grid */}
      <div className="grid grid-cols-12 gap-gutter-xl lg:gap-gutter-2xl items-start">
        <section className="col-span-12 lg:col-span-8 flex flex-col gap-gutter-lg">
          <StatusBanner isHoliday={isCurrentHoliday} />

          {/* Quick Actions Toolbar */}
          <div className="rounded-xl bg-light-surface-container-lowest p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-xs font-semibold bg-brand-stone text-on-brand-stone px-gutter-md py-gutter-xs rounded-full tabular-nums">
                {students.length} students
              </span>
              <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                {selectedDateStr}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                disabled={isCurrentHoliday || students.length === 0}
                onClick={handleMarkAllPresent}
                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full text-xs font-semibold bg-success text-on-success hover:opacity-90 transition-opacity duration-state-change disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <CheckCheck size={14} /> All present
              </button>

              <button
                type="button"
                onClick={handleToggleHoliday}
                className={`inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full text-xs font-semibold transition-colors duration-state-change ${
                  isCurrentHoliday
                    ? 'bg-warning text-on-warning'
                    : 'bg-brand-stone text-on-brand-stone hover:bg-light-surface-container-high'
                }`}
              >
                <CalendarOff size={14} />
                {isCurrentHoliday ? 'Holiday active' : 'Holiday / Off day'}
              </button>
            </div>
          </div>

          {/* Student List */}
          <div className="relative">
            {isLoadingData ? (
              <div className="space-y-gutter-md">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="bg-brand-stone p-gutter-lg rounded-xl flex items-center justify-between animate-pulse"
                  >
                    <div className="flex items-center gap-gutter-md">
                      <div className="w-10 h-10 bg-light-surface-container-highest rounded-full" />
                      <div>
                        <div className="w-24 h-4 bg-light-surface-container-highest rounded mb-1.5" />
                        <div className="w-16 h-3 bg-light-surface-container-high rounded" />
                      </div>
                    </div>
                    <div className="flex gap-gutter-xs">
                      <div className="w-12 h-8 bg-light-surface-container-lowest rounded-full" />
                      <div className="w-12 h-8 bg-light-surface-container-lowest rounded-full" />
                      <div className="w-12 h-8 bg-light-surface-container-lowest rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                {isCurrentHoliday && (
                  <div className="absolute inset-0 z-20 bg-light-surface/95 rounded-2xl flex flex-col items-center justify-center p-gutter-xl text-center border border-light-outline-variant">
                    <div className="w-14 h-14 bg-brand-stone text-warning rounded-full flex items-center justify-center mb-gutter-md">
                      <CalendarOff size={28} />
                    </div>
                    <h3 className="font-headline text-xl font-semibold text-light-on-surface mb-1">
                      School closed / Holiday
                    </h3>
                    <p className="text-sm font-medium text-light-on-surface-variant max-w-sm mb-gutter-lg">
                      Attendance is not required for this date.
                    </p>
                    <button
                      type="button"
                      onClick={handleToggleHoliday}
                      className="px-gutter-xl py-gutter-md bg-brand-charcoal text-on-brand-charcoal text-xs font-semibold rounded-full hover:bg-light-primary transition-colors duration-state-change"
                    >
                      Change to instructional day
                    </button>
                  </div>
                )}

                <div className={isCurrentHoliday ? 'opacity-25 pointer-events-none select-none' : ''}>
                  <StudentList
                    students={students}
                    currentAttendance={currentDayMap}
                    isPastCutoff={isCurrentHoliday}
                    onMarkAttendance={handleMarkAttendance}
                  />
                </div>
              </>
            )}
          </div>

          {/* Submit Attendance Pill */}
          <div className="pt-gutter-sm">
            <button
              type="button"
              disabled={!canSubmit}
              onClick={handleSubmit}
              className={`w-full rounded-full py-gutter-lg px-gutter-xl font-label text-base font-semibold transition-colors duration-state-change flex items-center justify-center gap-gutter-sm ${
                isCurrentHoliday
                  ? 'bg-brand-stone text-light-on-surface-variant cursor-not-allowed'
                  : isSubmitting
                  ? 'bg-light-primary text-light-on-primary cursor-wait opacity-90'
                  : isSaved && !isDirty
                  ? 'bg-success text-on-success'
                  : 'bg-brand-charcoal text-on-brand-charcoal hover:bg-light-primary'
              }`}
            >
              {isCurrentHoliday ? (
                <>
                  <CalendarOff size={18} />
                  <span>School closed — attendance not required</span>
                </>
              ) : isSubmitting ? (
                <span>Submitting to Central Memory...</span>
              ) : isSaved && !isDirty ? (
                <>
                  <Check size={18} />
                  <span>Attendance saved in database</span>
                </>
              ) : (
                <span>Submit attendance</span>
              )}
            </button>
          </div>
        </section>

        {/* Right 4 Columns: Daily Roll Summary Rail */}
        <aside className="col-span-12 lg:col-span-4 rounded-2xl bg-brand-lavender/35 p-gutter-xl flex flex-col gap-gutter-lg lg:sticky lg:top-8">
          <div className="flex items-center justify-between gap-gutter-md">
            <h2 className="font-headline text-xl font-semibold text-light-on-surface">
              Daily summary
            </h2>
            <span className="inline-flex items-center rounded-full bg-brand-charcoal text-on-brand-charcoal px-gutter-md py-gutter-xs font-mono text-xs tabular-nums">
              {selectedDateStr}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md">
            <div className="rounded-xl bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs">
              <span className="text-xs font-semibold text-light-on-surface-variant">Present</span>
              <span className="font-headline text-[28px] leading-[34px] font-semibold tabular-nums text-success">
                {presentCount}
              </span>
            </div>

            <div className="rounded-xl bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs">
              <span className="text-xs font-semibold text-light-on-surface-variant">Absent</span>
              <span className="font-headline text-[28px] leading-[34px] font-semibold tabular-nums text-brand-coral">
                {absentCount}
              </span>
            </div>

            <div className="rounded-xl bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs">
              <span className="text-xs font-semibold text-light-on-surface-variant">On duty</span>
              <span className="font-headline text-[28px] leading-[34px] font-semibold tabular-nums text-light-primary">
                {odCount}
              </span>
            </div>

            <div className="rounded-xl bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs">
              <span className="text-xs font-semibold text-light-on-surface-variant">Unmarked</span>
              <span className="font-headline text-[28px] leading-[34px] font-semibold tabular-nums text-light-on-surface">
                {unmarkedCount}
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-light-surface-container-lowest p-gutter-lg flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="text-sm font-semibold text-light-on-surface">Database status</span>
              <span className="text-xs text-light-on-surface-variant">
                {isCurrentHoliday
                  ? 'Marked as holiday'
                  : isSaved && !isDirty
                  ? 'Synced with Supabase'
                  : isDirty
                  ? 'Unsaved changes pending'
                  : 'Not submitted yet'}
              </span>
            </div>
            <span
              className={`text-xs font-semibold px-gutter-md py-gutter-xs rounded-full shrink-0 ${
                isCurrentHoliday
                  ? 'bg-warning text-on-warning'
                  : isSaved && !isDirty
                  ? 'bg-success text-on-success'
                  : 'bg-brand-stone text-on-brand-stone'
              }`}
            >
              {isCurrentHoliday ? 'Off' : isSaved && !isDirty ? 'Saved' : 'Pending'}
            </span>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
