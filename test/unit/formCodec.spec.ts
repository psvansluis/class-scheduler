import { describe, it, expect } from "vitest";
import { Base64 } from "js-base64";
import { encodeForm, decodeForm } from "../../src/functions/formCodec";
import type { Form } from "../../src/types/form";
import type { HumanLabel, PrologSlug } from "../../src/types/slugLabel";
import type { TimeslotId } from "../../src/functions/timeslots";
import { labelToSlug } from "../../src/functions/slugify";

describe("formCodec", () => {
  it("encodes and decodes complete Form round-trip using generic Serializable", () => {
    const math = labelToSlug("math" as HumanLabel, "skill");
    const form: Form = {
      skills: new Set([math]),
      facilities: new Set(),
      teachers: new Map([
        [
          labelToSlug("mr_jansen" as HumanLabel, "teacher"),
          {
            skills: new Set([math]),
            availableSlots: new Set<TimeslotId>(["mon-1", "mon-2", "tue-5"]),
          },
        ],
      ]),
      rooms: new Map(),
      courses: new Map([
        [
          labelToSlug("algebra" as HumanLabel, "course"),
          {
            skills: new Set([math]),
            facilities: new Set(),
            classCount: 3,
            constraints: [
              { type: "successive", blockLength: 3 },
              { type: "min_day_gap", gap: 1 },
            ],
          },
        ],
      ]),
    };

    const encoded = encodeForm(form);
    const decoded = decodeForm(encoded);

    expect(Array.from(decoded.skills)).toEqual([math]);

    const teacher = decoded.teachers.get(
      labelToSlug("mr_jansen" as HumanLabel, "teacher"),
    );
    expect(teacher).toBeDefined();
    expect(Array.from(teacher!.skills)).toEqual([math]);
    expect(teacher!.availableSlots).toEqual(
      new Set<TimeslotId>(["mon-1", "mon-2", "tue-5"]),
    );

    const course = decoded.courses.get(
      labelToSlug("algebra" as HumanLabel, "course"),
    );
    expect(course).toBeDefined();
    expect(Array.from(course!.skills)).toEqual([math]);
    expect(course!.classCount).toBe(3);
    expect(course!.constraints).toEqual([
      { type: "successive", blockLength: 3 },
      { type: "min_day_gap", gap: 1 },
    ]);
  });

  it("round-trips a room with a facility and a course requiring that facility", () => {
    const projector = labelToSlug("projector" as HumanLabel, "facility");
    const form: Form = {
      skills: new Set(),
      facilities: new Set([projector]),
      teachers: new Map(),
      rooms: new Map([
        [
          labelToSlug("room_101" as HumanLabel, "room"),
          {
            capacity: 30,
            facilities: new Set([projector]),
          },
        ],
      ]),
      courses: new Map([
        [
          labelToSlug("algebra" as HumanLabel, "course"),
          {
            skills: new Set(),
            facilities: new Set([projector]),
            classCount: 1,
            constraints: [],
          },
        ],
      ]),
    };

    const encoded = encodeForm(form);
    const decoded = decodeForm(encoded);

    expect(Array.from(decoded.facilities)).toEqual([projector]);

    const room = decoded.rooms.get(
      labelToSlug("room_101" as HumanLabel, "room"),
    );
    expect(room).toBeDefined();
    expect(room!.capacity).toBe(30);
    expect(Array.from(room!.facilities)).toEqual([projector]);

    const course = decoded.courses.get(
      labelToSlug("algebra" as HumanLabel, "course"),
    );
    expect(course).toBeDefined();
    expect(Array.from(course!.facilities)).toEqual([projector]);
  });

  it("decodes a payload that omits facilities, rooms, and course.facilities", () => {
    // Simulate an old-format payload without the new keys.
    const legacyPayload = {
      skills: ["math"],
      teachers: [
        [
          "teacher__bXIgamFuc2Vu",
          {
            skills: ["math"],
            availableSlots: ["mon-1"],
          },
        ],
      ],
      courses: [
        [
          "course__YWxnZWJyYQ",
          {
            skills: ["math"],
            classCount: 2,
            constraints: [],
          },
        ],
      ],
    };
    const encoded = Base64.encode(JSON.stringify(legacyPayload), true);

    const decoded = decodeForm(encoded);

    expect(decoded.facilities).toEqual(new Set());
    expect(decoded.rooms).toEqual(new Map());

    const course = decoded.courses.get(
      "course__YWxnZWJyYQ" as PrologSlug<"course">,
    );
    expect(course).toBeDefined();
    expect(course!.facilities).toEqual(new Set());
  });
});
