import { RefObject, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';

import { WIDE_SCREEN } from '@/configs/menu';
import shouldOpenDrawer from '@/tools/shouldOpenDrawer';

import useBrowserLayoutEffect from './useBrowserLayoutEffect';

/** `opening` lasts until the browser has the drawer off screen, `closing` until it has slid out. */
export type DrawerStatusType = 'closed' | 'closing' | 'dragging' | 'open' | 'opening';

type DrawerDragType = {
  /** The top bar. A swipe to the left on it opens the drawer. */
  barRef: RefObject<HTMLElement>;
  /** The dialog around the drawer and the dimmed page. */
  dialogRef: RefObject<HTMLElement>;
  drawerRef: RefObject<HTMLElement>;
  scrimRef: RefObject<HTMLElement>;
  setStatus: (status: DrawerStatusType) => void;
  status: DrawerStatusType;
};

type DragType = {
  id: number;
  isMoving: boolean;
  /** Where the drawer is now, and where it was when the drag started: 0 is open, 1 is closed. */
  position: number;
  startPosition: number;
  startX: number;
  startY: number;
  /** The last moments, to know the speed on release. */
  track: { time: number; x: number }[];
  wasOpen: boolean;
  width: number;
};

const MIN_DISTANCE = 8;
const SPEED_WINDOW = 100;
const CLICK_WINDOW = 50;
const isPhone = () => !window.matchMedia(WIDE_SCREEN).matches;

/**
 * Lets a finger, pen or mouse drag the phone drawer. During the drag it writes the position straight to the elements, so
 * the drawer follows without delay. On release it only sets the status, and the CSS does the rest of the way.
 */
const useDrawerDrag = ({ barRef, dialogRef, drawerRef, scrimRef, setStatus, status }: DrawerDragType) => {
  const dragRef = useRef<DragType | null>(null);
  const statusRef = useRef(status);

  // Any other status ends the drag, also when Escape closes the drawer halfway
  useBrowserLayoutEffect(() => {
    statusRef.current = status;
    if (status === 'dragging') return;

    dragRef.current = null;
    drawerRef.current?.style.removeProperty('transform');
    scrimRef.current?.style.removeProperty('opacity');
  }, [drawerRef, scrimRef, status]);

  useEffect(() => {
    const bar = barRef.current;
    const dialog = dialogRef.current;
    const drawer = drawerRef.current;
    const scrim = scrimRef.current;
    if (!bar || !dialog || !drawer || !scrim) return undefined;

    let ignoreClicksUntil = 0;

    const press = ({ button, clientX, clientY, isPrimary, pointerId, timeStamp }: PointerEvent) => {
      if (dragRef.current || !isPrimary || button !== 0) return;

      dragRef.current = {
        id: pointerId,
        isMoving: false,
        position: 1,
        startPosition: 1,
        startX: clientX,
        startY: clientY,
        track: [{ time: timeStamp, x: clientX }],
        wasOpen: false,
        width: 1
      };
    };

    const start = (drag: DragType, element: HTMLElement, pointerId: number) => {
      const wasOpen = statusRef.current === 'open';
      // The drawer can still be sliding. It has no size while the dialog is closed.
      const { left, width } = drawer.getBoundingClientRect();
      const startPosition = width ? (left - (dialog.getBoundingClientRect().right - width)) / width : 1;

      // Shows the dialog, so the width is known
      flushSync(() => setStatus('dragging'));
      element.setPointerCapture(pointerId);
      Object.assign(drag, { isMoving: true, startPosition, wasOpen, width: drawer.offsetWidth });
    };

    const move = ({ clientX, clientY, currentTarget, pointerId, timeStamp }: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || pointerId !== drag.id) return;

      const x = clientX - drag.startX;
      const y = clientY - drag.startY;

      if (!drag.isMoving) {
        if (Math.max(Math.abs(x), Math.abs(y)) < MIN_DISTANCE) return;

        const isSideways = Math.abs(x) > Math.abs(y);
        // From the bar the drawer can only open
        const canStart = currentTarget === dialog || (x < 0 && isPhone());
        if (!isSideways || !canStart) {
          dragRef.current = null;
          return;
        }
        start(drag, currentTarget as HTMLElement, pointerId);
      }

      drag.track = [
        ...drag.track.filter(({ time }) => timeStamp - time < SPEED_WINDOW),
        { time: timeStamp, x: clientX }
      ];
      drag.position = Math.min(1, Math.max(0, drag.startPosition + x / drag.width));
      drawer.style.transform = `translateX(${drag.position * 100}%)`;
      scrim.style.opacity = String(1 - drag.position);
    };

    const release = ({ clientX, pointerId, timeStamp, type }: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || pointerId !== drag.id) return;

      dragRef.current = null;
      if (!drag.isMoving) return;

      ignoreClicksUntil = timeStamp + CLICK_WINDOW;
      // A finger that stopped before it let go has no speed
      const first = drag.track.find(({ time }) => timeStamp - time < SPEED_WINDOW);
      const speed = first ? (clientX - first.x) / Math.max(1, timeStamp - first.time) : 0;
      const isOpen = type === 'pointercancel' ? drag.wasOpen : shouldOpenDrawer({ ...drag, speed });
      setStatus(isOpen ? 'open' : 'closing');
    };

    // A drag that starts on a link or button must not click it
    const blockClick = (event: MouseEvent) => {
      if (event.timeStamp >= ignoreClicksUntil) return;
      event.preventDefault();
      event.stopPropagation();
    };

    // The browser would drag the link itself with a mouse
    const blockNativeDrag = (event: DragEvent) => {
      if (isPhone()) event.preventDefault();
    };

    const elements = [bar, dialog];
    elements.forEach((element) => {
      element.addEventListener('pointerdown', press);
      element.addEventListener('pointermove', move);
      element.addEventListener('pointerup', release);
      element.addEventListener('pointercancel', release);
      element.addEventListener('dragstart', blockNativeDrag);
    });
    window.addEventListener('click', blockClick, true);

    return () => {
      elements.forEach((element) => {
        element.removeEventListener('pointerdown', press);
        element.removeEventListener('pointermove', move);
        element.removeEventListener('pointerup', release);
        element.removeEventListener('pointercancel', release);
        element.removeEventListener('dragstart', blockNativeDrag);
      });
      window.removeEventListener('click', blockClick, true);
    };
  }, [barRef, dialogRef, drawerRef, scrimRef, setStatus]);
};

export default useDrawerDrag;
