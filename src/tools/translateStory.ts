import isObject from '@/tools/isObject';
import FIELDS from '@/translations/fields.json';

type BlockType = Record<string, unknown>;

const FIELDS_BY_BLOCK = new Map<string, string[]>(Object.entries(FIELDS));

/** Changes the translated fields of every block, at any depth. */
const mapTexts = <Content>(content: Content, getText: (text: string, blok: BlockType, field: string) => string) => {
  const visit = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(visit);
    if (!isObject(value)) return value;

    const fields = FIELDS_BY_BLOCK.get(String(value.component)) ?? [];

    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        typeof item === 'string' && fields.includes(key) ? getText(item, value, key) : visit(item)
      ])
    );
  };

  return visit(content) as Content;
};

const getBlocks = (value: unknown): BlockType[] => {
  if (Array.isArray(value)) return value.flatMap(getBlocks);
  if (!isObject(value)) return [];

  return [value, ...Object.values(value).flatMap(getBlocks)];
};

/** Fills translations that were emptied with the text of the same block in English. */
export const fillEmpty = <Content>(content: Content, english: unknown): Content => {
  const englishBlocks = new Map(getBlocks(english).map((blok) => [blok._uid, blok]));

  return mapTexts(content, (text, { _uid: uid }, field) =>
    text.trim() ? text : String(englishBlocks.get(uid)?.[field] ?? '')
  );
};

/** Translates by the exact English text. Text that isn't in the list, for example because it changed, stays English. */
export const translate = <Content>(content: Content, texts: Record<string, string>): Content => {
  const translations = new Map(Object.entries(texts));

  return mapTexts(content, (text) => translations.get(text) || text);
};
