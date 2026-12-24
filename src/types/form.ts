import type { PrologSlug } from "./slugLabel";
import type { TimeslotId } from "../functions/timeslots";

export type CourseConstraint =
  | { type: "successive"; blockLength: number }
  | { type: "min_day_gap"; gap: number };

export interface CourseProperties {
  skills: Set<PrologSlug<"skill">>;
  facilities: Set<PrologSlug<"facility">>;
  classCount: number;
  constraints: CourseConstraint[];
}

export interface RoomProperties {
  capacity: number;
  facilities: Set<PrologSlug<"facility">>;
}

export interface TeacherProperties {
  skills: Set<PrologSlug<"skill">>;
  availableSlots: Set<TimeslotId>;
}

export type Form = {
  skills: Set<PrologSlug<"skill">>;
  facilities: Set<PrologSlug<"facility">>;
  teachers: Map<PrologSlug<"teacher">, TeacherProperties>;
  rooms: Map<PrologSlug<"room">, RoomProperties>;
  courses: Map<PrologSlug<"course">, CourseProperties>;
};
