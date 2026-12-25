import isObject from '@/tools/isObject';

// Blocks whose text says nothing about Carlo's work: the title of the list of articles, and the chat's own questions
const SKIPPED_BLOCKS = ['article_list', 'assistant'];

const SETTINGS = ['animation', 'component', 'textPosition'];

/**
 * The text a visitor can read in a story, one line per block. Images only add their alt text, and links nothing.
 */
const getStoryText = (value: unknown): string => {
  if (Array.isArray(value)) return value.map(getStoryText).filter(Boolean).join('\n');
  if (!isObject(value) || SKIPPED_BLOCKS.includes(String(value.component))) return '';
  // Images, on their own or in a list
  if (typeof value.filename === 'string') return typeof value.alt === 'string' ? value.alt : '';
  if (value.fieldtype || 'cached_url' in value) return '';

  const fields = Object.entries(value).filter(([key]) => !key.startsWith('_') && !SETTINGS.includes(key));
  const text = fields.flatMap(([, field]) => (typeof field === 'string' && field.trim() ? field.trim() : []));
  const nested = fields.map(([, field]) => getStoryText(field)).filter(Boolean);

  return [text.join('. '), ...nested].filter(Boolean).join('\n');
};

export default getStoryText;
