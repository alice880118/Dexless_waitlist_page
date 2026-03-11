"use client";

import { useMemo } from "react";

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface AvatarConfig {
  eyeStyle: number;
  mouthStyle: number;
  hasHorns: boolean;
  hasAntenna: boolean;
  hasCrown: boolean;
  blinkSpeed: number;
  bounceSpeed: number;
  extraPixels: number[];
}

function generateConfig(seed: number): AvatarConfig {
  const rng = seededRandom(seed);
  return {
    eyeStyle: Math.floor(rng() * 5),
    mouthStyle: Math.floor(rng() * 5),
    hasHorns: rng() > 0.6,
    hasAntenna: rng() > 0.7,
    hasCrown: rng() > 0.8,
    blinkSpeed: 2 + rng() * 3,
    bounceSpeed: 1.5 + rng() * 2,
    extraPixels: Array.from({ length: Math.floor(rng() * 4) }, () =>
      Math.floor(rng() * 6)
    ),
  };
}

function hashString(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return Math.abs(hash);
}

function Eyes({
  style,
  stroke,
  blinkId,
}: {
  style: number;
  stroke: string;
  blinkId: string;
}) {
  const eyeVariants = [
    // 0: Square eyes
    <>
      <rect x="13" y="16" width="6" height="4" fill={stroke}>
        <animate
          attributeName="height"
          values="4;1;4"
          dur="3s"
          repeatCount="indefinite"
          id={blinkId}
        />
      </rect>
      <rect x="27" y="16" width="6" height="4" fill={stroke}>
        <animate
          attributeName="height"
          values="4;1;4"
          dur="3s"
          repeatCount="indefinite"
        />
      </rect>
    </>,
    // 1: Dot eyes
    <>
      <rect x="15" y="17" width="3" height="3" fill={stroke}>
        <animate
          attributeName="height"
          values="3;1;3"
          dur="2.5s"
          repeatCount="indefinite"
        />
      </rect>
      <rect x="29" y="17" width="3" height="3" fill={stroke}>
        <animate
          attributeName="height"
          values="3;1;3"
          dur="2.5s"
          repeatCount="indefinite"
        />
      </rect>
    </>,
    // 2: Wide eyes with pupils
    <>
      <rect x="12" y="15" width="8" height="5" fill={stroke} />
      <rect x="14" y="16" width="4" height="3" fill="white" opacity="0.8">
        <animate
          attributeName="x"
          values="14;16;14"
          dur="4s"
          repeatCount="indefinite"
        />
      </rect>
      <rect x="26" y="15" width="8" height="5" fill={stroke} />
      <rect x="28" y="16" width="4" height="3" fill="white" opacity="0.8">
        <animate
          attributeName="x"
          values="28;30;28"
          dur="4s"
          repeatCount="indefinite"
        />
      </rect>
    </>,
    // 3: Angry / angled eyes
    <>
      <rect x="13" y="14" width="2" height="2" fill={stroke} />
      <rect x="15" y="16" width="4" height="3" fill={stroke}>
        <animate
          attributeName="height"
          values="3;1;3"
          dur="3.5s"
          repeatCount="indefinite"
        />
      </rect>
      <rect x="33" y="14" width="2" height="2" fill={stroke} />
      <rect x="29" y="16" width="4" height="3" fill={stroke}>
        <animate
          attributeName="height"
          values="3;1;3"
          dur="3.5s"
          repeatCount="indefinite"
        />
      </rect>
    </>,
    // 4: Visor / single bar eye
    <>
      <rect x="12" y="16" width="24" height="3" fill={stroke} opacity="0.9">
        <animate
          attributeName="opacity"
          values="0.9;0.5;0.9"
          dur="2s"
          repeatCount="indefinite"
        />
      </rect>
      <rect x="15" y="17" width="3" height="1" fill="white" opacity="0.6">
        <animate
          attributeName="x"
          values="15;30;15"
          dur="3s"
          repeatCount="indefinite"
        />
      </rect>
    </>,
  ];
  return <>{eyeVariants[style % eyeVariants.length]}</>;
}

