import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "./theme";
import {
  BgMesh,
  BoxBrokenIcon,
  Grade,
  GrainAndVignette,
  KenBurns,
  MotionEntrance,
  PhoneIcon,
  PinIcon,
  SparkleIcon,
} from "./components/MotionPrimitives";

// ---------------------------------------------------------------------------
// 1. WORD-LEVEL CAPTION TIMELINE (40.0s @ 30fps = 1200 frames)
// ---------------------------------------------------------------------------
interface CaptionWord {
  word: string;
  start: number;
  end: number;
}

interface CaptionBeat {
  speaker: string;
  startSec: number;
  endSec: number;
  words: CaptionWord[];
}

function buildWords(text: string, startSec: number, endSec: number): CaptionWord[] {
  const raw = text.split(" ");
  const step = (endSec - startSec) / raw.length;
  return raw.map((word, idx) => ({
    word,
    start: startSec + idx * step,
    end: startSec + (idx + 1) * step,
  }));
}

const CAPTION_BEATS: CaptionBeat[] = [
  {
    speaker: "Priya",
    startSec: 0.3,
    endSec: 2.8,
    words: buildWords("Parcel toota hai, andar sab choor!", 0.3, 2.8),
  },
  {
    speaker: "Neha",
    startSec: 3.3,
    endSec: 6.0,
    words: buildWords("Toota mug? meelTe download kar le!", 3.3, 6.0),
  },
  {
    speaker: "Priya",
    startSec: 6.2,
    endSec: 9.6,
    words: buildWords("Par photo dekh ke kaise bharosa karun?", 6.2, 9.6),
  },
  {
    speaker: "Neha",
    startSec: 10.4,
    endSec: 16.4,
    words: buildWords(
      "meelTe pe paas ki dukaan ka offer aur address dekh, jaake le!",
      10.4,
      16.4
    ),
  },
  {
    speaker: "Priya (VO)",
    startSec: 18.0,
    endSec: 24.0,
    words: buildWords(
      "Meera Mitti Ghar... pehle haath mein dekh ke loongi!",
      18.0,
      24.0
    ),
  },
  {
    speaker: "Priya",
    startSec: 26.6,
    endSec: 30.8,
    words: buildWords(
      "Meera ji, meelTe pe yeh mug offer dekha—yehi chahiye tha!",
      26.6,
      30.8
    ),
  },
  {
    speaker: "Meera",
    startSec: 31.1,
    endSec: 33.7,
    words: buildWords("Khud dekh kar lijiye!", 31.1, 33.7),
  },
  {
    speaker: "Voiceover",
    startSec: 34.4,
    endSec: 39.6,
    words: buildWords(
      "Download the meelTe app. Now available on Play Store and App Store.",
      34.4,
      39.6
    ),
  },
];

