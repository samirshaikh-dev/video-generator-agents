// theme.ts — Single source of truth for meelTe Remotion compositions.
// Colors sourced directly from brand/meelte-brand.json.
import { Easing } from "remotion";

export const theme = {
  colors: {
    orange: "#FEA711",
    purple: "#743BAA",
    lavender: "#F4EFFD",
    charcoal: "#171923",
    white: "#FFFFFF",
    // Derived translucent surfaces (always from brand tokens, never #000000)
    charcoalScrim: "rgba(23, 25, 35, 0.88)",
    charcoalSoft: "rgba(23, 25, 35, 0.22)",
    purpleGlow: "rgba(116, 59, 170, 0.35)",
    orangeGlow: "rgba(254, 167, 17, 0.38)",
    whiteDim: "rgba(255, 255, 255, 0.65)",
  },
  fonts: {
    display: "Poppins, Inter, Arial, Helvetica, sans-serif",
    body: "Poppins, Inter, Arial, Helvetica, sans-serif",
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 11, stiffness: 170, mass: 0.7 },
  },
} as const;
