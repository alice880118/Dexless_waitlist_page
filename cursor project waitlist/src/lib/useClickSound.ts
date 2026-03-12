"use client";

import { useRef, useCallback } from "react";

export function useClickSound(src = "/click-sound.mp3") {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const play = useCallback(() => {
    if (typeof window === "undefined") return;

    if (!audioRef.current) {
      audioRef.current = new Audio(src);
      audioRef.current.volume = 0.5;
    }

    const audio = audioRef.current;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }, [src]);

  return play;
}
