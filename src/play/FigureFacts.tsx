import { ProfileFrames } from "@/art/ProfileFrames";
import { Sprite } from "@/art/Sprite";
import type { Portrait } from "@/collection/portraits";
import { lifespanLabel } from "@/game/dates";
import type { Figure } from "@/game/figures";
import type { FigureStats } from "@/scores/firstGuesses";
import { Dialog } from "@/ui/Dialog";
import { Facts } from "./Facts";
import { FirstGuesses } from "./FirstGuesses";
import { useProfileDialog } from "./useProfileDialog";
import styles from "./FigureFacts.module.css";

type Props = { person: Figure | Portrait; stats?: FigureStats; onClose: () => void };

export function FigureFacts({ person, stats, onClose }: Props) {
  const { dialog, profile, placement, failed, retry, onPlacementReady } = useProfileDialog(
    person,
    onClose
  );

  return (
    <Dialog
      ref={dialog}
      labelledBy="figure-name"
      closeLabel="Close facts"
      onClose={onClose}
      className={styles.dialog}
    >
      <div className={styles.card}>
        <div className={styles.profile} data-animated={Boolean(placement)}>
          {profile && (
            <div className={styles.sprite}>
              <Sprite paths={profile.sprites} />
              {placement && <ProfileFrames src={placement} onReady={onPlacementReady} />}
            </div>
          )}
          <div className={styles.details}>
            <h2 id="figure-name">{person.name}</h2>
            {profile && <p>{lifespanLabel(profile)}</p>}
          </div>
        </div>
        {failed && (
          <p role="status">
            Profile unavailable. <button onClick={retry}>Retry</button>
          </p>
        )}
        {profile && <Facts facts={profile.facts} />}
        {stats && <FirstGuesses stats={stats} />}
      </div>
    </Dialog>
  );
}
