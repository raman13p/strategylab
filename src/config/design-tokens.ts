// TypeScript mirror of DESIGN_SYSTEM.md.
// Use these in places where Tailwind classes can't be used (SVG fills, chart config).

export const colors = {
  light: {
    canvas: "#faf8f3",
    surface: "#ffffff",
    surfaceAlt: "#f5f2e9",
    textPrimary: "#1f1f1c",
    textSecondary: "#6b6862",
    textTertiary: "#9a978f",
    textInverse: "#faf8f3",
    borderSubtle: "#ebe7d8",
    borderDefault: "#d6d2c4",
    borderStrong: "#a8a499",
    accent: "#2d4a3e",
    accentText: "#faf8f3",
    accentSubtle: "#e8efe9",
    success: "#2d4a3e",
    warning: "#8b6914",
    danger: "#8b2d2d",
    info: "#2d4a6b",
    // Move iconography (GAME_SPEC.md)
    cooperate: "#2d4a6b",
    compete: "#8b2d2d",
  },
  dark: {
    canvas: "#14130f",
    surface: "#1c1a16",
    surfaceAlt: "#252320",
    textPrimary: "#f0ece1",
    textSecondary: "#8a8678",
    textTertiary: "#5c5a52",
    textInverse: "#14130f",
    borderSubtle: "#2a2823",
    borderDefault: "#3a3833",
    borderStrong: "#5c5a52",
    accent: "#6ba585",
    accentText: "#0d1410",
    accentSubtle: "#1f2a23",
    success: "#6ba585",
    warning: "#c8a04d",
    danger: "#c46b6b",
    info: "#6b8fc4",
    cooperate: "#6b8fc4",
    compete: "#c46b6b",
  },
} as const;

export const motion = {
  easings: {
    standard: "cubic-bezier(0.2, 0, 0, 1)",
    enter: "cubic-bezier(0, 0, 0.2, 1)",
    exit: "cubic-bezier(0.4, 0, 1, 1)",
  },
  durations: {
    fast: 120,
    default: 200,
    slow: 320,
  },
} as const;
