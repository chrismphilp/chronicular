import Image from "next/image";
import { useLayoutEffect } from "react";
import { GoldStar } from "@/art/GoldStar";
import sprites from "@/art/Sprite.module.css";
import type { Portrait } from "./portraits";
import { prepareReveal } from "@/ui/prepareReveal";
import { useCollectionGrid } from "./useCollectionGrid";
import styles from "./Collection.module.css";

type Props = {
  portraits: Portrait[];
  count: number;
  onSelect: (portrait: Portrait) => void;
  preparing: boolean;
  onReady: () => void;
};

export function CollectionGrid({ portraits, count, onSelect, preparing, onReady }: Props) {
  const { list, view, navigate } = useCollectionGrid(count, portraits.length, preparing);

  useLayoutEffect(() => {
    const root = list.current;

    if (!preparing || !root || !view.end) {
      return;
    }

    // Only intersecting rows are mounted until the dialog opens.
    return prepareReveal({ images: root.querySelectorAll("img"), onReady });
  }, [list, preparing, view, portraits, onReady]);

  const { columns, pitch, start, end, extent } = view;

  return (
    <ol
      ref={list}
      className={styles.grid}
      aria-label="Portraits in alphabetical order"
      tabIndex={0}
      onKeyDown={navigate}
      style={{ "--extent": `${extent}px` } as React.CSSProperties}
    >
      {Array.from({ length: Math.max(0, end - start) }, (_, offset) => {
        const index = start + offset;
        const person = portraits[index];
        const style = {
          top: Math.floor(index / columns) * pitch,
          left: `${(100 * (index % columns)) / columns}%`,
          width: `${100 / columns}%`,
          height: pitch,
        };

        if (!person) {
          return (
            <li key={index} aria-hidden="true" style={style}>
              <div className={styles.locked}>
                <svg viewBox="0 0 24 32" fill="currentColor">
                  <path d="M7 0h10v2h3v3h2v10h-2v3h-3v3h2v2h3v3h2v6H0v-6h2v-3h3v-2h2v-3H4v-3H2V5h2V2h3z" />
                  <path
                    fill="var(--panel)"
                    d="M9 4h6v1h2v6h-2v1h-2v2h-3v-4h2V9h2V7h-4v2H7V5h2zm1 12h3v3h-3z"
                  />
                </svg>
              </div>
            </li>
          );
        }

        return (
          <li key={person.id} style={style} aria-posinset={index + 1} aria-setsize={portraits.length}>
            <button
              data-index={index}
              onClick={() => onSelect(person)}
              aria-haspopup="dialog"
              aria-describedby={(person.starred && "star-label") || undefined}
            >
              <span className={styles.sprite} data-portrait={person.id}>
                <Image
                  unoptimized
                  fill
                  loading="eager"
                  draggable={false}
                  alt=""
                  src={person.standing}
                  className={sprites.sprite}
                />
              </span>
              <span>{person.name}</span>
              {person.starred && <GoldStar />}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
