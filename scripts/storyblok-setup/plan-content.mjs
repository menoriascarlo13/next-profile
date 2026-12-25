import { randomUUID } from 'node:crypto';

import {
  ALT_REPLACEMENTS,
  ANIMATIONS,
  IMAGES,
  LABEL_REPLACEMENTS,
  LINK_FIXES,
  LOGO_NAMES,
  NEW_DRAWING_NAMES,
  OLD_DRAWING_SIZE,
  PHOTO_ALT,
  REPLACEMENTS,
  SECTIONS,
  SHORT_TITLES
} from './definitions.mjs';

const isEmpty = (value) => value === undefined || value === null || value === '' || value?.length === 0;

const toLink = (url) => ({ cached_url: url, fieldtype: 'multilink', id: '', linktype: 'url', url });

const hasIcons = (blok) => blok.icons?.length > 0;

// Finds the block that is a section of the design. Launch 1 uses `showcase` and `experience` for other things too.
const isSection = (component) => (blok, index, body) => {
  if (blok.component !== component) return false;
  if (component === 'showcase') return hasIcons(blok);
  if (component !== 'experience' || blok.steps?.length > 0) return true;

  // The heading in front of the text about the years, not the one of the certificates or contact
  const next = body.slice(index + 1).find((other) => other.component !== 'spacer');
  return REPLACEMENTS.experience.title.includes(blok.title) || next?.component === 'showcase';
};

// The name of the drawing that takes the place of this image, if the image is one of the first drawings
const getNewDrawing = (filename = '') => {
  const [size, , file] = filename.split('/').slice(-3);
  const name = NEW_DRAWING_NAMES[file] ?? file;

  return size === OLD_DRAWING_SIZE && Object.hasOwn(ANIMATIONS, name) ? name : undefined;
};

const isOldHeading = (blok) =>
  blok.component === 'experience' && isEmpty(blok.steps) && ['Certificates', 'Contact'].includes(blok.title);

const isOldCareer = (blok) =>
  blok.component === 'showcase' && !hasIcons(blok) && blok.title === 'From Wordpress to React.js';

/** Launch 1 blocks that the new sections replace. */
export const isOldBlock = (blok) => blok.component === 'spacer' || isOldHeading(blok) || isOldCareer(blok);

// Puts the sections in the order of the design. A heading or spacer stays in front of the block after it, and every
// other block stays behind the section it follows.
const orderBody = (body, sections) => {
  const groups = [];
  let waiting = [];

  body.forEach((blok) => {
    const isIntroduction = blok.component === 'spacer' || (blok.component === 'experience' && !sections.includes(blok));

    if (sections.includes(blok)) {
      groups.push({ bloks: [...waiting, blok], order: sections.indexOf(blok) });
      waiting = [];
    } else if (isIntroduction) {
      waiting.push(blok);
    } else if (groups.length > 0) {
      groups[groups.length - 1].bloks.push(...waiting, blok);
      waiting = [];
    } else {
      groups.push({ bloks: [...waiting, blok], order: -1 });
      waiting = [];
    }
  });

  return [...groups.sort((a, b) => a.order - b.order).flatMap(({ bloks }) => bloks), ...waiting];
};

/**
 * The homepage after the setup, as `{ changes, content, images, notes }`. Only fills in empty fields and replaces
 * text that is still exactly the Launch 1 text. `assets` maps file names to uploaded images.
 */
