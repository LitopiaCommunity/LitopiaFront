/**
 * Where the light of a timeline is in the window, from its top. The styles read the same height: see
 * $light in timeline.component.scss.
 */
const LIGHT_AT = 0.66;
/** Far above the window: what has gone out by the top has been passed too. */
const ABOVE = 10_000_000;

/**
 * Tells which elements the light has passed, on the way down as on the way up. No event of the scroll is
 * needed. Returns what stops the watch. The browser must have IntersectionObserver.
 */
export function watchPassed(
  elements: Iterable<Element>,
  callback: (changes: { element: Element; isPassed: boolean }[]) => void,
): () => void {
  const observer = new IntersectionObserver(
    (entries) =>
      callback(
        entries.map(({ target, isIntersecting }) => ({
          element: target,
          isPassed: isIntersecting,
        })),
      ),
    { rootMargin: `${ABOVE}px 0px ${-Math.round(100 * (1 - LIGHT_AT))}% 0px` },
  );
  for (const element of elements) {
    observer.observe(element);
  }
  return () => observer.disconnect();
}
