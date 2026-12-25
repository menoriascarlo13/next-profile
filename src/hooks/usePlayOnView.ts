import { RefObject } from 'react';

import isInEditor from '@/tools/isInEditor';

import useBrowserLayoutEffect from './useBrowserLayoutEffect';

const MOTION = '(prefers-reduced-motion: no-preference)';

const ENTER_STAGGER = 50;
const ENTER_MAX_DELAY = 400;

// A drawing starts after its card has begun to enter
const CARD_HEAD_START = 250;
const SCENE_STAGGER = 150;
const SCENE_VISIBLE = 0.4;

const isOnScreen = (element: Element) => {
  const { bottom, top } = element.getBoundingClientRect();

  return bottom > 0 && top < window.innerHeight;
};

// Whether animations.css has kept it hidden since the page opened, so the visitor hasn't seen its finished look yet
const isStillHidden = (element: Element) =>
  Boolean(
    element
      .closest('[data-enter]')
      ?.getAnimations?.()
      .some((animation) => (animation as CSSAnimation).animationName === 'l3-before')
  );

const canStart = (element: Element) => !isOnScreen(element) || isStillHidden(element);

// A scene higher than the screen never shows 40% of itself, so filling 40% of the screen counts too
const isSceneVisible = ({ intersectionRatio, intersectionRect, isIntersecting }: IntersectionObserverEntry) =>
  isIntersecting &&
  (intersectionRatio >= SCENE_VISIBLE || intersectionRect.height >= window.innerHeight * SCENE_VISIBLE);

/**
 * Plays the animations in `src/styles/animations.css` when they come on screen, once. Works on everything inside `ref`:
 * - `data-enter` on a heading (`"title"`) or an item that enters
 * - `data-anim` on a scene, whose parts have classes such as `draw` and `pop`
 * - `data-replay` on the card around a scene, which plays again when a mouse moves onto it
 *
 * Not in the Storyblok editor, where the accessibility checker would skip the contrast of items that still wait.
 */
const usePlayOnView = (ref: RefObject<HTMLElement>) => {
  useBrowserLayoutEffect(() => {
    const root = ref.current;
    if (!root) return undefined;

    if (isInEditor()) {
      // Everything shows its finished look at once
      root.dataset.still = '';
      return undefined;
    }

    if (!('IntersectionObserver' in window)) return undefined;

    const motion = window.matchMedia(MOTION);
    const timers = new Set<number>();

    const later = (callback: () => void, delay: number) => {
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        callback();
      }, delay);
      timers.add(timer);
    };

    const items = new IntersectionObserver(
      (entries) => {
        entries
          .filter(({ isIntersecting }) => isIntersecting)
          .forEach(({ target }, index) => {
            items.unobserve(target);
            later(() => target.classList.remove('hold'), Math.min(index * ENTER_STAGGER, ENTER_MAX_DELAY));
          });
      },
      { rootMargin: '0px 0px -40px 0px' }
    );

    const scenes = new IntersectionObserver(
      (entries) => {
        entries.filter(isSceneVisible).forEach(({ target }, index) => {
          scenes.unobserve(target);
          const headStart = target.closest('[data-replay]') ? CARD_HEAD_START : 0;
          later(() => target.classList.remove('wait'), headStart + index * SCENE_STAGGER);
        });
      },
      { threshold: [0, 0.1, 0.2, 0.3, SCENE_VISIBLE] }
    );

    const prepare = () => {
      if (!motion.matches) return;

      const newItems = Array.from(root.querySelectorAll('[data-enter]:not(.enter)')).filter(canStart);
      const newScenes = Array.from(root.querySelectorAll('[data-anim]:not(.play)')).filter(canStart);
      newItems.forEach((item) => item.classList.add('enter', 'hold'));
      newScenes.forEach((scene) => scene.classList.add('play', 'wait'));

      // Observing something twice changes nothing, so this also picks up what an earlier run left waiting
      root.querySelectorAll('.hold').forEach((item) => items.observe(item));
      root.querySelectorAll('.wait').forEach((scene) => scenes.observe(scene));
    };

    // Keyboard focus can reach an item before it is on screen
    const showFocused = ({ target }: FocusEvent) =>
      (target as Element).closest('.enter.hold')?.classList.remove('hold');

    const replay = ({ pointerType, relatedTarget, target }: PointerEvent) => {
      const card = (target as Element).closest('[data-replay]');
      if (pointerType !== 'mouse' || !card || card.contains(relatedTarget as Node | null) || !motion.matches) return;

      const scene = card.querySelector('[data-anim]');
      if (!scene || scene.classList.contains('wait')) return;
      if (scene.getAnimations({ subtree: true }).some(({ playState }) => playState === 'running')) return;

      scene.classList.remove('play');
      // Without a reflow the browser would see no change, and not start again
      scene.getBoundingClientRect();
      scene.classList.add('play');
    };

    // Items can be added later: by the stored certificate view, or while editing in Storyblok
    const additions = new MutationObserver(prepare);

    prepare();
    additions.observe(root, { childList: true, subtree: true });
    motion.addEventListener('change', prepare);
    root.addEventListener('focusin', showFocused);
    root.addEventListener('pointerover', replay);

    return () => {
      additions.disconnect();
      items.disconnect();
      scenes.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
      motion.removeEventListener('change', prepare);
      root.removeEventListener('focusin', showFocused);
      root.removeEventListener('pointerover', replay);
    };
  }, [ref]);
};

export default usePlayOnView;