function Mouth({ style, stroke }: { style: number; stroke: string }) {
  const variants = [
    // 0: Flat line
    <rect key="m0" x="16" y="26" width="14" height="2" fill={stroke}>
      <animate
        attributeName="width"
        values="14;10;14"
        dur="4s"
        repeatCount="indefinite"
      />
    </rect>,
    // 1: Smile (stepped)
    <>
      <rect x="16" y="25" width="14" height="2" fill={stroke} />
      <rect x="14" y="27" width="4" height="2" fill={stroke} />
      <rect x="30" y="27" width="4" height="2" fill={stroke} />
    </>,
    // 2: Open square mouth
    <rect key="m2" x="18" y="25" width="10" height="5" fill={stroke}>
      <animate
        attributeName="height"
        values="5;2;5"
        dur="3s"
        repeatCount="indefinite"
      />
    </rect>,
    // 3: Zigzag
    <>
      <rect x="14" y="26" width="4" height="2" fill={stroke} />
      <rect x="18" y="28" width="4" height="2" fill={stroke} />
      <rect x="22" y="26" width="4" height="2" fill={stroke} />
      <rect x="26" y="28" width="4" height="2" fill={stroke} />
      <rect x="30" y="26" width="4" height="2" fill={stroke} />
    </>,
    // 4: Small dot
    <rect key="m4" x="21" y="27" width="4" height="2" fill={stroke}>
      <animate
        attributeName="y"
        values="27;26;27"
        dur="2s"
        repeatCount="indefinite"
      />
    </rect>,
  ];
  return <>{variants[style % variants.length]}</>;
}

export default function PixelAvatar({
  stroke,
  fill,
  username,
  size = 48,
}: {
  stroke: string;
  fill: string;
  username: string;
  size?: number;
}) {
  const config = useMemo(
    () => generateConfig(hashString(username)),
    [username]
  );
  const blinkId = `blink-${hashString(username)}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      style={{ imageRendering: "pixelated" }}
    >
      {/* Bounce animation wrapper */}
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="0,0; 0,-1; 0,0"
          dur={`${config.bounceSpeed}s`}
          repeatCount="indefinite"
        />

        {/* Crown */}
        {config.hasCrown && (
          <>
            <rect x="14" y="4" width="2" height="4" fill={stroke} />
            <rect x="20" y="3" width="2" height="5" fill={stroke} />
            <rect x="26" y="4" width="2" height="4" fill={stroke} />
            <rect x="32" y="3" width="2" height="5" fill={stroke} />
            <rect x="14" y="7" width="20" height="2" fill={stroke} />
          </>
        )}

        {/* Horns */}
        {config.hasHorns && !config.hasCrown && (
          <>
            <rect x="10" y="6" width="3" height="3" fill={stroke} />
            <rect x="35" y="6" width="3" height="3" fill={stroke} />
            <rect x="9" y="4" width="2" height="3" fill={stroke} />
            <rect x="37" y="4" width="2" height="3" fill={stroke} />
          </>
        )}

        {/* Antenna */}
        {config.hasAntenna && !config.hasCrown && !config.hasHorns && (
          <>
            <rect x="23" y="3" width="2" height="6" fill={stroke} />
            <rect x="21" y="2" width="6" height="2" fill={stroke}>
              <animate
                attributeName="opacity"
                values="1;0.3;1"
                dur="1.5s"
                repeatCount="indefinite"
              />
            </rect>
          </>
        )}

        {/* Head / body */}
        <rect
          x="8"
          y="8"
          width="32"
          height="32"
          rx="3"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
        />

        {/* Eyes */}
        <Eyes style={config.eyeStyle} stroke={stroke} blinkId={blinkId} />

        {/* Mouth */}
        <Mouth style={config.mouthStyle} stroke={stroke} />

        {/* Extra detail pixels */}
        {config.extraPixels.includes(0) && (
          <rect x="10" y="22" width="2" height="2" fill={stroke} opacity="0.4" />
        )}
        {config.extraPixels.includes(1) && (
          <rect x="36" y="22" width="2" height="2" fill={stroke} opacity="0.4" />
        )}
        {config.extraPixels.includes(2) && (
          <rect x="10" y="32" width="2" height="2" fill={stroke} opacity="0.3" />
        )}
        {config.extraPixels.includes(3) && (
          <rect x="36" y="32" width="2" height="2" fill={stroke} opacity="0.3" />
        )}
        {config.extraPixels.includes(4) && (
          <>
            <rect x="12" y="34" width="8" height="2" fill={stroke} opacity="0.2" />
            <rect x="28" y="34" width="8" height="2" fill={stroke} opacity="0.2" />
          </>
        )}
        {config.extraPixels.includes(5) && (
          <rect x="20" y="12" width="8" height="2" fill={stroke} opacity="0.2" />
        )}
      </g>
    </svg>
  );
}
