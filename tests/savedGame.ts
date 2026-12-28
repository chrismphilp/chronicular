import type { Page } from "@playwright/test";
import type { Completion } from "../src/game/score";
import { StorageKey } from "../src/storageKey";

type SavedDay = {
  ids: string[];
  stars: boolean[];
};

export async function seedCollection(page: Page, days: Record<string, SavedDay>) {
  await page.addInitScript(
    ({ key, days }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify({ days }));
      }
    },
    { key: StorageKey.Collection, days }
  );
}

export async function seedCompletion(page: Page, result: Completion) {
  await page.addInitScript(
    ({ key, result }) => {
      localStorage.setItem(key, JSON.stringify(result));
    },
    { key: StorageKey.Completion, result }
  );
}
