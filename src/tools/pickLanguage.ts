import type { LanguageType } from '@/configs/languages';
import isObject from '@/tools/isObject';

const MARK = '__i18n__';

/**
 * Content from the Storyblok editor, which can hold each translation in a field of its own (`title__i18n__sv`). Puts
 * the text of one language in the normal fields, or keeps the English when it is empty, and removes the extra fields.
 */
const pickLanguage = <Content>(content: Content, language: LanguageType): Content => {
  const visit = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(visit);
    if (!isObject(value)) return value;

    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !key.includes(MARK))
        .map(([key, item]) => {
          const translation = value[`${key}${MARK}${language}`];

          return [key, typeof translation === 'string' && translation.trim() ? translation : visit(item)];
        })
    );
  };

  return visit(content) as Content;
};

export default pickLanguage;
