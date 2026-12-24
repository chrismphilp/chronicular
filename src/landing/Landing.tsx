import { PlayButton } from "@/ui/PlayButton";
import { Title } from "./Title";
import { Parade } from "./Parade";
import styles from "./Landing.module.css";

type Props = {
  inProgress: boolean;
  onPlay: () => void;
};

export function Landing({ inProgress, onPlay }: Props) {
  let label = "Play daily";
  if (inProgress) label = "Resume game";

  return (
    <>
      <Title />
      <Parade />
      <div className={styles.start}>
        <PlayButton onClick={onPlay}>{label}</PlayButton>
      </div>
    </>
  );
}
