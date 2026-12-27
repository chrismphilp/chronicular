import Image from "next/image";
import { PlacementFrames } from "./PlacementFrames";
import { Pose, type Placement, type SpritePaths } from "./sprites";
import styles from "./Sprite.module.css";

type Props = {
  paths: SpritePaths;
  pose?: Pose;
  placement?: Placement;
};

export function Sprite({ paths, pose = Pose.Standing, placement }: Props) {
  return (
    <>
      <Image
        unoptimized
        fill
        alt=""
        draggable={false}
        loading="eager"
        src={paths[pose]}
        className={styles.sprite}
      />
      {placement && paths.placement && (
        <PlacementFrames key={paths.placement} src={paths.placement} placement={placement} />
      )}
    </>
  );
}
