import { useLayoutEffect, useState } from "react";
import { StorageKey } from "@/storageKey";
import { Theme } from "./theme";

function save(key: StorageKey, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Both controls still work for this visit when storage is blocked.
  }
}

export function usePreferences() {
  const [theme, setTheme] = useState(Theme.Light);
  const [sound, setSound] = useState(false);

  useLayoutEffect(() => {
    // Take over from the pre-paint theme in RestoreGuard.
    delete document.documentElement.dataset.theme;

    function sync() {
      try {
        if (localStorage.getItem(StorageKey.Theme) === Theme.Dark) {
          setTheme(Theme.Dark);
        } else {
          setTheme(Theme.Light);
        }

        setSound(localStorage.getItem(StorageKey.Sound) === "true");
      } catch {
        // Leave the current preferences alone.
      }
    }

    function onStorage(event: StorageEvent) {
      if (!event.key || event.key === StorageKey.Theme || event.key === StorageKey.Sound) {
        sync();
      }
    }

    sync();
    window.addEventListener("storage", onStorage);

    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function onTheme(next: Theme) {
    setTheme(next);
    save(StorageKey.Theme, next);
  }

  function toggleSound() {
    setSound(!sound);
    save(StorageKey.Sound, String(!sound));
  }

  return { theme, onTheme, sound, toggleSound };
}
