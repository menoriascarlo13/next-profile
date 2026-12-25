// Fields as Storyblok's Management API takes them
export const text = (options) => ({ type: 'text', ...options });
export const asset = () => ({ filetypes: ['images'], type: 'asset' });
export const blocks = (...names) => ({ component_whitelist: names, restrict_components: true, type: 'bloks' });
export const option = (names) => ({
  options: Object.entries(names).map(([value, name]) => ({ name, value })),
  type: 'option'
});