// ---------------------------------------------------------------------------
// 2. ANIMATED KARAOKE CAPTIONS (Safe Zone: middle-lower 9:16 band)
// ---------------------------------------------------------------------------
const AnimatedCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const active = CAPTION_BEATS.find(
    (b) => currentSec >= b.startSec && currentSec <= b.endSec
  );
  if (!active) return null;

  const beatStartFrame = Math.round(active.startSec * fps);
  const enterP = spring({
    frame: frame - beatStartFrame,
    fps,
    config: theme.spring.snappy,
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 1310,
        left: 64,
        right: 64,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        zIndex: 60,
        opacity: enterP,
        transform: `translateY(${interpolate(enterP, [0, 1], [18, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}px)`,
      }}
    >
      {/* Speaker tag */}
      <div
        style={{
          backgroundColor: theme.colors.purple,
          color: theme.colors.white,
          fontFamily: theme.fonts.body,
          fontWeight: 700,
          fontSize: 22,
          padding: "5px 18px",
          borderRadius: 999,
          letterSpacing: "0.02em",
        }}
      >
        {active.speaker}
      </div>

      {/* Caption pill */}
      <div
        style={{
          backgroundColor: theme.colors.charcoalScrim,
          padding: "18px 32px",
          borderRadius: 24,
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          justifyContent: "center",
          maxWidth: 920,
          border: `1.5px solid rgba(244, 239, 253, 0.14)`,
        }}
      >
        {active.words.map((w, idx) => {
          const isWordActive = currentSec >= w.start && currentSec <= w.end;
          const wordPassed = currentSec > w.end;

          const pop = spring({
            frame: frame - Math.round(w.start * fps),
            fps,
            config: theme.spring.snappy,
          });

          const scale = isWordActive
            ? interpolate(pop, [0, 1], [1, 1.12], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : 1;

          return (
            <span
              key={idx}
              style={{
                fontFamily: theme.fonts.display,
                fontWeight: 800,
                fontSize: 42,
                lineHeight: 1.2,
                color: isWordActive
                  ? theme.colors.orange
                  : wordPassed
                    ? theme.colors.white
                    : theme.colors.whiteDim,
                transform: `scale(${scale})`,
                display: "inline-block",
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 3. TOP SAFE-ZONE ON-SCREEN TEXT PILL
// ---------------------------------------------------------------------------
const TopCalloutPill: React.FC<{
  text: string;
  icon: React.ReactNode;
}> = ({ text, icon }) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame / 24) * 2.5;

  return (
    <MotionEntrance
      delay={4}
      exitFrames={10}
      style={{
        position: "absolute",
        top: 150,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        zIndex: 55,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          backgroundColor: theme.colors.charcoalScrim,
          border: `2px solid ${theme.colors.orange}`,
          padding: "14px 28px",
          borderRadius: 999,
          transform: `translateY(${breathe}px)`,
        }}
      >
        {icon}
        <span
          style={{
            fontFamily: theme.fonts.display,
            fontWeight: 700,
            fontSize: 32,
            color: theme.colors.white,
            letterSpacing: "-0.01em",
          }}
        >
          {text}
        </span>
      </div>
    </MotionEntrance>
  );
};

// ---------------------------------------------------------------------------
// 4. BEAT SCENES
// ---------------------------------------------------------------------------

// Beat 1: 0–3s (90 frames) — Crushed parcel & broken ceramic mug
const Beat1Hook: React.FC = () => {
  return (
    <AbsoluteFill>
      <KenBurns src="scenes/touch-scene-1-3d.jpg" zoomFrom={1} zoomTo={1.08} panX={-16} />
      <TopCalloutPill text="Delivered. Broken." icon={<BoxBrokenIcon />} />

      {/* Set-dressing sticker badge: "Fragile: Ceramic" */}
      <MotionEntrance
        delay={8}
        exitFrames={8}
        style={{
          position: "absolute",
          top: 1120,
          right: 210,
          zIndex: 45,
        }}
      >
        <div
          style={{
            backgroundColor: theme.colors.lavender,
            color: theme.colors.charcoal,
            border: `2px solid ${theme.colors.charcoal}`,
            padding: "8px 18px",
            borderRadius: 10,
            fontFamily: theme.fonts.body,
            fontWeight: 700,
            fontSize: 22,
            transform: "rotate(-4deg)",
          }}
        >
          Fragile: Ceramic
        </div>
      </MotionEntrance>
    </AbsoluteFill>
  );
};

// Beat 2: 3–10s (210 frames) — Neha suggests meelTe, Priya doubts photos
const Beat2SolutionIntro: React.FC = () => {
  return (
    <AbsoluteFill>
      <KenBurns src="scenes/touch-scene-2-3d.jpg" zoomFrom={1.07} zoomTo={1} panX={18} />
      <TopCalloutPill text="meelTe download kar le!" icon={<PhoneIcon />} />
    </AbsoluteFill>
  );
};

// Beat 3: 10–17s (210 frames) — Neha explains nearby offers & address
const Beat3NearbyOffers: React.FC = () => {
  return (
    <AbsoluteFill>
      <KenBurns src="characters/neha-3d.jpg" zoomFrom={1} zoomTo={1.08} panX={-14} />
      <TopCalloutPill text="Nearby Offers • Address" icon={<PinIcon />} />
    </AbsoluteFill>
  );
};

// Beat 4: 17–25s (240 frames) — App Recording Mockup (Icon Tap -> Clip B Hold)
const Beat4AppClipB: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase A (0–40): Home screen -> tap meelTe icon at frame 18
  // Phase B (40–120): Nearby feed -> tap Meera Mitti Ghar card at frame 75
  // Phase C (120–240): Clean 4s hold on Meera Mitti Ghar offer details
  const showDetail = frame >= 82;
  const showFeed = frame >= 30 && frame < 82;

  const phoneEnter = spring({
    frame,
    fps,
    config: theme.spring.smooth,
  });

  const tap1Scale =
    frame >= 15 && frame <= 26
      ? interpolate(frame, [15, 20, 26], [1, 0.9, 1], {
          easing: theme.ease.out,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const tap2Scale =
    frame >= 72 && frame <= 82
      ? interpolate(frame, [72, 77, 82], [1, 0.95, 1], {
          easing: theme.ease.out,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const detailPop = spring({
    frame: frame - 82,
    fps,
    config: theme.spring.smooth,
  });

  return (
    <AbsoluteFill>
      <BgMesh variant="dark" />
      <TopCalloutPill text="Meera Mitti Ghar" icon={<PinIcon />} />

      {/* Centered 9:16 Phone Mockup inside Safe Zone */}
      <div
        style={{
          position: "absolute",
          top: 345,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: phoneEnter,
          transform: `translateY(${interpolate(phoneEnter, [0, 1], [60, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}px) scale(${interpolate(phoneEnter, [0, 1], [0.92, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })})`,
          zIndex: 40,
        }}
      >
        <div
          style={{
            width: 560,
            height: 910,
            borderRadius: 48,
            backgroundColor: theme.colors.lavender,
            border: `10px solid ${theme.colors.charcoal}`,
            boxShadow: `0 30px 80px ${theme.colors.purpleGlow}`,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            position: "relative",
          }}
        >
          {/* Phone Top Status Bar */}
          <div
            style={{
              height: 52,
              backgroundColor: theme.colors.purple,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 28px",
              color: theme.colors.white,
              fontFamily: theme.fonts.body,
              fontWeight: 700,
              fontSize: 20,
            }}
          >
            <span>meelTe</span>
            <span>Nearby</span>
          </div>

          {/* PHASE A: Home Screen App Icon */}
          {!showFeed && !showDetail && (
            <div
              style={{
                flex: 1,
                backgroundColor: theme.colors.charcoal,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 20,
              }}
            >
              <div
                style={{
                  width: 140,
                  height: 140,
                  borderRadius: 34,
                  backgroundColor: theme.colors.purple,
                  border: `4px solid ${theme.colors.orange}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `scale(${tap1Scale})`,
                }}
              >
                <span
                  style={{
                    fontFamily: theme.fonts.display,
                    fontWeight: 800,
                    fontSize: 32,
                    color: theme.colors.white,
                  }}
                >
                  meelTe
                </span>
              </div>
              <span
                style={{
                  fontFamily: theme.fonts.body,
                  fontWeight: 600,
                  fontSize: 24,
                  color: theme.colors.white,
                }}
              >
                Tap to open meelTe
              </span>
            </div>
          )}

          {/* PHASE B: Nearby Feed */}
          {showFeed && (
            <div
              style={{
                flex: 1,
                padding: 24,
                display: "flex",
                flexDirection: "column",
                gap: 18,
              }}
            >
              <div
                style={{
                  fontFamily: theme.fonts.display,
                  fontWeight: 800,
                  fontSize: 26,
                  color: theme.colors.charcoal,
                }}
              >
                Local Offers Near You
              </div>
              <div
                style={{
                  backgroundColor: theme.colors.white,
                  borderRadius: 24,
                  padding: 18,
                  border: `3px solid ${theme.colors.orange}`,
                  transform: `scale(${tap2Scale})`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                <div
                  style={{
                    height: 360,
                    borderRadius: 18,
                    overflow: "hidden",
                  }}
                >
                  <Img
                    src={staticFile("scenes/touch-scene-4-3d.jpg")}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>
                <div
                  style={{
                    fontFamily: theme.fonts.display,
                    fontWeight: 800,
                    fontSize: 28,
                    color: theme.colors.purple,
                  }}
                >
                  Meera Mitti Ghar
                </div>
                <div
                  style={{
                    fontFamily: theme.fonts.body,
                    fontWeight: 600,
                    fontSize: 20,
                    color: theme.colors.charcoal,
                  }}
                >
                  Pastel Ceramic Mugs • Tap to view offer
                </div>
              </div>
            </div>
          )}

          {/* PHASE C: Clip B — Clean 3s+ Hold on Meera Mitti Ghar Offer Card */}
          {showDetail && (
            <div
              style={{
                flex: 1,
                padding: 24,
                display: "flex",
                flexDirection: "column",
                gap: 16,
                opacity: detailPop,
                transform: `translateY(${interpolate(detailPop, [0, 1], [24, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}px)`,
              }}
            >
              <div
                style={{
                  height: 390,
                  borderRadius: 24,
                  overflow: "hidden",
                  border: `2px solid ${theme.colors.purple}`,
                }}
              >
                <Img
                  src={staticFile("scenes/touch-scene-4-3d.jpg")}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>

              <div
                style={{
                  display: "inline-block",
                  alignSelf: "flex-start",
                  backgroundColor: theme.colors.orange,
                  color: theme.colors.charcoal,
                  fontFamily: theme.fonts.display,
                  fontWeight: 800,
                  fontSize: 22,
                  padding: "8px 18px",
                  borderRadius: 999,
                }}
              >
                Today's Local Offer
              </div>

              <div
                style={{
                  fontFamily: theme.fonts.display,
                  fontWeight: 800,
                  fontSize: 36,
                  color: theme.colors.purple,
                  lineHeight: 1.1,
                }}
              >
                Meera Mitti Ghar
              </div>

              <div
                style={{
                  fontFamily: theme.fonts.body,
                  fontWeight: 600,
                  fontSize: 22,
                  color: theme.colors.charcoal,
                  lineHeight: 1.35,
                }}
              >
                Hand-glazed Pastel Ceramic Mugs — Check offer &amp; feel in store before buying.
              </div>

              <div
                style={{
                  marginTop: "auto",
                  backgroundColor: theme.colors.white,
                  borderRadius: 18,
                  padding: "14px 18px",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  border: `1.5px solid ${theme.colors.purple}`,
                }}
              >
                <PinIcon color={theme.colors.purple} size={26} />
                <span
                  style={{
                    fontFamily: theme.fonts.body,
                    fontWeight: 700,
                    fontSize: 20,
                    color: theme.colors.charcoal,
                  }}
                >
                  12th Main Road, Neighbourhood Market
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Beat 5: 25–34s (270 frames) — "Thodi der baad..." + Shop Visit
const Beat5ShopVisit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // First 42 frames (1.4s): Time-jump card "Thodi der baad..."
  const isTimeCard = frame < 42;
  const cardScale = spring({
    frame,
    fps,
    config: theme.spring.bouncy,
  });

  if (isTimeCard) {
    return (
      <AbsoluteFill>
        <BgMesh variant="dark" />
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
            transform: `scale(${interpolate(cardScale, [0, 1], [0.88, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })})`,
          }}
        >
          <div
            style={{
              width: 96,
              height: 8,
              borderRadius: 999,
              backgroundColor: theme.colors.orange,
            }}
          />
          <div
            style={{
              fontFamily: theme.fonts.display,
              fontWeight: 800,
              fontSize: 64,
              color: theme.colors.white,
              letterSpacing: "-0.02em",
            }}
          >
            Thodi der baad...
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill>
      <KenBurns src="scenes/touch-scene-4-3d.jpg" zoomFrom={1.06} zoomTo={1} panX={14} />

      {/* Shop Signboard matching Clip B letter-for-letter */}
      <MotionEntrance
        delay={46}
        exitFrames={10}
        style={{
          position: "absolute",
          top: 190,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          zIndex: 50,
        }}
      >
        <div
          style={{
            backgroundColor: theme.colors.lavender,
            border: `3px solid ${theme.colors.purple}`,
            padding: "12px 32px",
            borderRadius: 16,
            fontFamily: theme.fonts.display,
            fontWeight: 800,
            fontSize: 34,
            color: theme.colors.purple,
          }}
        >
          Meera Mitti Ghar
        </div>
      </MotionEntrance>

      <MotionEntrance
        delay={54}
        exitFrames={10}
        style={{
          position: "absolute",
          top: 285,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          zIndex: 55,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            backgroundColor: theme.colors.charcoalScrim,
            border: `2px solid ${theme.colors.orange}`,
            padding: "12px 26px",
            borderRadius: 999,
          }}
        >
          <SparkleIcon />
          <span
            style={{
              fontFamily: theme.fonts.display,
              fontWeight: 700,
              fontSize: 28,
              color: theme.colors.white,
            }}
          >
            Touch &amp; Smile
          </span>
        </div>
      </MotionEntrance>
    </AbsoluteFill>
  );
};

// Beat 6: 34–40s (180 frames) — Clean Branded End Card (Music Silence)
const Beat6EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({
    frame,
    fps,
    config: theme.spring.smooth,
  });

  const badge1 = spring({
    frame: frame - 8,
    fps,
    config: theme.spring.bouncy,
  });

  const badge2 = spring({
    frame: frame - 14,
    fps,
    config: theme.spring.bouncy,
  });

  return (
    <AbsoluteFill>
      <BgMesh variant="light" />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 80px",
          gap: 36,
          opacity: cardEnter,
          transform: `translateY(${interpolate(cardEnter, [0, 1], [28, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}px)`,
        }}
      >
        {/* Reserved Logo Zone (Brand rule: never fabricate logo; mark logo pending) */}
        <div
          style={{
            padding: "22px 44px",
            borderRadius: 24,
            backgroundColor: theme.colors.purple,
            border: `3px dashed ${theme.colors.orange}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
          }}
        >
          <span
            style={{
              fontFamily: theme.fonts.display,
              fontWeight: 800,
              fontSize: 56,
              color: theme.colors.white,
              letterSpacing: "-0.02em",
            }}
          >
            meelTe
          </span>
          <span
            style={{
              fontFamily: theme.fonts.body,
              fontWeight: 600,
              fontSize: 16,
              color: theme.colors.lavender,
              opacity: 0.85,
            }}
          >
            logo pending
          </span>
        </div>

        {/* Exact CTA Headline */}
        <div
          style={{
            fontFamily: theme.fonts.display,
            fontWeight: 800,
            fontSize: 72,
            color: theme.colors.charcoal,
            textAlign: "center",
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
          }}
        >
          Download meelTe
        </div>

        {/* Official-Style Store Badges */}
        <div style={{ display: "flex", gap: 24, marginTop: 8 }}>
          <div
            style={{
              backgroundColor: theme.colors.charcoal,
              color: theme.colors.white,
              padding: "18px 34px",
              borderRadius: 18,
              border: `2px solid ${theme.colors.purple}`,
              fontFamily: theme.fonts.display,
              fontWeight: 700,
              fontSize: 28,
              transform: `scale(${badge1})`,
            }}
          >
            Google Play
          </div>
          <div
            style={{
              backgroundColor: theme.colors.charcoal,
              color: theme.colors.white,
              padding: "18px 34px",
              borderRadius: 18,
              border: `2px solid ${theme.colors.orange}`,
              fontFamily: theme.fonts.display,
              fontWeight: 700,
              fontSize: 28,
              transform: `scale(${badge2})`,
            }}
          >
            App Store
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 5. MAIN 40-SECOND COMPOSITION (1200 frames @ 30fps)
// ---------------------------------------------------------------------------
export const TouchBeforeYouBuy: React.FC = () => {
  const frame = useCurrentFrame();

  // Acoustic guitar bed: 3.0s (90) to 34.0s (1020), swells gently at 25s (750),
  // cuts completely to silence at 34.0s (1020).
  const musicVolume =
    frame < 90 || frame >= 1020
      ? 0
      : frame >= 750
        ? interpolate(frame, [750, 960, 1014, 1020], [0.24, 0.34, 0.34, 0], {
            easing: theme.ease.inOut,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : 0.24;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.charcoal, overflow: "hidden" }}>
      {/* VISUAL TIMELINE (0–40s / 0–1200 frames) */}
      <Sequence from={0} durationInFrames={90}>
        <Beat1Hook />
      </Sequence>
      <Sequence from={90} durationInFrames={210}>
        <Beat2SolutionIntro />
      </Sequence>
      <Sequence from={300} durationInFrames={210}>
        <Beat3NearbyOffers />
      </Sequence>
      <Sequence from={510} durationInFrames={240}>
        <Beat4AppClipB />
      </Sequence>
      <Sequence from={750} durationInFrames={270}>
        <Beat5ShopVisit />
      </Sequence>
      <Sequence from={1020} durationInFrames={180}>
        <Beat6EndCard />
      </Sequence>

      {/* LAYER 3: ANIMATED KARAOKE CAPTIONS */}
      <AnimatedCaptions />

      {/* LAYER 4 & 5: COLOR GRADE + PROCEDURAL GRAIN + VIGNETTE */}
      <Grade />
      <GrainAndVignette />

      {/* AUDIO TIMELINE */}
      {/* Background acoustic guitar bed (3s -> 34s, cut to silence at 34.0s) */}
      <Sequence from={90} durationInFrames={930}>
        <Audio src={staticFile("audio/touch/music_guitar.wav")} volume={musicVolume} />
      </Sequence>

      {/* SFX Cues */}
      <Sequence from={3}>
        <Audio src={staticFile("audio/touch/sfx_box_thud_rattle.wav")} volume={0.85} />
      </Sequence>
      <Sequence from={87}>
        <Audio src={staticFile("audio/touch/sfx_whoosh.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={297}>
        <Audio src={staticFile("audio/touch/sfx_whoosh.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={507}>
        <Audio src={staticFile("audio/touch/sfx_whoosh.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={528}>
        <Audio src={staticFile("audio/touch/sfx_ui_tap.wav")} volume={0.85} />
      </Sequence>
      <Sequence from={585}>
        <Audio src={staticFile("audio/touch/sfx_ui_tap.wav")} volume={0.85} />
      </Sequence>
      <Sequence from={810}>
        <Audio src={staticFile("audio/touch/sfx_doorbell.wav")} volume={0.75} />
      </Sequence>
      <Sequence from={900}>
        <Audio src={staticFile("audio/touch/sfx_ceramic_tap.wav")} volume={0.85} />
      </Sequence>
      <Sequence from={1014}>
        <Audio src={staticFile("audio/touch/sfx_transition_sting.wav")} volume={0.8} />
      </Sequence>

      {/* Per-Beat Voiceover Tracks */}
      <Sequence from={10}>
        <Audio src={staticFile("audio/touch/vo_01_priya.wav")} volume={1.0} />
      </Sequence>
      <Sequence from={98}>
        <Audio src={staticFile("audio/touch/vo_02a_neha.wav")} volume={1.0} />
      </Sequence>
      <Sequence from={185}>
        <Audio src={staticFile("audio/touch/vo_02b_priya.wav")} volume={1.0} />
      </Sequence>
      <Sequence from={312}>
        <Audio src={staticFile("audio/touch/vo_03_neha.wav")} volume={1.0} />
      </Sequence>
      <Sequence from={540}>
        <Audio src={staticFile("audio/touch/vo_04_priya.wav")} volume={1.0} />
      </Sequence>
      <Sequence from={798}>
        <Audio src={staticFile("audio/touch/vo_05a_priya.wav")} volume={1.0} />
      </Sequence>
      <Sequence from={933}>
        <Audio src={staticFile("audio/touch/vo_05b_meera.wav")} volume={1.0} />
      </Sequence>
      <Sequence from={1032}>
        <Audio src={staticFile("audio/touch/vo_06_cta.wav")} volume={1.0} />
      </Sequence>
    </AbsoluteFill>
  );
};

export default TouchBeforeYouBuy;
