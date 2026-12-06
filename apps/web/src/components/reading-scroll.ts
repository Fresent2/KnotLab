/** Locate the actual reading viewport; the geometry workbench still uses window. */
export function getReadingScrollTarget(element: HTMLElement | null): HTMLElement | Window {
  return element?.closest<HTMLElement>('[data-reader-scroll]') ?? window;
}

export function getReadingScroll(element: HTMLElement | null): number {
  const target = getReadingScrollTarget(element);
  return target instanceof HTMLElement ? target.scrollTop : target.scrollY;
}

export function scrollReadingTo(element: HTMLElement | null, top: number, behavior: ScrollBehavior = 'instant') {
  getReadingScrollTarget(element).scrollTo({ top: Math.max(0, top), behavior });
}
