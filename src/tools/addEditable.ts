import isObject from '@/tools/isObject';

type IdsType = {
  spaceId: string;
  storyId: number;
};

/**
 * Adds `_editable` to every block without it, also inside other blocks. Storyblok sends it only with drafts, and
 * `getEditable` needs it to mark the block for the editor and the accessibility checker.
 */
const addEditable = <Content>(content: Content, { spaceId, storyId }: IdsType): Content => {
  const visit = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(visit);
    if (!isObject(value)) return value;

    const copy = Object.fromEntries(Object.entries(value).map(([key, item]) => [key, visit(item)]));
    const { _uid: uid, component: name } = value;
    if (typeof uid !== 'string' || typeof name !== 'string') return copy;

    const ids = JSON.stringify({ id: String(storyId), name, space: spaceId, uid });

    return { _editable: `<!--#storyblok#${ids}-->`, ...copy };
  };

  return visit(content) as Content;
};

export default addEditable;
