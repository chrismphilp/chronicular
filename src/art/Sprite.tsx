import Image from "next/image";
import type { Person } from "@/game/figures";
import { Pose, spritePath } from "./sprites";
import styles from "./Sprite.module.css";

type Props = {
  person: Person;
  pose?: Pose;
};

export function Sprite({ person, pose = Pose.Standing }: Props) {
  return (
    <Image
      unoptimized
      fill
      alt=""
      draggable={false}
      loading="eager"
      src={spritePath(person, pose)}
      className={styles.sprite}
    />
  );
}