const planContent = (oldContent, { assets = {}, removeOld = false } = {}) => {
  const content = structuredClone(oldContent);
  const changes = [];
  const notes = [];
  const images = new Set();

  const build = (value) => {
    if (Array.isArray(value)) return value.map(build);
    if (typeof value !== 'object' || value === null) return value;
    if (value.$link) return toLink(value.$link);
    if (value.$image) {
      images.add(value.$image);
      return { ...assets[value.$image], alt: IMAGES[value.$image], fieldtype: 'asset' };
    }
    const fields = Object.fromEntries(Object.entries(value).map(([key, field]) => [key, build(field)]));
    return value.component ? { _uid: randomUUID(), ...fields } : fields;
  };

  let body = content.body ?? [];
  let hasNewSection = false;

  const sections = SECTIONS.map(({ component, fill }) => {
    let blok = body.find(isSection(component));

    if (!blok) {
      blok = { _uid: randomUUID(), component };
      body.push(blok);
      hasNewSection = true;
      changes.push(`Add the section "${component}"`);
    }

    Object.entries(REPLACEMENTS[component] ?? {}).forEach(([key, [from, to]]) => {
      if (blok[key] !== from) return;
      blok[key] = to;
      changes.push(to ? `${component}.${key}: "${from}" becomes "${to}"` : `${component}.${key}: clear "${from}"`);
    });

    Object.entries(fill).forEach(([key, value]) => {
      if (!isEmpty(blok[key])) return;
      blok[key] = build(value);
      const summary = Array.isArray(value) ? value.map(({ label, title }) => title ?? label).join(', ') : value;
      changes.push(`${component}.${key}: fill in "${summary.replaceAll('\n', ' / ')}"`);
    });

    return blok;
  });

  const find = (component) => sections[SECTIONS.findIndex((section) => section.component === component)];

  const items = [...(find('services').items ?? []), ...(find('projects').items ?? [])];
  // In a preview the new drawing has no address yet
  const drawings = new Map();
  const unused = [];

  items.forEach((item) => {
    const { alt, filename } = item.image ?? {};
    const drawing = getNewDrawing(filename);

    if (drawing) {
      images.add(drawing);
      drawings.set(item, drawing);
      item.image = { ...assets[drawing], alt: ALT_REPLACEMENTS[alt] ?? alt, fieldtype: 'asset' };
      unused.push(filename.split('/').slice(-3).join('/'));
      changes.push(`${item.component} "${item.title}": new drawing ${drawing}`);
      if (item.image.alt !== alt) changes.push(`${item.component} "${item.title}": alt text "${item.image.alt}"`);
    } else if (filename && !Object.hasOwn(ANIMATIONS, filename.split('/').pop())) {
      notes.push(`${item.component} "${item.title}" has an image of its own, which is kept: ${filename}`);
    }
  });
  if (unused.length > 0) {
    notes.push(`Old drawings the homepage no longer uses. They stay in Storyblok: ${unused.join(', ')}`);
  }

  // Only where a drawing is in place, so an item with an image of its own keeps showing it
  items.forEach((item) => {
    const file = drawings.get(item) ?? item.image?.filename?.split('/').pop();
    if (!isEmpty(item.animation) || !Object.hasOwn(ANIMATIONS, file)) return;
    item.animation = ANIMATIONS[file].value;
    changes.push(`${item.component} "${item.title}": animation "${item.animation}"`);
  });

  const photo = find('hero').profile_image;
  if (photo?.filename && !photo.alt) {
    photo.alt = PHOTO_ALT;
    changes.push(`hero.profile_image: alt text "${PHOTO_ALT}"`);
  }

  (find('showcase').icons ?? []).forEach((icon) => {
    if (icon.alt || !icon.filename) return;
    const file = icon.filename.split('/').pop().toLowerCase();
    const name = Object.entries(LOGO_NAMES).find(([part]) => file.includes(part))?.[1];

    if (name) {
      icon.alt = name;
      changes.push(`showcase.icons: name "${name}"`);
    } else {
      notes.push(`The logo ${file} has no name. Fill in its alt text.`);
    }
  });

  (find('certificates').certificate ?? []).forEach((card) => {
    const title = card.title?.trim();

    if (isEmpty(card.short_title)) {
      if (SHORT_TITLES[title]) {
        card.short_title = SHORT_TITLES[title];
        changes.push(`card "${title}": short_title "${card.short_title}"`);
      } else {
        notes.push(`The certificate "${title}" has no short_title. Its full title is shown.`);
      }
    }

    const fix = LINK_FIXES.find(({ from, title: name }) => name === title && from === card.url?.cached_url);
    if (fix) {
      card.url = { ...card.url, cached_url: fix.to, url: fix.to };
      changes.push(`card "${title}": link becomes ${fix.to}`);
    }
  });

  const contact = find('contact');
  Object.entries({ button: contact.button, social: contact.socials }).forEach(([component, links]) => {
    const [from, to] = LABEL_REPLACEMENTS[component];
    (links ?? [])
      .filter(({ label }) => label === from)
      .forEach((link) => {
        link.label = to;
        changes.push(`contact, ${component}: "${from}" becomes "${to}"`);
      });
  });

  // Only together with a new section, so an order chosen in Storyblok later is kept
  if (hasNewSection) {
    const ordered = orderBody(body, sections);
    if (ordered.some((blok, index) => blok !== oldContent.body?.[index])) {
      changes.push(`Order the sections: ${SECTIONS.map(({ component }) => component).join(', ')}`);
    }
    body = ordered;
  }

  const oldBlocks = body.filter((blok) => !sections.includes(blok) && isOldBlock(blok));
  if (oldBlocks.length > 0) {
    const names = oldBlocks.map(({ component, title }) => (title ? `${component} "${title}"` : component)).join(', ');

    if (removeOld) {
      body = body.filter((blok) => !oldBlocks.includes(blok));
      changes.push(`Remove from the page: ${names}`);
    } else {
      notes.push(`No longer needed on the page: ${names}. Remove them by hand, or run this with --remove-old.`);
    }
  }

  content.body = body;

  return { changes, content, images: [...images], notes };
};

export default planContent;
