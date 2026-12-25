import { colord } from "colord";
import type { SlugColourConfig } from "./useSlugColour";

export interface ThemeDefinition {
  label: string;
  value: string;
  /** Drives dark/light fallback selection when no theme is stored in the URL. */
  colorScheme: "light" | "dark";
  slugColours: {
    skill: SlugColourConfig;
    course: SlugColourConfig;
    teacher: SlugColourConfig;
    facility: SlugColourConfig;
    room: SlugColourConfig;
  };
}

export const themes = [
  {
    label: "Chalkboard",
    value: "chalkboard",
    colorScheme: "light",
    slugColours: {
      skill: {
        hueMin: 135,
        hueMax: 195,
        satMin: 70,
        satMax: 85,
        lightnessMin: 70,
        lightnessMax: 80,
      },
      course: {
        hueMin: 240,
        hueMax: 290,
        satMin: 70,
        satMax: 85,
        lightnessMin: 85,
        lightnessMax: 95,
      },
      teacher: {
        hueMin: 15,
        hueMax: 30,
        satMin: 70,
        satMax: 85,
        lightnessMin: 85,
        lightnessMax: 95,
      },
      facility: {
        hueMin: 200,
        hueMax: 230,
        satMin: 70,
        satMax: 85,
        lightnessMin: 70,
        lightnessMax: 80,
      },
      room: {
        hueMin: 70,
        hueMax: 100,
        satMin: 55,
        satMax: 70,
        lightnessMin: 75,
        lightnessMax: 85,
      },
    },
  },
  {
    label: "Gothic",
    value: "gothic",
    colorScheme: "dark",
    slugColours: {
      skill: {
        hueMin: 310,
        hueMax: 10,
        satMin: 70,
        satMax: 85,
        lightnessMin: 15,
        lightnessMax: 25,
        textOnDark: colord("#c0c0c0"),
      },
      course: {
        hueMin: 240,
        hueMax: 290,
        satMin: 20,
        satMax: 35,
        lightnessMin: 15,
        lightnessMax: 25,
        textOnDark: colord("#c0c0c0"),
      },
      teacher: {
        hueMin: 15,
        hueMax: 30,
        satMin: 20,
        satMax: 35,
        lightnessMin: 15,
        lightnessMax: 25,
        textOnDark: colord("#c0c0c0"),
      },
      facility: {
        hueMin: 200,
        hueMax: 230,
        satMin: 20,
        satMax: 35,
        lightnessMin: 15,
        lightnessMax: 25,
        textOnDark: colord("#c0c0c0"),
      },
      room: {
        hueMin: 70,
        hueMax: 100,
        satMin: 20,
        satMax: 35,
        lightnessMin: 15,
        lightnessMax: 25,
        textOnDark: colord("#c0c0c0"),
      },
    },
  },
  {
    label: "Sacred",
    value: "sacred",
    colorScheme: "light",
    slugColours: {
      skill: {
        hueMin: 30,
        hueMax: 60,
        satMin: 85,
        satMax: 95,
        lightnessMin: 85,
        lightnessMax: 95,
      },
      course: {
        hueMin: 160,
        hueMax: 200,
        satMin: 80,
        satMax: 90,
        lightnessMin: 80,
        lightnessMax: 90,
      },
      teacher: {
        hueMin: 340,
        hueMax: 20,
        satMin: 80,
        satMax: 100,
        lightnessMin: 30,
        lightnessMax: 50,
      },
      facility: {
        hueMin: 210,
        hueMax: 250,
        satMin: 70,
        satMax: 85,
        lightnessMin: 80,
        lightnessMax: 90,
      },
      room: {
        hueMin: 90,
        hueMax: 120,
        satMin: 70,
        satMax: 85,
        lightnessMin: 75,
        lightnessMax: 85,
      },
    },
  },
  {
    label: "Seventies",
    value: "seventies",
    colorScheme: "dark",
    slugColours: {
      skill: {
        hueMin: 155,
        hueMax: 185,
        satMin: 45,
        satMax: 65,
        lightnessMin: 25,
        lightnessMax: 38,
        textOnDark: colord("#fff1d2"),
      },
      course: {
        hueMin: 265,
        hueMax: 290,
        satMin: 45,
        satMax: 65,
        lightnessMin: 25,
        lightnessMax: 38,
        textOnDark: colord("#fff1d2"),
      },
      teacher: {
        hueMin: 345,
        hueMax: 15,
        satMin: 50,
        satMax: 70,
        lightnessMin: 25,
        lightnessMax: 38,
        textOnDark: colord("#fff1d2"),
      },
      facility: {
        hueMin: 190,
        hueMax: 215,
        satMin: 45,
        satMax: 65,
        lightnessMin: 25,
        lightnessMax: 38,
        textOnDark: colord("#fff1d2"),
      },
      room: {
        hueMin: 75,
        hueMax: 100,
        satMin: 45,
        satMax: 65,
        lightnessMin: 25,
        lightnessMax: 38,
        textOnDark: colord("#fff1d2"),
      },
    },
  },
] as const satisfies ThemeDefinition[];

export type Theme = (typeof themes)[number]["value"];

/** Keyed lookup: `themeRegistry["gothic"].slugColours.skill` etc. */
export const themeRegistry = Object.fromEntries(
  themes.map((t) => [t.value, t]),
) as Record<Theme, ThemeDefinition>;

/**
 * Returns the theme value whose `colorScheme` matches the OS preference.
 * Falls back to the first theme if nothing matches.
 */
export const getFallbackTheme = (): Theme => {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const target = prefersDark ? "dark" : "light";
  return themes.find((t) => t.colorScheme === target)?.value ?? themes[0].value;
};
