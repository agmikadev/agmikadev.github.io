import { useEffect, useRef } from "react";

/** Higher value = closer to the top. Ties: most recently activated wins. */
export const ESCAPE_LAYER = {
  screen: 10, // planet HUD, SALTO
  case: 20, // full-area project case
  onboarding: 30, // first-visit card
  dialog: 40, // CV preview portal
} as const;

interface Layer {
  priority: number;
  order: number;
  handler: () => void;
}

const layers = new Set<Layer>();
let counter = 0;
let listening = false;

function isEditableWithText(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
    return target.value !== "";
  }
  return target.isContentEditable;
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== "Escape" || event.defaultPrevented) return;
  // Let the browser clear a non-empty search/text field first.
  if (isEditableWithText(event.target)) return;

  let top: Layer | null = null;
  for (const layer of layers) {
    if (
      !top ||
      layer.priority > top.priority ||
      (layer.priority === top.priority && layer.order > top.order)
    ) {
      top = layer;
    }
  }
  if (!top) return;

  event.preventDefault();
  top.handler();
}

export function useEscapeLayer(
  active: boolean,
  priority: number,
  onEscape: () => void,
) {
  const handlerRef = useRef(onEscape);

  useEffect(() => {
    handlerRef.current = onEscape;
  });

  useEffect(() => {
    if (!active) return;

    const layer: Layer = {
      priority,
      order: ++counter,
      handler: () => handlerRef.current(),
    };
    layers.add(layer);
    if (!listening) {
      window.addEventListener("keydown", onKeyDown);
      listening = true;
    }

    return () => {
      layers.delete(layer);
      if (layers.size === 0) {
        window.removeEventListener("keydown", onKeyDown);
        listening = false;
      }
    };
  }, [active, priority]);
}
