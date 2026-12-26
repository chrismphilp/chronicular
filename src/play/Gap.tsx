import type { Figure } from "@/game/figures";
import { gapLabel } from "./prompts";
import styles from "./Gap.module.css";

type Props = {
  timeline: Figure[];
  index: number;
  position: number;
  selected: boolean;
  disabled: boolean;
  missed: boolean;
  onPlace: (gap: number) => void;
};

export function Gap({ timeline, index, position, selected, disabled, missed, onPlace }: Props) {
  return (
    <button
      data-gap={index}
      data-start={timeline.length === 0}
      data-active={selected}
      data-missed={missed}
      disabled={disabled}
      className={styles.gap}
      aria-label={gapLabel(timeline, index)}
      style={{ left: `${position}%` }}
      onClick={() => onPlace(index)}
    >
      <span className={styles.plus} aria-hidden="true" />
    </button>
  );
}
