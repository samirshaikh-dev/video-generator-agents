import React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  staticFile,
  useVideoConfig,
} from "remotion";
import { theme } from "./theme";
import { BeatBadge } from "./components/BeatBadge";
import { ClipBPlaceholder } from "./components/ClipBPlaceholder";
import { EndCard } from "./components/EndCard";
import {
  BgMesh,
  Grade,
  GrainAndVignette,
  MotionEntrance,
} from "./components/MotionPrimitives";
import { SafeCaptions } from "./components/SafeCaptions";

export const TouchBeforeYouBuy: React.FC = () => {
  const { fps } = useVideoConfig();

  // Exact beat timings derived from fps (30 fps -> 1200 frames = 40.0s)
  const s1From = 0;
  const s1Dur = Math.round(3.0 * fps); // 90

  const s2From = s1From + s1Dur; // 90 (3.0s)
  const s2Dur = Math.round(7.0 * fps); // 210

  const s3From = s2From + s2Dur; // 300 (10.0s)
  const s3Dur = Math.round(7.0 * fps); // 210

  const b4From = s3From + s3Dur; // 510 (17.0s)
  const b4Dur = Math.round(8.0 * fps); // 240

  const s4From = b4From + b4Dur; // 750 (25.0s)
  const s4Dur = Math.round(9.0 * fps); // 270
  const timeJumpDur = Math.round(1.0 * fps); // 30 frames (25.0s - 26.0s)

  const b6From = s4From + s4Dur; // 1020 (34.0s)
  const b6Dur = Math.round(6.0 * fps); // 180

  const videoStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  };

  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.charcoal }}>
      {/* Layer 1: Background Mesh */}
      <BgMesh variant="dark" />

      {/* Beat 1 (0 - 3s): Kitchen Problem Hook */}
      <Sequence from={s1From} durationInFrames={s1Dur}>
        <AbsoluteFill>
          <OffthreadVideo
            src={staticFile("clips/shot1.mp4")}
            muted
            style={videoStyle}
          />
          <BeatBadge label="Delivered. Broken." accent="orange" />
          {/* Set-dressing sticker overlay: Fragile: Ceramic */}
          <div
            style={{
              position: "absolute",
              top: 960,
              left: 96,
              pointerEvents: "none",
            }}
          >
            <MotionEntrance delay={6} exitFrames={8}>
              <div
                style={{
                  backgroundColor: theme.colors.white,
                  border: `3px solid ${theme.colors.orange}`,
                  borderRadius: 12,
                  padding: "8px 18px",
                  transform: "rotate(-4deg)",
                  boxShadow: "0 8px 20px rgba(23, 25, 35, 0.35)",
                }}
              >
                <span
                  style={{
                    fontFamily: theme.fonts.display,
                    fontSize: 22,
                    fontWeight: 800,
                    color: theme.colors.charcoal,
                    letterSpacing: "0.02em",
                  }}
                >
                  Fragile: Ceramic
                </span>
              </div>
            </MotionEntrance>
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* Beat 2 (3 - 10s): Peer Recommendation & Doubt */}
      <Sequence from={s2From} durationInFrames={s2Dur}>
        <AbsoluteFill>
          <OffthreadVideo
            src={staticFile("clips/shot2.mp4")}
            muted
            style={videoStyle}
          />
          <BeatBadge label="meelTe download kar le!" accent="purple" />
        </AbsoluteFill>
      </Sequence>

      {/* Beat 3 (10 - 17s): Nearby Solution */}
      <Sequence from={s3From} durationInFrames={s3Dur}>
        <AbsoluteFill>
          <OffthreadVideo
            src={staticFile("clips/shot3.mp4")}
            muted
            style={videoStyle}
          />
          <BeatBadge
            label="Nearby Offers • Address"
            showPin
            accent="orange"
          />
        </AbsoluteFill>
      </Sequence>

      {/* Beat 4 (17 - 25s): Real App Recording (Clip B Pending Placeholder) */}
      <Sequence from={b4From} durationInFrames={b4Dur}>
        <AbsoluteFill>
          {/* Once public/clips/clip_b.mp4 is added, swap ClipBPlaceholder for:
              <OffthreadVideo src={staticFile("clips/clip_b.mp4")} muted style={videoStyle} /> */}
          <ClipBPlaceholder />
          <BeatBadge label="Meera Mitti Ghar" showPin accent="purple" />
        </AbsoluteFill>
      </Sequence>

      {/* Beat 5 (25 - 34s): Time-Jump Card + In-Person Shop Discovery */}
      <Sequence from={s4From} durationInFrames={timeJumpDur}>
        <AbsoluteFill>
          <BgMesh variant="dark" />
          <AbsoluteFill
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <MotionEntrance delay={0} exitFrames={6}>
              <div
                style={{
                  backgroundColor: theme.colors.purple,
                  border: `3px solid ${theme.colors.orange}`,
                  borderRadius: 28,
                  padding: "28px 54px",
                  boxShadow: `0 20px 50px ${theme.colors.purpleGlow}`,
                }}
              >
                <span
                  style={{
                    fontFamily: theme.fonts.display,
                    fontSize: 54,
                    fontWeight: 800,
                    color: theme.colors.white,
                  }}
                >
                  Thodi der baad...
                </span>
              </div>
            </MotionEntrance>
          </AbsoluteFill>
        </AbsoluteFill>
      </Sequence>

      <Sequence
        from={s4From + timeJumpDur}
        durationInFrames={s4Dur - timeJumpDur}
      >
        <AbsoluteFill>
          <OffthreadVideo
            src={staticFile("clips/shot4.mp4")}
            muted
            style={videoStyle}
          />
          {/* Deterministic Shop Signboard matching Clip B letter-for-letter */}
          <div
            style={{
              position: "absolute",
              top: 132,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
              pointerEvents: "none",
            }}
          >
            <MotionEntrance delay={2} exitFrames={10}>
              <div
                style={{
                  backgroundColor: theme.colors.purple,
                  border: `2px solid ${theme.colors.orange}`,
                  borderRadius: 16,
                  padding: "10px 28px",
                  boxShadow: "0 8px 24px rgba(23, 25, 35, 0.45)",
                }}
              >
                <span
                  style={{
                    fontFamily: theme.fonts.display,
                    fontSize: 28,
                    fontWeight: 800,
                    color: theme.colors.white,
                  }}
                >
                  Meera Mitti Ghar
                </span>
              </div>
            </MotionEntrance>
          </div>
          <BeatBadge label="Touch & Smile" accent="orange" />
        </AbsoluteFill>
      </Sequence>

      {/* Beat 6 (34 - 40s): Branded End-Card */}
      <Sequence from={b6From} durationInFrames={b6Dur}>
        <EndCard />
      </Sequence>

      {/* Layer 4 & 5: Unified Color Grade + Procedural Grain & Vignette */}
      <Grade />
      <GrainAndVignette />

      {/* 9:16 Safe-Area Animated Captions (Y: 1200px - 1360px) */}
      <SafeCaptions />

      {/* Minimal Audio Mix: No continuous background music over conversation scenes.
          Once shot1.mp4-shot4.mp4 are regenerated with Hinglish lip-sync from prompt-package-v2.md,
          remove `muted` from OffthreadVideo and add Beat 4 & Beat 6 VO tracks here. */}

      {/* Motivated SFX */}
      <Sequence durationInFrames={36}>
        <Audio src={staticFile("audio/sfx_thud_rattle.wav")} volume={0.75} />
      </Sequence>
      <Sequence from={b4From} durationInFrames={15}>
        <Audio src={staticFile("audio/sfx_ui_tap.wav")} volume={0.7} />
      </Sequence>
      <Sequence from={Math.round(27.0 * fps)} durationInFrames={30}>
        <Audio src={staticFile("audio/sfx_doorbell_ting.wav")} volume={0.65} />
      </Sequence>
      <Sequence from={Math.round(30.0 * fps)} durationInFrames={15}>
        <Audio src={staticFile("audio/sfx_ceramic_tap.wav")} volume={0.7} />
      </Sequence>
      <Sequence from={Math.round(33.8 * fps)} durationInFrames={15}>
        <Audio src={staticFile("audio/sfx_sting.wav")} volume={0.8} />
      </Sequence>
    </AbsoluteFill>
  );
};
