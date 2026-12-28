import { useEffect, type Dispatch } from "react";
import { useDrag } from "@/drag/useDrag";
import {
  Action,
  missedGapsFor,
  placementFeedbackId,
  Screen,
  type GameAction,
  type GameState,
} from "@/game/state";
import type { Scores } from "@/scores/useScores";
import { Progress } from "./Progress";
import { Results } from "./Results";
import { Throne } from "./Throne";
import { Timeline } from "./Timeline";

const placementFeedbackMs = 1_200;

type Props = { game: GameState; dispatch: Dispatch<GameAction>; scores: Scores };

export function Game({ game, dispatch, scores }: Props) {
  const feedbackId = placementFeedbackId(game);

  useEffect(() => {
    if (!feedbackId) {
      return;
    }

    const timer = window.setTimeout(
      () => dispatch({ type: Action.ClearPlacement, id: feedbackId }),
      placementFeedbackMs
    );

    return () => window.clearTimeout(timer);
  }, [feedbackId, dispatch]);

  function place(gap: number) {
    dispatch({ type: Action.Place, gap });
  }

  const drag = useDrag(game.timeline.length + 1, missedGapsFor(game), place);
  const timeline = { game, drag, onPlace: place };

  return (
    <>
      <Progress game={game} dispatch={dispatch} />
      {game.screen === Screen.Complete && (
        <Results game={game} scores={scores}>
          {(inspect) => <Timeline {...timeline} onInspect={inspect} />}
        </Results>
      )}
      {game.screen === Screen.Playing && (
        <>
          <Timeline {...timeline} />
          <Throne game={game} drag={drag} />
        </>
      )}
    </>
  );
}
