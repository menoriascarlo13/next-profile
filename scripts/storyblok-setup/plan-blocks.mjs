import { BLOCKS, EXISTING_BLOCKS, NEW_SECTIONS } from './definitions.mjs';

/**
 * The block changes, as `{ create, notes, update }`. Fields are only added: nothing is renamed, removed or changed.
 * `roots` are the blocks that are content types, and `sections` the ones a page has to allow.
 * Throws when the space isn't what the script expects.
 */
const planBlocks = (
  components,
  { blocks = BLOCKS, existing = EXISTING_BLOCKS, roots = [], sections = NEW_SECTIONS } = {}
) => {
  const byName = new Map(components.map((component) => [component.name, component]));
  const missing = existing.filter((name) => !byName.has(name));
  if (missing.length > 0) throw new Error(`These blocks should already be in Storyblok: ${missing.join(', ')}`);

  const { schema: pageSchema } = byName.get('page');
  const bodyField = pageSchema.body;
  if (!bodyField) throw new Error('The "page" block has no "body" field');

  const isRestricted = Boolean(bodyField.restrict_components);
  const folder =
    isRestricted && bodyField.restrict_type === 'groups' ? bodyField.component_group_whitelist?.[0] : undefined;
  const notes = [];
  const create = [];
  const update = [];

  Object.entries(blocks).forEach(([name, fields]) => {
    const component = byName.get(name);

    if (!component) {
      const schema = Object.fromEntries(Object.entries(fields).map(([key, field], pos) => [key, { ...field, pos }]));
      create.push({
        // A page limited to blocks from a folder only accepts a section from that folder
        ...(folder && sections.includes(name) ? { component_group_uuid: folder } : {}),
        is_nestable: !roots.includes(name),
        is_root: roots.includes(name),
        name,
        schema
      });
      return;
    }

    Object.entries(fields).forEach(([key, field]) => {
      const current = component.schema[key];
      if (current && current.type !== field.type) {
        throw new Error(`"${name}.${key}" exists with type "${current.type}" instead of "${field.type}"`);
      }
    });

    const added = Object.keys(fields).filter((key) => !component.schema[key]);
    if (added.length === 0) return;

    const lastPos = Math.max(-1, ...Object.values(component.schema).map(({ pos }) => pos ?? 0));
    const newFields = Object.fromEntries(
      added.map((key, index) => [key, { ...fields[key], pos: lastPos + 1 + index }])
    );
    update.push({
      changes: [`add ${added.join(', ')}`],
      component: { ...component, schema: { ...component.schema, ...newFields } }
    });
  });

  if (isRestricted && !bodyField.restrict_type) {
    const allowed = bodyField.component_whitelist ?? [];
    const added = sections.filter((name) => !allowed.includes(name));

    if (added.length > 0) {
      const change = `allow ${added.join(', ')} in "body"`;
      const body = { ...bodyField, component_whitelist: [...allowed, ...added] };
      // The page can already have a new field, which a second update would undo
      const changed = update.find(({ component }) => component.name === 'page');

      if (changed) {
        changed.changes.push(change);
        changed.component.schema.body = body;
      } else {
        const page = byName.get('page');
        update.push({ changes: [change], component: { ...page, schema: { ...page.schema, body } } });
      }
    }
  }
  if (isRestricted && bodyField.restrict_type === 'tags') {
    notes.push(`The page only allows blocks with certain tags. Add that tag to: ${sections.join(', ')}.`);
  }

  return { create, notes, update };
};

export default planBlocks;
