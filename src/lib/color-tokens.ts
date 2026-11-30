/**
 * Reads an HSL channel triplet token (e.g. `--color-ai: 80 98% 50%`) from the
 * document and returns a concrete colour string for APIs that cannot resolve
 * `var()`, such as SVG attributes and Three.js materials.
 */
export function readHslToken(
  name: string,
  alpha = 1,
  fallback?: string,
): string {
  const channels =
    typeof document === "undefined"
      ? ""
      : getComputedStyle(document.documentElement)
          .getPropertyValue(name)
          .trim();

  if (!channels) return fallback ?? "transparent";
  return `hsl(${channels} / ${alpha})`;
}
