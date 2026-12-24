import Image from "next/image";
import { Pose, type SpritePaths } from "./sprites";
import styles from "./Sprite.module.css";

type Props = {
  paths: SpritePaths;
  pose?: Pose;
};

export function Sprite({ paths, pose = Pose.Standing }: Props) {
  return (
    <Image
      unoptimized
      fill
      alt=""
      draggable={false}
      loading="eager"
      src={paths[pose]}
      className={styles.sprite}
    />
  );
}
