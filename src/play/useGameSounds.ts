import { useEffect, useRef } from "react";
import { RoundStatus, type GameState } from "@/game/state";

enum Sound {
  Place = "place",
  Miss = "miss",
  Finish = "finish",
}

function createClips() {
  const clips = new Map<Sound, HTMLAudioElement>();

  for (const sound of Object.values(Sound)) {
    clips.set(sound, new Audio(`/sounds/${sound}.wav`));
  }

  return clips;
}

export function useGameSounds({ highlight, miss, status }: GameState, enabled: boolean) {
  const clips = useRef<Map<Sound, HTMLAudioElement>>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const sounds = createClips();

    clips.current = sounds;

    return () => {
      for (const clip of sounds.values()) {
        clip.pause();
      }

      clips.current = null;
    };
  }, [enabled]);

  // Only new guesses and timeouts produce feedback. Restored results have
  // neither marker, and enabling sound midway through a turn stays silent.
  useEffect(() => {
    if (!clips.current || (!highlight && !miss)) {
      return;
    }

    let sound = Sound.Place;

    if (miss) {
      sound = Sound.Miss;
    }

    if (status === RoundStatus.Finished) {
      sound = Sound.Finish;
    }

    const clip = clips.current.get(sound);

    if (!clip) {
      return;
    }

    clip.currentTime = 0;
    clip.play().catch(() => {
      // The browser may block playback, particularly on a timeout.
    });
  }, [highlight, miss, status]);
}
