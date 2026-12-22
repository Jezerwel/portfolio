/** A busy page gets several observer entries at once, oldest first. Only the last one is still true. */
export const inView = (entries: IntersectionObserverEntry[]) => entries[entries.length - 1].isIntersecting;
