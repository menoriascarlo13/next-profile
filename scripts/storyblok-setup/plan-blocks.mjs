import { BLOCKS, EXISTING_BLOCKS, NEW_SECTIONS } from './definitions.mjs';

/**
 * The block changes, as `{ create, notes, update }`. Fields are only added: nothing is renamed, removed or changed.
 * Throws when the space isn't what the script expects.
 */
const planBlocks = (components) => {
  const byName = new Map(components.map((component) => [component.name, component]));
  const missing = EXISTING_BLOCKS.filter((name) => !byName.has(name));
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

  Object.entries(BLOCKS).forEach(([name, fields]) => {
    const component = byName.get(name);

    if (!component) {
      const schema = Object.fromEntries(Object.entries(fields).map(([key, field], pos) => [key, { ...field, pos }]));
      create.push({
        // A page limited to blocks from a folder only accepts a section from that folder
        ...(folder && NEW_SECTIONS.includes(name) ? { component_group_uuid: folder } : {}),
        is_nestable: true,
        is_root: false,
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
    const added = NEW_SECTIONS.filter((name) => !allowed.includes(name));

    if (added.length > 0) {
      const page = byName.get('page');
      const body = { ...bodyField, component_whitelist: [...allowed, ...added] };
      update.push({
        changes: [`allow ${added.join(', ')} in "body"`],
        component: { ...page, schema: { ...page.schema, body } }
      });
    }
  }
  if (isRestricted && bodyField.restrict_type === 'tags') {
    notes.push('The page only allows blocks with certain tags. Add that tag to services, projects and assistant.');
  }

  return { create, notes, update };
};

export default planBlocks;
