import type { ReactNode } from "react";
import { RoundStatus } from "@/game/state";
import { PlayButton } from "@/ui/PlayButton";
import { Title } from "./Title";
import styles from "./Landing.module.css";

type Props = {
  parade: ReactNode;
  status: RoundStatus;
  onPlay: () => void;
};

const labels: Record<RoundStatus, string> = {
  [RoundStatus.Ready]: "Play daily",
  [RoundStatus.Started]: "Resume game",
  [RoundStatus.Finished]: "View results",
  [RoundStatus.Waiting]: "Loading puzzle…",
};

export function Landing({ parade, status, onPlay }: Props) {
  return (
    <>
      <Title />
      {parade}
      <div className={styles.start}>
        <PlayButton onClick={onPlay} disabled={status === RoundStatus.Waiting}>
          {labels[status]}
        </PlayButton>
      </div>
    </>
  );
}
