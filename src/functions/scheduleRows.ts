import type { ScheduleRow, ScheduledClass } from "../types/schedule";

export const mapScheduleRows = (rows: ScheduleRow[]): ScheduledClass[] =>
  rows.map(([course, classIndex, teacher, room, day, period]) => ({
    course,
    classIndex,
    teacher,
    room: room === "none" ? null : room,
    day,
    period,
  }));
