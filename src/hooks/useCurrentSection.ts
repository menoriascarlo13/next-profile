import { RefObject, useEffect, useState } from 'react';

/**
 * The anchor of the section on screen: the one that crosses a line at 40% of the screen, or the last one at the bottom of
 * the page. Undefined when that section isn't in `anchors`, which are in the order of the page.
 */
const useCurrentSection = (mainRef: RefObject<HTMLElement>, anchors: string[]): string | undefined => {
  const [crossing, setCrossing] = useState<string>();
  const [isAtBottom, setIsAtBottom] = useState(false);
  const key = anchors.join();

  useEffect(() => {
    const main = mainRef.current;
    if (!main || !('IntersectionObserver' in window)) return undefined;

    const parts = Array.from(main.children);
    const visible = new Set<Element>();
    const sections = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (isIntersecting) visible.add(target);
          else visible.delete(target);
        });
        // Two sections can touch the line at once
        setCrossing(parts.filter((part) => visible.has(part)).pop()?.id);
      },
      { rootMargin: '-40% 0px -59% 0px' }
    );
    parts.forEach((part) => sections.observe(part));

    // The footer ends the page, so all of it on screen means the visitor is at the bottom
    const footer = document.querySelector('footer');
    const bottom = new IntersectionObserver(
      (entries) => setIsAtBottom(entries[entries.length - 1].intersectionRatio > 0.95),
      { threshold: [0.95, 1] }
    );
    if (footer) bottom.observe(footer);

    return () => {
      sections.disconnect();
      bottom.disconnect();
    };
  }, [key, mainRef]);

  const current = isAtBottom ? anchors[anchors.length - 1] : crossing;

  return current && anchors.includes(current) ? current : undefined;
};

export default useCurrentSection;
