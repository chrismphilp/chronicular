"use client";

import { useEffect, type ReactNode } from "react";
import { Scenery } from "@/art/Scenery";
import { preloadSprites } from "@/art/sprites";
import { useGame } from "@/game/useGame";
import type { Puzzle } from "@/game/puzzle";
import { Action, placementFeedbackId, Screen } from "@/game/state";
import { Landing } from "@/landing/Landing";
import { Header } from "@/ui/Header";
import { usePreferences } from "@/ui/usePreferences";
import { Game } from "@/play/Game";
import { useGameSounds } from "@/play/useGameSounds";
import { useScores } from "@/scores/useScores";

type Props = { puzzle: Puzzle; parade: ReactNode; scoresUrl?: string; collectionSize: number };

export function Chronicular({ puzzle, parade, scoresUrl, collectionSize }: Props) {
  const { game, dispatch } = useGame(puzzle);
  const scores = useScores(game, scoresUrl);
  const preferences = usePreferences();
  useGameSounds(game, preferences.sound);
  const celebrating = game.screen === Screen.Complete && Boolean(placementFeedbackId(game));

  useEffect(() => {
    // The restore script already requested the standing figures. A completed
    // puzzle won't need the seated poses.
    if (!document.documentElement.hasAttribute("data-restoring")) preloadSprites(game.puzzle.lineup);
  }, [game.puzzle.lineup]);

  return (
    <main data-screen={game.screen} data-theme={preferences.theme} data-celebrating={celebrating}>
      <Scenery />
      <Header
        date={game.puzzle.date}
        collectionSize={collectionSize}
        screen={game.screen}
        dispatch={dispatch}
        {...preferences}
      />
      {game.screen === Screen.Landing && (
        <Landing
          parade={parade}
          status={game.status}
          onPlay={() => dispatch({ type: Action.Play })}
        />
      )}
      {game.screen !== Screen.Landing && (
        <Game key={`${game.screen}-${game.timeouts}`} game={game} dispatch={dispatch} scores={scores} />
      )}
    </main>
  );
}
