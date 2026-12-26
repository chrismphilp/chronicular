import { StorageKey } from "@/game/completion";

// Run before the server-rendered title can paint, even on a slow connection.
// The game validates the full result during hydration, including older saves.
export function RestoreGuard({ date }: { date: string }) {
  const script = `
    try {
      const saved = JSON.parse(localStorage.getItem("${StorageKey.Completion}"));
      if (saved?.date === "${date}") document.documentElement.dataset.restoring = "";
    } catch {}
  `;

  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
