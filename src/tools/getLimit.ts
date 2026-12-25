/** How many articles a list shows. A number field in Storyblok holds text, and an empty one shows them all. */
const getLimit = (value?: string): number => {
  const limit = Number(value);

  return Number.isInteger(limit) && limit > 0 ? limit : Infinity;
};

export default getLimit;
