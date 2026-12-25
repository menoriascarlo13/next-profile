// Example values for the texts with numbers in them
const EXAMPLES = { perRow: [3], showMore: [4, 15], shown: ['React', 4, 15] };

const getRows = (english, translated, key) => {
  if (typeof english === 'object') {
    return Object.keys(english).flatMap((name) => getRows(english[name], translated[name], name));
  }
  if (typeof english !== 'function') return [[english, translated]];
  if (!EXAMPLES[key]) throw new Error(`Add example values for "${key}" to review.mjs`);

  return [[english(...EXAMPLES[key]), translated(...EXAMPLES[key])]];
};

const escape = (text) => text.replace(/\|/g, '\\|').replace(/\n/g, '<br>');

const getTable = (rows) =>
  ['| English | Translation |', '| --- | --- |', ...rows.map((row) => `| ${row.map(escape).join(' | ')} |`)].join('\n');

/** A page for a fluent reader, with every text next to the English. */
const getReview = ({ english, name, page, texts }) => `# ${name} texts to check

Please read these as an employer would. Correct anything that is wrong or sounds unnatural. Product names stay in English.

## On the page

${getTable(Object.entries(page))}

## Menu, buttons and messages

${getTable(getRows(english, texts))}
`;

export default getReview;
