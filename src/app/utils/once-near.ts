/** What comes is asked for before the visitor reaches it. */
const NEAR = '0px 0px 800px 0px';
/**
 * In milliseconds, without scrolling. A place that only passes by, on the way to an anchor, asks for
 * nothing: what it would add would push the anchor further down.
 */
const PAUSE = 150;

/** In a browser: calls back once the visitor pauses near the element. Returns what stops the watch. */
export function onceNear(element: Element, callback: () => void): () => void {
  // Old browsers, and the one of the tests
  if (!('IntersectionObserver' in window)) {
    callback();
    return () => undefined;
  }
  let timer: ReturnType<typeof setTimeout> | undefined;

  const waitForPause = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      stop();
      callback();
    }, PAUSE);
  };
  const forget = () => {
    clearTimeout(timer);
    window.removeEventListener('scroll', waitForPause);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      forget();
      if (entries.at(-1)?.isIntersecting) {
        waitForPause();
        window.addEventListener('scroll', waitForPause, { passive: true });
      }
    },
    { rootMargin: NEAR },
  );
  const stop = () => {
    forget();
    observer.disconnect();
  };

  observer.observe(element);
  return stop;
}
