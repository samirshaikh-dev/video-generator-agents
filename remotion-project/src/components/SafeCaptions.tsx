import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../theme";

export interface CaptionCue {
  startSec: number;
  endSec: number;
  speaker?: string;
  text: string;
}

export const CAPTION_CUES: CaptionCue[] = [
  {
    startSec: 0.0,
    endSec: 3.0,
    speaker: "Priya",
    text: "Parcel toota hai, andar sab choor!",
  },
  {
    startSec: 3.0,
    endSec: 6.2,
    speaker: "Neha",
    text: "Toota mug? meelTe download kar le!",
  },
  {
    startSec: 6.2,
    endSec: 10.0,
    speaker: "Priya",
    text: "Par photo dekh ke kaise bharosa karun?",
  },
  {
    startSec: 10.0,
    endSec: 17.0,
    speaker: "Neha",
    text: "meelTe pe paas ki dukaan ka offer aur address dekh, jaake le!",
  },
  {
    startSec: 17.0,
    endSec: 25.0,
    speaker: "Priya (VO)",
    text: "Meera Mitti Ghar... pehle haath mein dekh ke loongi!",
  },
  {
    startSec: 26.0,
    endSec: 31.2,
    speaker: "Priya",
    text: "Meera ji, meelTe pe yeh mug offer dekha—yehi chahiye tha!",
  },
  {
    startSec: 31.2,
    endSec: 34.0,
    speaker: "Meera",
    text: "Khud dekh kar lijiye!",
  },
  {
    startSec: 34.0,
    endSec: 40.0,
    text: "Download the meelTe app. Now available on Play Store and App Store.",
  },
];

/**
 * 9:16 Safe-Area Karaoke Captions strictly inside Y: 1200px - 1360px.
 */
export const SafeCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeCue = CAPTION_CUES.find((c) => {
    const startF = Math.round(c.startSec * fps);
    const endF = Math.round(c.endSec * fps);
    return frame >= startF && frame < endF;
  });

  if (!activeCue) {
    return null;
  }

  const startF = Math.round(activeCue.startSec * fps);
  const endF = Math.round(activeCue.endSec * fps);
  const localFrame = frame - startF;
  const totalCueFrames = Math.max(1, endF - startF);

  const enterP = spring({
    frame: localFrame,
    fps,
    config: theme.spring.snappy,
  });

  const exitStart = Math.max(8, totalCueFrames - 8);
  const exitO = interpolate(localFrame, [exitStart, totalCueFrames], [1, 0], {
    easing: theme.ease.in,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const opacity = Math.min(enterP, exitO);
  const translateY = interpolate(enterP, [0, 1], [16, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(enterP, [0, 1], [0.95, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const words = activeCue.text.split(" ");
  const activeWordIdx = Math.min(
    words.length - 1,
    Math.floor((localFrame / Math.max(1, totalCueFrames - 6)) * words.length)
  );

  return (
    <div
      style={{
        position: "absolute",
        top: 1200,
        left: 72,
        right: 72,
        height: 160,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
          backgroundColor: theme.colors.charcoalScrim,
          border: `2px solid ${theme.colors.purple}`,
          borderRadius: 24,
          padding: "16px 26px",
          maxWidth: 920,
          textAlign: "center",
          boxShadow: "0 12px 32px rgba(23, 25, 35, 0.45)",
        }}
      >
        {activeCue.speaker ? (
          <div
            style={{
              fontFamily: theme.fonts.body,
              fontSize: 22,
              fontWeight: 700,
              color: theme.colors.lavender,
              letterSpacing: "0.02em",
              marginBottom: 4,
            }}
          >
            {activeCue.speaker}
          </div>
        ) : null}
        <div
          style={{
            fontFamily: theme.fonts.display,
            fontSize: 34,
            fontWeight: 800,
            lineHeight: 1.25,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "6px 10px",
          }}
        >
          {words.map((word, idx) => {
            const isActive = idx === activeWordIdx;
            const isSpoken = idx < activeWordIdx;
            return (
              <span
                key={`${idx}-${word}`}
                style={{
                  color: isActive
                    ? theme.colors.orange
                    : isSpoken
                      ? theme.colors.white
                      : theme.colors.whiteDim,
                  transform: isActive ? "scale(1.06)" : "scale(1)",
                  display: "inline-block",
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
