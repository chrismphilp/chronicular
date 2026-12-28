import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { fetchProfile } from "@/collection/api";
import { localProfile } from "@/collection/library";
import type { Portrait } from "@/collection/portraits";
import type { Figure } from "@/game/figures";
import { prepareReveal } from "@/ui/prepareReveal";

export function useProfileDialog(person: Figure | Portrait, onClose: () => void) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [profile, setProfile] = useState(() => {
    if ("facts" in person) {
      return person;
    }

    return localProfile(person);
  });
  const [failed, setFailed] = useState(false);
  const [motion] = useState(() => window.matchMedia("(prefers-reduced-motion: no-preference)").matches);
  const placement = motion && profile?.sprites.placement;
  const [placementReady, setPlacementReady] = useState(false);
  const onPlacementReady = useCallback(() => setPlacementReady(true), []);
  const ready = failed || Boolean(profile && (!placement || placementReady));

  useEffect(() => {
    if (profile || failed || "facts" in person) {
      return;
    }

    const request = new AbortController();

    fetchProfile(person, request.signal).then(
      (figure) => {
        if (!request.signal.aborted) {
          setProfile(figure);
        }
      },
      () => {
        if (!request.signal.aborted) {
          setFailed(true);
        }
      }
    );

    return () => request.abort();
  }, [person, profile, failed]);

  useLayoutEffect(() => {
    const node = dialog.current;

    if (!node || node.open) {
      return;
    }

    // While loading, Escape cancels just this selection. A new tap can select another portrait.
    const pending = new AbortController();
    const options = { signal: pending.signal, capture: true };

    window.addEventListener("pointerdown", onClose, options);
    window.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape") {
          return;
        }

        event.preventDefault();
        event.stopPropagation();
        onClose();
      },
      options
    );

    if (!ready) {
      return () => pending.abort();
    }

    // A closed native dialog keeps the animation at its first frame until showModal().
    const cancel = prepareReveal({
      images: node.querySelectorAll("img"),
      onReady() {
        pending.abort();
        node.showModal();
      },
    });

    return () => {
      pending.abort();
      cancel();
    };
  }, [ready, onClose]);

  function retry() {
    dialog.current?.close();
    setFailed(false);
  }

  return { dialog, profile, placement, failed, retry, onPlacementReady };
}
