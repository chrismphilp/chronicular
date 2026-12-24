"use client";

import { useEffect } from "react";
import { Scenery } from "@/art/Scenery";
import { preloadSprites } from "@/art/sprites";
import { useGame } from "@/game/useGame";
import type { Puzzle } from "@/game/puzzle";
import { Action, Screen } from "@/game/state";
import { Landing } from "@/landing/Landing";
import { Header } from "@/ui/Header";
import { Game } from "@/play/Game";

export function Chronicular({ puzzle }: { puzzle: Puzzle }) {
  const { game, dispatch } = useGame(puzzle);
  useEffect(() => preloadSprites(game.puzzle.lineup), [game.puzzle.lineup]);

  return (
    <main data-screen={game.screen}>
      <Scenery />
      <Header
        date={game.puzzle.date}
        screen={game.screen}
        onHome={() => dispatch({ type: Action.Home })}
      />
      {game.screen === Screen.Landing && (
        <Landing
          inProgress={game.guesses > 0}
          onPlay={() => dispatch({ type: Action.Play })}
        />
      )}
      {game.screen !== Screen.Landing && <Game game={game} dispatch={dispatch} />}
    </main>
  );
}
