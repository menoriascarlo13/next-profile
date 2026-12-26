import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import ts from 'typescript';

import emptyArticle from './content/blog/empty-article.json';
import projectStory from './content/blog/project-story.json';
import technicalPost from './content/blog/technical-post.json';
import home from './content/home.json';
import { expect, test } from './support/test';

const CONFIGS = path.join(__dirname, '../src/configs');

// Reads the file instead of importing it, because the components import CSS
const getRegisteredBlocks = (file: string, variable: string) => {
  const config = path.join(CONFIGS, file);
  const source = ts.createSourceFile(config, readFileSync(config, 'utf8'), ts.ScriptTarget.Latest, true);
  const blocks: string[] = [];

  const visit = (node: ts.Node) => {
    if (
      ts.isVariableDeclaration(node) &&
      node.name.getText() === variable &&
      node.initializer &&
      ts.isSatisfiesExpression(node.initializer) &&
      ts.isObjectLiteralExpression(node.initializer.expression)
    ) {
      node.initializer.expression.properties.forEach((property) => {
        if (!property.name || !(ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))) {
          throw new Error(`Unable to read the block name in: ${property.getText()}`);
        }
        blocks.push(property.name.text);
      });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);

  return blocks;
};

test('every registered block has sample content and a spec', () => {
  // These two hold all the others. e2e/article.spec.ts covers the article.
  const blocks = getRegisteredBlocks('components-config.ts', 'components').filter(
    (block) => block !== 'page' && block !== 'article'
  );
  const sampled = home.content.body.map(({ component }) => component);

  expect(blocks.length).toBeGreaterThan(0);
  expect(
    blocks.filter((block) => !sampled.includes(block)),
    'Add these blocks to e2e/content/home.json'
  ).toEqual([]);
  expect(
    blocks.filter((block) => !existsSync(path.join(__dirname, `blocks/${block}.spec.ts`))),
    'Add a spec for these blocks in e2e/blocks'
  ).toEqual([]);
});

test('every article block is in a sample article, also with empty fields', () => {
  const blocks = getRegisteredBlocks('article-blocks.ts', 'ARTICLE_BLOCKS');
  const getNames = (articles: { content: { body: { component: string }[] } }[]) =>
    articles.flatMap(({ content }) => content.body.map(({ component }) => component));
  const sampled = getNames([projectStory, technicalPost]);
  const empty = getNames([emptyArticle]);

  expect(blocks.length).toBeGreaterThan(0);
  expect(blocks.filter((block) => !sampled.includes(block) || !empty.includes(block))).toEqual([]);
});
