export type Box = { left: number; width: number };

export const px = ({ left, width }: Box) => ({
  left: `${left}px`,
  width: `${width}px`,
});

/** Slides the bubble straight to the next tab: quick to start, soft to stop. */
export function glide(bubble: HTMLElement, from: Box, to: Box) {
  if (from.left === to.left && from.width === to.width) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  bubble.animate([px(from), px(to)], {
    duration: 260,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  });
}
