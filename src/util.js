// Small pure helpers. Plain content script, shares scope with the others.

/* exported formatTime, pickArtwork */

// Seconds -> "m:ss", or "h:mm:ss" from an hour up. Unknown -> "-:--".
function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "-:--";
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

// Media Session artwork list -> URL of the largest image, or "".
function pickArtwork(artwork) {
  let best = "";
  let bestSize = -1;
  for (const image of artwork ?? []) {
    if (!image?.src) continue;
    const size = Math.max(
      0,
      ...String(image.sizes ?? "")
        .split(/\s+/)
        .map((s) => Number.parseInt(s, 10))
        .filter(Number.isFinite),
    );
    if (size > bestSize) {
      best = image.src;
      bestSize = size;
    }
  }
  return best;
}
