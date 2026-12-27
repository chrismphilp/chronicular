import { useLayoutEffect, useRef } from "react";
import { Sprite } from "@/art/Sprite";
import { Placement } from "@/art/sprites";
import { lifespanLabel } from "@/game/dates";
import type { Figure } from "@/game/figures";
import { Dialog } from "@/ui/Dialog";
import { Facts } from "./Facts";
import styles from "./FigureFacts.module.css";

export function FigureFacts({ person, onClose }: { person: Figure; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    dialog.current?.showModal();
  }, []);

  function dismiss() {
    dialog.current?.close();
    onClose();
  }

  return (
    <Dialog ref={dialog} labelledBy="figure-name" closeLabel="Close facts" onDismiss={dismiss} className={styles.dialog}>
      <div className={styles.card}>
        <div className={styles.profile} data-animated={Boolean(person.sprites.placement)}>
          <div className={styles.sprite}><Sprite paths={person.sprites} placement={Placement.Play} /></div>
          <div className={styles.details}>
            <h2 id="figure-name">{person.name}</h2>
            <p>{lifespanLabel(person)}</p>
          </div>
        </div>
        <Facts facts={person.facts} />
      </div>
    </Dialog>
  );
}
