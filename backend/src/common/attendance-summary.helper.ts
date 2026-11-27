export interface AttendanceRecordLike {
  status: string;
}

export interface AttendanceSummary {
  totalDays: number;
  present: number;
  absent: number;
  onDuty: number;
  percentage: number;
}

export function calculateAttendanceSummary(records: AttendanceRecordLike[]): AttendanceSummary {
  const totalDays = records.length;
  const present = records.filter((r) => r.status === 'pre').length;
  const absent = records.filter((r) => r.status === 'ab').length;
  const onDuty = records.filter((r) => r.status === 'od').length;
  const percentage =
    totalDays > 0 ? Number((((present + onDuty) / totalDays) * 100).toFixed(1)) : 0;

  return {
    totalDays,
    present,
    absent,
    onDuty,
    percentage,
  };
}
