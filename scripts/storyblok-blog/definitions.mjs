// What the blog script adds to Storyblok. Nothing in it is about one site, so it also fits a client's space.
import { asset, blocks, option, text } from '../storyblok-setup/fields.mjs';

const PROJECTS_ONLY = 'Project stories only';

const ARTICLE_BLOCKS = ['article_text', 'article_image', 'article_compare', 'article_code'];

// The values are in src/custom-data/highlightCode.ts too
const CODE_LANGUAGES = {
  bash: 'Bash',
  css: 'CSS',
  html: 'HTML',
  javascript: 'JavaScript',
  json: 'JSON',
  liquid: 'Liquid',
  text: 'Plain text',
  tsx: 'TSX',
  typescript: 'TypeScript'
};

// What src/components/RichText can show. `paragraph` turns a heading back into text.
const TOOLBAR = ['paragraph', 'h2', 'h3', 'bold', 'italic', 'inlinecode', 'link', 'list', 'olist', 'quote'];

/** Fields by block, in the order of the editor. */
export const BLOCKS = {
  article: {
    title: text(),
    summary: { description: 'Under the title, in the list and in search results', type: 'textarea' },
    kind: option({ project: 'Project story', technical: 'Technical post' }),
    date: { description: 'Empty uses the day it was first published', disable_time: true, type: 'datetime' },
    cover: asset(),
    client: text({ description: PROJECTS_ONLY }),
    role: text({ description: PROJECTS_ONLY }),
    link: { description: PROJECTS_ONLY, type: 'multilink' },
    link_label: text({ description: `${PROJECTS_ONLY}. The link shows only with a label.` }),
    body: blocks(...ARTICLE_BLOCKS)
  },
  article_code: {
    code: { type: 'textarea' },
    language: option(CODE_LANGUAGES),
    file_name: text({ description: 'Shown above the code, e.g. "Button.tsx"' })
  },
  article_compare: { before: asset(), after: asset(), caption: text() },
  article_image: { image: asset(), caption: text() },
  article_list: { title: text(), limit: { description: 'Empty shows all articles', type: 'number' } },
  article_text: { text: { customize_toolbar: true, toolbar: TOOLBAR, type: 'richtext' } },
  page: { seo_description: { description: "For search engines. The homepage doesn't use it.", type: 'textarea' } }
};

/** Blocks that must be there already. */
export const EXISTING_BLOCKS = ['headline', 'page'];

/** Content types, which are stories of their own instead of blocks on a page. */
export const ROOTS = ['article'];

/** Sections, which the page's `body` field has to allow. */
export const SECTIONS = ['article_list'];

export const BLOG_SLUG = 'blog';

/** The sections of the blog page. */
export const BLOG_BODY = [{ component: 'headline', title: 'Blog' }, { component: 'article_list' }];
