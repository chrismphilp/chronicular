import type { Dispatch } from "react";
import { useDrag } from "@/drag/useDrag";
import { Action, Screen, type GameAction, type GameState } from "@/game/state";
import { Progress } from "./Progress";
import { Results } from "./Results";
import { Throne } from "./Throne";
import { Timeline } from "./Timeline";

type Props = { game: GameState; dispatch: Dispatch<GameAction> };

export function Game({ game, dispatch }: Props) {
  function place(gap: number) {
    dispatch({ type: Action.Place, gap });
  }

  const drag = useDrag(game.timeline.length + 1, place);

  return (
    <>
      <Progress game={game} />
      <Timeline game={game} drag={drag} onPlace={place} />
      {game.screen === Screen.Playing && <Throne game={game} drag={drag} />}
      {game.screen === Screen.Complete && (
        <Results game={game} onReplay={() => dispatch({ type: Action.Replay })} />
      )}
    </>
  );
}
