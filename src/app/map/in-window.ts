/** Whether the visitor can see at least the edge of this element now. In a browser only. */
export function isInWindow(element: Element): boolean {
  const { top, bottom } = element.getBoundingClientRect();
  return !document.hidden && bottom > 0 && top < window.innerHeight;
}
