// What the settings script adds to Storyblok. Nothing in it is about one site, so it also fits a client's space.
import { randomUUID } from 'node:crypto';

import en from '../../src/configs/texts/en.ts';
import sv from '../../src/configs/texts/sv.ts';
import { blocks, option, text } from '../storyblok-setup/fields.mjs';

export const SETTINGS_SLUG = 'settings';

// By block name. The same sections as in src/configs/menu.ts.
const SECTIONS = {
  services: 'Services',
  projects: 'Projects',
  showcase: 'Skills',
  experience: 'Experience',
  assistant: 'Ask (AI chat)',
  certificates: 'Certificates',
  article_list: 'Latest articles',
  contact: 'Contact'
};

/** Fields by block, in the order of the editor. */
export const BLOCKS = {
  menu_item: {
    label: text({ description: 'Without a label, the link is hidden', translatable: true }),
    section: {
      ...option(SECTIONS),
      description: 'A section of the homepage. The link is hidden when the section is missing or empty.'
    },
    link: { description: 'A page or web address, used when no section is chosen', show_anchor: true, type: 'multilink' }
  },
  site_settings: {
    menu: { ...blocks('menu_item'), description: 'Drag to change the order. Empty shows the automatic menu.' }
  }
};

/** Blocks that must be there already. */
export const EXISTING_BLOCKS = ['page'];

/** Content types, which are stories of their own instead of blocks on a page. */
export const ROOTS = ['site_settings'];

const getItem = (english, swedish, target) => ({
  _uid: randomUUID(),
  component: 'menu_item',
  label: english,
  label__i18n__sv: swedish,
  ...target
});

/** The automatic menu as items: the homepage's sections in their order, then the blog when it has a page. */
export const getMenu = ({ blogPage, body = [] }) => {
  const names = body
    .filter(({ component, icons }) => en.menu.links[component] && (component !== 'showcase' || icons?.length > 0))
    .map(({ component }) => component);
  const items = [...new Set(names)].map((name) => getItem(en.menu.links[name], sv.menu.links[name], { section: name }));
  if (!blogPage) return items;

  const link = {
    cached_url: blogPage.full_slug,
    fieldtype: 'multilink',
    id: blogPage.uuid,
    linktype: 'story',
    url: ''
  };

  return [...items, getItem(en.menu.blog, sv.menu.blog, { link })];
};
