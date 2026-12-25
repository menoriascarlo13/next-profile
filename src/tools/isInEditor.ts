// What Storyblok adds to the address of the page in its editor. The accessibility checker looks for the same three.
const EDITOR_PARAMS = ['_storyblok', '_storyblok_c', '_storyblok_tk[space_id]'];

/** Whether the page is open in the Storyblok editor. Only for effects: the server can't know, so the HTML would differ. */
const isInEditor = () => {
  const params = new URLSearchParams(window.location.search);

  return window.parent !== window && EDITOR_PARAMS.every((name) => params.has(name));
};

export default isInEditor;
