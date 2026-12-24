import type { MouseEvent } from 'react';

/**
 * Finds the section of a menu link, and marks whether the keyboard chose it. Only then does the section show its focus
 * outline: browsers would also show it after a touch, as a frame around the whole section.
 */
const markLinkedSection = (anchor: string, { detail }: MouseEvent): HTMLElement | null => {
  const section = document.getElementById(anchor);
  // A click from the keyboard has no click count
  section?.toggleAttribute('data-by-keyboard', detail === 0);

  return section;
};

export default markLinkedSection;
