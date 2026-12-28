type Reveal = {
  images: NodeListOf<HTMLImageElement>;
  decorations?: Promise<void>[];
  onReady: () => void;
  timeoutMs?: number;
};

// Decode the actual mounted images. WebKit can resolve fonts.ready before it
// discovers newly mounted text, so request both interface fonts explicitly.
export function prepareReveal({ images, decorations = [], onReady, timeoutMs }: Reveal) {
  const style = getComputedStyle(document.body);
  const assets = [
    ...Array.from(images, (image) => image.decode()),
    ...decorations,
    document.fonts.load(`400 1em ${style.getPropertyValue("--pixel")}`),
    document.fonts.load(`500 1em ${style.getPropertyValue("--mono")}`),
  ];

  let active = true;
  let fallback: number | undefined;

  function cancel() {
    active = false;
    window.clearTimeout(fallback);
  }

  function reveal() {
    if (!active) {
      return;
    }

    cancel();
    onReady();
  }

  if (timeoutMs) {
    fallback = window.setTimeout(reveal, timeoutMs);
  }

  Promise.allSettled(assets).then(reveal);

  return cancel;
}
