import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { MotionEntrance } from "./MotionPrimitives";

/**
 * Beat 6 (34s - 40s): Deterministic meelTe Branded End-Card.
 * Reserves a clean logo zone ('logo pending') without fabricating the meelTe logo.
 */
export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const arcDrift = Math.sin(frame / 18) * 18;
  const badgeP1 = spring({ frame: frame - 14, fps, config: theme.spring.bouncy });
  const badgeP2 = spring({ frame: frame - 20, fps, config: theme.spring.bouncy });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.colors.purple,
        overflow: "hidden",
      }}
    >
      {/* Subtle warm orange light arcs */}
      <div
        style={{
          position: "absolute",
          width: 1100,
          height: 1100,
          borderRadius: "50%",
          top: -420 + arcDrift,
          right: -340,
          background: `radial-gradient(circle, ${theme.colors.orangeGlow}, transparent 65%)`,
          filter: "blur(45px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          bottom: -360 - arcDrift,
          left: -260,
          background: `radial-gradient(circle, ${theme.colors.orangeGlow}, transparent 68%)`,
          filter: "blur(55px)",
        }}
      />

      {/* Centered end-card stack */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 84px",
          gap: 36,
        }}
      >
        {/* Reserved Logo Zone (logo pending) */}
        <MotionEntrance delay={0} exitFrames={8}>
          <div
            style={{
              width: 360,
              height: 128,
              borderRadius: 28,
              border: `3px dashed ${theme.colors.orange}`,
              backgroundColor: "rgba(23, 25, 35, 0.24)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
          >
            <span
              style={{
                fontFamily: theme.fonts.display,
                fontSize: 44,
                fontWeight: 800,
                color: theme.colors.white,
                letterSpacing: "-0.02em",
              }}
            >
              meelTe
            </span>
            <span
              style={{
                fontFamily: theme.fonts.body,
                fontSize: 20,
                fontWeight: 600,
                color: theme.colors.orange,
              }}
            >
              logo pending
            </span>
          </div>
        </MotionEntrance>

        {/* Headline */}
        <MotionEntrance delay={6} exitFrames={8}>
          <div
            style={{
              fontFamily: theme.fonts.display,
              fontSize: 72,
              fontWeight: 800,
              color: theme.colors.white,
              textAlign: "center",
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
            }}
          >
            Download meelTe
          </div>
        </MotionEntrance>

        {/* Store Badges */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            gap: 24,
            marginTop: 8,
          }}
        >
          {/* Google Play Badge */}
          <div
            style={{
              opacity: badgeP1,
              transform: `translateY(${interpolate(badgeP1, [0, 1], [24, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}px) scale(${interpolate(badgeP1, [0, 1], [0.92, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })})`,
              backgroundColor: theme.colors.charcoal,
              border: `2px solid ${theme.colors.white}`,
              borderRadius: 20,
              padding: "18px 30px",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <svg width={34} height={34} viewBox="0 0 24 24" fill="none">
              <path d="M4 3.5L19.5 12L4 20.5V3.5Z" fill={theme.colors.orange} />
            </svg>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontFamily: theme.fonts.body,
                  fontSize: 16,
                  fontWeight: 600,
                  color: theme.colors.whiteDim,
                }}
              >
                GET IT ON
              </span>
              <span
                style={{
                  fontFamily: theme.fonts.display,
                  fontSize: 28,
                  fontWeight: 700,
                  color: theme.colors.white,
                }}
              >
                Play Store
              </span>
            </div>
          </div>

          {/* App Store Badge */}
          <div
            style={{
              opacity: badgeP2,
              transform: `translateY(${interpolate(badgeP2, [0, 1], [24, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}px) scale(${interpolate(badgeP2, [0, 1], [0.92, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })})`,
              backgroundColor: theme.colors.charcoal,
              border: `2px solid ${theme.colors.white}`,
              borderRadius: 20,
              padding: "18px 30px",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <svg width={34} height={34} viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="13" r="7" fill={theme.colors.white} />
              <path
                d="M12 4.5C13.2 4.5 14.5 3.6 14.8 2.5C13.6 2.6 12.3 3.5 12 4.5Z"
                fill={theme.colors.orange}
              />
            </svg>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontFamily: theme.fonts.body,
                  fontSize: 16,
                  fontWeight: 600,
                  color: theme.colors.whiteDim,
                }}
              >
                DOWNLOAD ON THE
              </span>
              <span
                style={{
                  fontFamily: theme.fonts.display,
                  fontSize: 28,
                  fontWeight: 700,
                  color: theme.colors.white,
                }}
              >
                App Store
              </span>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
