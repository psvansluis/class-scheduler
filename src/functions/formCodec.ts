import { Base64 } from "js-base64";

import type {
  CourseProperties,
  Form,
  RoomProperties,
  TeacherProperties,
} from "../types/form";
import type { Serializable } from "../types/serializable";
import type { PrologSlug } from "../types/slugLabel";

export const encodeForm = (form: Form): string => {
  const plainObject: Serializable<Form> = {
    skills: Array.from(form.skills),
    facilities: Array.from(form.facilities),
    teachers: Array.from(form.teachers.entries()).map(([slug, props]) => [
      slug,
      {
        skills: Array.from(props.skills),
        availableSlots: Array.from(props.availableSlots),
      },
    ]),
    courses: Array.from(form.courses.entries()).map(([slug, props]) => [
      slug,
      {
        skills: Array.from(props.skills),
        facilities: Array.from(props.facilities),
        classCount: props.classCount,
        constraints: props.constraints,
      },
    ]),
    rooms: Array.from(form.rooms.entries()).map(([slug, props]) => [
      slug,
      {
        capacity: props.capacity,
        facilities: Array.from(props.facilities),
      },
    ]),
  };

  const jsonStr = JSON.stringify(plainObject);
  return Base64.encode(jsonStr, true);
};

export const decodeForm = (hash: string): Form => {
  const decoded = Base64.decode(hash);
  const parsed: Serializable<Form> = JSON.parse(decoded);
  return {
    skills: new Set(parsed.skills ?? []),
    facilities: new Set(parsed.facilities ?? []),
    teachers: new Map(
      (parsed.teachers ?? []).map(
        ([slug, props]: [
          PrologSlug<"teacher">,
          Serializable<TeacherProperties>,
        ]) => [
          slug,
          {
            skills: new Set(props.skills ?? []),
            availableSlots: new Set(props.availableSlots ?? []),
          },
        ],
      ),
    ),
    courses: new Map(
      (parsed.courses ?? []).map(
        ([slug, props]: [
          PrologSlug<"course">,
          Serializable<CourseProperties>,
        ]) => [
          slug,
          {
            skills: new Set(props.skills ?? []),
            facilities: new Set(props.facilities ?? []),
            classCount:
              typeof props.classCount === "number" && props.classCount > 0
                ? props.classCount
                : 1,
            constraints: Array.isArray(props.constraints)
              ? props.constraints
              : [],
          },
        ],
      ),
    ),
    rooms: new Map(
      (parsed.rooms ?? []).map(
        ([slug, props]: [PrologSlug<"room">, Serializable<RoomProperties>]) => [
          slug,
          {
            capacity:
              typeof props.capacity === "number" && props.capacity > 0
                ? props.capacity
                : 1,
            facilities: new Set(props.facilities ?? []),
          },
        ],
      ),
    ),
  };
};
