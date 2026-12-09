import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { BgMesh, MotionEntrance, PinIcon } from "./MotionPrimitives";

/**
 * Beat 4 (17s - 25s): Deterministic placeholder when clip_b.mp4 is not yet supplied.
 * Replace with <OffthreadVideo src={staticFile("clips/clip_b.mp4")} muted /> once captured.
 */
export const ClipBPlaceholder: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tapP = spring({
    frame: frame - 12,
    fps,
    config: theme.spring.bouncy,
  });

  const pulse = Math.sin(frame / 10) * 0.03 + 1;
  const tapScale = interpolate(tapP, [0, 1], [0.88, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <BgMesh variant="dark" />
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 90px",
        }}
      >
        <MotionEntrance delay={0} exitFrames={10}>
          <div
            style={{
              width: 760,
              borderRadius: 48,
              backgroundColor: theme.colors.charcoal,
              border: `4px solid ${theme.colors.purple}`,
              padding: "44px 40px",
              boxShadow: `0 24px 64px ${theme.colors.purpleGlow}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 24,
              transform: `scale(${tapScale})`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                backgroundColor: theme.colors.purple,
                padding: "12px 26px",
                borderRadius: 999,
              }}
            >
              <PinIcon color={theme.colors.orange} size={28} />
              <span
                style={{
                  fontFamily: theme.fonts.display,
                  fontSize: 28,
                  fontWeight: 700,
                  color: theme.colors.white,
                }}
              >
                meelTe App Capture — Clip B Pending
              </span>
            </div>

            <div
              style={{
                width: "100%",
                borderRadius: 28,
                backgroundColor: theme.colors.lavender,
                padding: "36px 32px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 14,
                transform: `scale(${pulse})`,
              }}
            >
              <span
                style={{
                  fontFamily: theme.fonts.display,
                  fontSize: 44,
                  fontWeight: 800,
                  color: theme.colors.purple,
                  textAlign: "center",
                }}
              >
                Meera Mitti Ghar
              </span>
              <span
                style={{
                  fontFamily: theme.fonts.body,
                  fontSize: 26,
                  fontWeight: 600,
                  color: theme.colors.charcoal,
                  textAlign: "center",
                  lineHeight: 1.4,
                }}
              >
                Drop live app screen recording at{" "}
                <span style={{ color: theme.colors.purple, fontWeight: 700 }}>
                  public/clips/clip_b.mp4
                </span>
              </span>
            </div>
          </div>
        </MotionEntrance>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
