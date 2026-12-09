import React from "react";
import { theme } from "../theme";
import { MotionEntrance, PinIcon } from "./MotionPrimitives";

export const BeatBadge: React.FC<{
  label: string;
  showPin?: boolean;
  accent?: "orange" | "purple";
}> = ({ label, showPin = false, accent = "orange" }) => {
  const borderColor =
    accent === "orange" ? theme.colors.orange : theme.colors.purple;

  return (
    <div
      style={{
        position: "absolute",
        top: 248,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <MotionEntrance delay={4} exitFrames={10}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            backgroundColor: theme.colors.charcoalScrim,
            border: `2px solid ${borderColor}`,
            borderRadius: 999,
            padding: "14px 28px",
            boxShadow: "0 10px 28px rgba(23, 25, 35, 0.42)",
          }}
        >
          {showPin ? <PinIcon color={theme.colors.orange} size={28} /> : null}
          <span
            style={{
              fontFamily: theme.fonts.display,
              fontSize: 32,
              fontWeight: 700,
              color: theme.colors.white,
              letterSpacing: "-0.01em",
            }}
          >
            {label}
          </span>
        </div>
      </MotionEntrance>
    </div>
  );
};
