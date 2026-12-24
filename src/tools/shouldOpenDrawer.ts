type ReleaseType = {
  /** Where the drawer was let go: 0 is open, 1 is closed. */
  position: number;
  /** Pixels per millisecond. Below 0 is to the left, where the drawer opens. */
  speed: number;
  /** Whether it was open before the drag. */
  wasOpen: boolean;
};

const FAST = 0.4;
const FAR = 0.35;

/** Whether the drawer ends open after a drag. A fast swipe decides by its direction, a slow one by its distance. */
const shouldOpenDrawer = ({ position, speed, wasOpen }: ReleaseType): boolean => {
  if (Math.abs(speed) > FAST) return speed < 0;

  const distance = wasOpen ? position : 1 - position;

  return distance > FAR ? !wasOpen : wasOpen;
};

export default shouldOpenDrawer;
