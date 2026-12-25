/** Marks the fields as translatable, as `{ changes, component }` for each block. Nothing else about them changes. */
export const planFields = (components, fields) =>
  Object.entries(fields).flatMap(([name, keys]) => {
    const component = components.find((item) => item.name === name);
    if (!component) throw new Error(`The block "${name}" should already be in Storyblok`);

    const missing = keys.filter((key) => !component.schema[key]);
    if (missing.length > 0) throw new Error(`"${name}" has no field ${missing.join(', ')}`);

    const changes = keys.filter((key) => !component.schema[key].translatable);
    if (changes.length === 0) return [];

    const changed = Object.fromEntries(changes.map((key) => [key, { ...component.schema[key], translatable: true }]));

    return [{ changes, component: { ...component, schema: { ...component.schema, ...changed } } }];
  });

/**
 * Adds the Swedish texts that are still empty. `kept` lists the texts in Storyblok that differ from sv.json, because
 * they were corrected there or because the English changed. `missing` and `unused` show changed English text too.
 */
export const planTranslations = (content, fields, { sv, tl }) => {
  const changes = [];
  const kept = [];
  const texts = new Set();

  const visit = (value) => {
    if (Array.isArray(value)) return value.map(visit);
    if (typeof value !== 'object' || value === null) return value;

    const blok = Object.fromEntries(Object.entries(value).map(([key, item]) => [key, visit(item)]));
    (fields[blok.component] ?? []).forEach((field) => {
      const text = blok[field];
      if (typeof text !== 'string' || !text.trim()) return;
      texts.add(text);

      const key = `${field}__i18n__sv`;
      if (!sv[text]) return;
      if (blok[key]?.trim()) {
        if (blok[key] !== sv[text]) {
          kept.push(`${blok.component}.${field}: ${JSON.stringify(blok[key])}, not ${JSON.stringify(sv[text])}`);
        }
        return;
      }
      blok[key] = sv[text];
      changes.push(`${blok.component}.${field}: ${JSON.stringify(text)} -> ${JSON.stringify(sv[text])}`);
    });

    return blok;
  };

  const next = visit(content);
  const getMissing = (list) => [...texts].filter((text) => !list[text]);
  const getUnused = (list) => Object.keys(list).filter((text) => !texts.has(text));

  return {
    changes,
    content: next,
    kept,
    missing: { sv: getMissing(sv), tl: getMissing(tl) },
    unused: { sv: getUnused(sv), tl: getUnused(tl) }
  };
};
