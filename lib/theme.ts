export type TimeOfDay = "morning" | "afternoon" | "evening" | "night";

export interface PaletteTokens {
  label: string;
  base: string;
  about: string;
  section: string;
  glow: string;
}

export const TIME_OF_DAY_PALETTES: Record<TimeOfDay, PaletteTokens> = {
  morning: {
    label: "Morning",
    base: "#1f1606",
    about: "#2d2820",
    section: "#252015",
    glow: "rgba(242, 196, 109, 0.14)",
  },
  afternoon: {
    label: "Afternoon",
    base: "#000000",
    about: "#1b1a19",
    section: "#121110",
    glow: "rgba(224, 222, 225, 0.10)",
  },
  evening: {
    label: "Evening",
    base: "#150a25",
    about: "#241f2a",
    section: "#1a1520",
    glow: "rgba(167, 139, 250, 0.16)",
  },
  night: {
    label: "Night",
    base: "#120820",
    about: "#1f1a2e",
    section: "#161122",
    glow: "rgba(125, 211, 252, 0.14)",
  },
};

export function getAutoTimeOfDay(date: Date = new Date()): TimeOfDay {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}
