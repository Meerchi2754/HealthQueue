export type Box = { left: number; width: number };

export const px = ({ left, width }: Box) => ({
  left: `${left}px`,
  width: `${width}px`,
});

/** Stretches the bubble from one tab to the next, then lets it settle. */
export function flow(bubble: HTMLElement, from: Box, to: Box) {
  if (from.left === to.left && from.width === to.width) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const left = Math.min(from.left, to.left);
  const right = Math.max(from.left + from.width, to.left + to.width);
  bubble.animate(
    [
      { ...px(from), transform: "scaleY(1)", easing: "ease-in" },
      {
        ...px({ left, width: right - left }),
        transform: "scaleY(0.8)",
        offset: 0.4,
        easing: "ease-out",
      },
      {
        ...px(to),
        transform: "scaleY(1.07)",
        offset: 0.78,
        easing: "ease-in-out",
      },
      { ...px(to), transform: "scaleY(1)" },
    ],
    { duration: 520 },
  );
}
