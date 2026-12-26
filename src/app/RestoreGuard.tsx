import { StorageKey } from "@/game/completion";
import type { Puzzle } from "@/game/puzzle";

// Run before the server-rendered title can paint, even on a slow connection.
// The game validates the full result during hydration, including older saves.
export function RestoreGuard({ puzzle }: { puzzle: Puzzle }) {
  const figures = puzzle.lineup.map(({ sprites }) => sprites.standing);
  const script = `
    try {
      if (localStorage.getItem("${StorageKey.Theme}") === "dark") {
        document.documentElement.dataset.theme = "dark";
      }
      const saved = JSON.parse(localStorage.getItem("${StorageKey.Completion}"));
      if (saved?.date === "${puzzle.date}") {
        document.documentElement.dataset.restoring = "";
        for (const src of ${JSON.stringify(figures).replace(/</g, "\\u003c")}) {
          new Image().src = src;
        }
      }
    } catch {}
  `;

  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
