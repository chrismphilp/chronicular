import type { Locator, Page } from "@playwright/test";

export async function centre(element: Locator) {
  await element.hover({ trial: true });
  // The gaps slide apart after a placement. Aim at the resting position.
  await element.evaluate(async (target) => {
    await Promise.all(target.getAnimations().map((animation) => animation.finished));
  });
  const bounds = await element.boundingBox();

  if (!bounds) {
    throw new Error("Element has no bounds");
  }

  return { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
}

export function activate(button: Locator, touch: boolean) {
  if (touch) {
    return button.tap();
  }

  return button.click();
}

export async function openPanel(page: Page, panel: "Collection" | "Statistics", touch?: boolean) {
  for (const name of ["Menu", panel]) {
    const button = page.getByRole("button", { name, exact: true });

    if (touch === undefined) {
      await button.press("Enter");
    } else {
      await activate(button, touch);
    }
  }
}
