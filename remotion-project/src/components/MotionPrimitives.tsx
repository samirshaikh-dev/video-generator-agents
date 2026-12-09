import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../theme";

// ---------------------------------------------------------------------------
// 1. Background Mesh (Layer 1 — never a flat solid background)
// ---------------------------------------------------------------------------
export const BgMesh: React.FC<{ variant?: "dark" | "light" }> = ({
  variant = "dark",
}) => {
  const frame = useCurrentFrame();
  const d1 = Math.sin(frame / 55) * 50;
  const d2 = Math.cos(frame / 70) * 40;
  const baseBg = variant === "light" ? theme.colors.lavender : theme.colors.charcoal;

  return (
    <AbsoluteFill style={{ backgroundColor: baseBg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: 1100,
          height: 1100,
          borderRadius: "50%",
          top: -400,
          left: -280 + d1,
          filter: "blur(60px)",
          background: `radial-gradient(circle, ${theme.colors.purple}38, transparent 65%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          bottom: -350,
          right: -240 - d2,
          filter: "blur(70px)",
          background: `radial-gradient(circle, ${theme.colors.orange}28, transparent 65%)`,
        }}
      />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 2. Ken Burns Still Wrapper (Layer 2 — every still image moves smoothly)
// ---------------------------------------------------------------------------
export const KenBurns: React.FC<{
  src: string;
  zoomFrom?: number;
  zoomTo?: number;
  panX?: number;
}> = ({ src, zoomFrom = 1, zoomTo = 1.07, panX = -18 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const scale = interpolate(frame, [0, durationInFrames], [zoomFrom, zoomTo], {
    easing: theme.ease.inOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const translateX = interpolate(frame, [0, durationInFrames], [0, panX], {
    easing: theme.ease.inOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <Img
      src={staticFile(src)}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        transform: `scale(${scale}) translateX(${translateX}px)`,
      }}
    />
  );
};

// ---------------------------------------------------------------------------
// 3. Entrance & Exit Wrapper (2-3 animated properties, never lone opacity)
// ---------------------------------------------------------------------------
export const MotionEntrance: React.FC<{
  delay?: number;
  exitFrames?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay = 0, exitFrames = 10, children, style }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enterP = spring({
    frame: frame - delay,
    fps,
    config: theme.spring.smooth,
  });

  const exitStart = Math.max(delay + 12, durationInFrames - exitFrames);
  const exitO = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    easing: theme.ease.in,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitY = interpolate(frame, [exitStart, durationInFrames], [0, -24], {
    easing: theme.ease.in,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const opacity = Math.min(enterP, exitO);
  const translateY =
    interpolate(enterP, [0, 1], [32, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) + exitY;
  const scale = interpolate(enterP, [0, 1], [0.94, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 4. Color Grade Overlay (Layer 4 — unifies photography & UI)
// ---------------------------------------------------------------------------
export const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        backgroundColor: theme.colors.purple,
        mixBlendMode: "soft-light",
        opacity: 0.12,
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(23,25,35,0.22) 0%, transparent 26%, transparent 70%, rgba(23,25,35,0.34) 100%)",
      }}
    />
  </AbsoluteFill>
);

// ---------------------------------------------------------------------------
// 5. Procedural Grain & Vignette (Layer 5 — topmost texture)
// ---------------------------------------------------------------------------
export const GrainAndVignette: React.FC = () => {
  const frame = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.45'/%3E%3C/svg%3E")`;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          backgroundImage: noise,
          backgroundSize: "220px",
          backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`,
          opacity: 0.04,
          mixBlendMode: "overlay",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 58%, rgba(23,25,35,0.28) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 6. Crisp Brand-Colored SVG Icons (No platform emojis)
// ---------------------------------------------------------------------------
export const PinIcon: React.FC<{ color?: string; size?: number }> = ({
  color = theme.colors.orange,
  size = 28,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z"
      fill={color}
    />
  </svg>
);

export const BoxBrokenIcon: React.FC<{ color?: string; size?: number }> = ({
  color = theme.colors.orange,
  size = 28,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M3 7l9-4 9 4v10l-9 4-9-4V7z"
      stroke={color}
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M12 3v8l3 2-2 4" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const PhoneIcon: React.FC<{ color?: string; size?: number }> = ({
  color = theme.colors.orange,
  size = 28,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect
      x="6"
      y="2"
      width="12"
      height="20"
      rx="3"
      stroke={color}
      strokeWidth="2.2"
    />
    <circle cx="12" cy="18" r="1.2" fill={color} />
  </svg>
);

export const SparkleIcon: React.FC<{ color?: string; size?: number }> = ({
  color = theme.colors.orange,
  size = 28,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z"
      fill={color}
    />
  </svg>
);
