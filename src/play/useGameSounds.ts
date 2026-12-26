import { useEffect, useRef } from "react";
import { RoundStatus, type GameState } from "@/game/state";

export function useGameSounds({ highlight, miss, status }: GameState, enabled: boolean) {
  const clips = useRef<Record<"place" | "miss" | "finish", HTMLAudioElement>>(null);

  useEffect(() => {
    if (!enabled) return;
    const sounds = {
      place: new Audio("/sounds/place.wav"),
      miss: new Audio("/sounds/miss.wav"),
      finish: new Audio("/sounds/finish.wav"),
    };
    clips.current = sounds;
    return () => {
      for (const clip of Object.values(sounds)) clip.pause();
      clips.current = null;
    };
  }, [enabled]);

  // Only new guesses and timeouts produce feedback. Restored results have
  // neither marker, and enabling sound midway through a turn stays silent.
  useEffect(() => {
    if (!clips.current || (!highlight && !miss)) return;
    let clip = clips.current.place;
    if (miss) clip = clips.current.miss;
    if (status === RoundStatus.Finished) clip = clips.current.finish;
    clip.currentTime = 0;
    clip.play().catch(() => {
      // The browser may block playback, particularly on a timeout.
    });
  }, [highlight, miss, status]);
}
