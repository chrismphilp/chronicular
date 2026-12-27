import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Sprite } from "@/art/Sprite";
import { Placement } from "@/art/sprites";
import { fetchProfile, localProfile, type Portrait } from "@/game/collection";
import { lifespanLabel } from "@/game/dates";
import type { Figure } from "@/game/figures";
import type { FigureStats } from "@/scores/firstGuesses";
import { Dialog } from "@/ui/Dialog";
import { Facts } from "./Facts";
import { FirstGuesses } from "./FirstGuesses";
import styles from "./FigureFacts.module.css";

type Props = { person: Figure | Portrait; stats?: FigureStats; onClose: () => void };

export function FigureFacts({ person, stats, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [profile, setProfile] = useState(() => {
    if ("facts" in person) return person;
    return localProfile(person);
  });
  const [failed, setFailed] = useState(false);

  useLayoutEffect(() => {
    dialog.current?.showModal();
  }, []);

  useEffect(() => {
    if (profile || failed || "facts" in person) return;
    const request = new AbortController();
    fetchProfile(person, request.signal).then(
      (figure) => { if (!request.signal.aborted) setProfile(figure); },
      () => { if (!request.signal.aborted) setFailed(true); },
    );
    return () => request.abort();
  }, [person, profile, failed]);

  function dismiss() {
    dialog.current?.close();
    onClose();
  }

  return (
    <Dialog ref={dialog} labelledBy="figure-name" closeLabel="Close facts" onDismiss={dismiss} className={styles.dialog}>
      <div className={styles.card}>
        <div className={styles.profile} data-animated={Boolean(profile?.sprites.placement)}>
          {profile && <div className={styles.sprite}><Sprite paths={profile.sprites} placement={Placement.Play} /></div>}
          <div className={styles.details}>
            <h2 id="figure-name">{person.name}</h2>
            {profile && <p>{lifespanLabel(profile)}</p>}
          </div>
        </div>
        {!profile && !failed && <p role="status">Loading profile…</p>}
        {failed && <p role="status">Profile unavailable. <button onClick={() => setFailed(false)}>Retry</button></p>}
        {profile && <Facts facts={profile.facts} />}
        {stats && <FirstGuesses stats={stats} />}
      </div>
    </Dialog>
  );
}
