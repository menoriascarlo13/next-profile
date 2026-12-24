type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void> };
};

/** Runs an update that changes the page, as a view transition where the browser and the visitor allow it. */
const startTransition = (update: () => void) => {
  const viewDocument = document as ViewTransitionDocument;

  if (!viewDocument.startViewTransition || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    update();
    return;
  }

  // Rejects when the next change skips this one. The update itself still runs.
  viewDocument.startViewTransition(update).ready.catch(() => {});
};

export default startTransition;
