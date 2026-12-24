import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import ts from 'typescript';

import home from './content/home.json';
import { expect, test } from './support/test';

const CONFIG = path.join(__dirname, '../src/configs/components-config.ts');

// Reads the file instead of importing it, because the components import CSS
const getRegisteredBlocks = () => {
  const source = ts.createSourceFile(CONFIG, readFileSync(CONFIG, 'utf8'), ts.ScriptTarget.Latest, true);
  const blocks: string[] = [];

  const visit = (node: ts.Node) => {
    if (
      ts.isVariableDeclaration(node) &&
      node.name.getText() === 'components' &&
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

  // The page block holds all the others, so every test covers it
  return blocks.filter((block) => block !== 'page');
};

test('every registered block has sample content and a spec', () => {
  const blocks = getRegisteredBlocks();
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
