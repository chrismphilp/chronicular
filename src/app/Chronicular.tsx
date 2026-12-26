"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Scenery } from "@/art/Scenery";
import { preloadSprites } from "@/art/sprites";
import { useGame } from "@/game/useGame";
import type { Puzzle } from "@/game/puzzle";
import { Action, Screen } from "@/game/state";
import { Landing } from "@/landing/Landing";
import { Header } from "@/ui/Header";
import { Theme } from "@/ui/theme";
import { Game } from "@/play/Game";
import { useScores } from "@/scores/useScores";

type Props = { puzzle: Puzzle; parade: ReactNode; scoresUrl?: string };

export function Chronicular({ puzzle, parade, scoresUrl }: Props) {
  const { game, dispatch } = useGame(puzzle);
  const scores = useScores(game, scoresUrl);
  const [theme, setTheme] = useState(Theme.Light);
  useEffect(() => {
    // The restore script already requested the standing figures. A completed
    // puzzle won't need the seated poses.
    if (!document.documentElement.hasAttribute("data-restoring")) preloadSprites(game.puzzle.lineup);
  }, [game.puzzle.lineup]);

  return (
    <main data-screen={game.screen} data-theme={theme}>
      <Scenery />
      <Header
        date={game.puzzle.date}
        screen={game.screen}
        dispatch={dispatch}
        theme={theme}
        onTheme={setTheme}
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
