/**
 * Every Arabic text of the interface must have its French and English version.
 * Reads the source files instead of rendering them, so no screen is forgotten.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { CATALOG } from '../lib/catalog';

const ARABIC = /[\u0621-\u064a]/;
/** Fictional demonstration posts and names: content, not interface. */
const CONTENT = /features[\\/]family-community[\\/]mock/;
/** Kept in Arabic in every language. */
const ORIGINAL = new Set([
  'إذا الشعبُ يومًا أرادَ الحياةَ', 'فلا بدّ أن يستجيبَ القدرْ',
  'ولا بدّ لليلِ أن ينجلي', 'ولا بدّ للقيدِ أن ينكسرْ',
]);

const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sources(path);
    return /\.tsx?$/.test(entry.name) && !CONTENT.test(path) ? [path] : [];
  });

/** Texts that already carry their three languages: t('…', '…', '…'), { ar, fr, en } and ['…', '…', '…']. */
function carriesLanguages(node: ts.Node): boolean {
  const parent = node.parent;
  if (ts.isCallExpression(parent) && parent.expression.getText() === 't' && parent.arguments.length >= 3) return true;
  if (ts.isArrayLiteralExpression(parent) && parent.elements.length === 3 && !ARABIC.test(parent.elements[1].getText())) return true;
  return ts.isPropertyAssignment(parent) && parent.name.getText() === 'ar';
}

const missing = ['screens', 'components', 'features', 'hooks', 'navigation'].flatMap(sources).flatMap((path) => {
  const found: string[] = [];
  const file = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true,
    path.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const visit = (node: ts.Node) => {
    if ((ts.isStringLiteralLike(node) && !carriesLanguages(node)) || ts.isJsxText(node)) {
      const text = ts.isJsxText(node) ? node.text.replace(/\s+/g, ' ').trim() : node.text;
      if (ARABIC.test(text) && !CATALOG[text] && !ORIGINAL.has(text)) {
        found.push(`${path}:${file.getLineAndCharacterOfPosition(node.getStart()).line + 1} ${text}`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
});

/** Arabic written directly where nothing translates it: React Native's own parts, and UserText (members' words). */
const PLAIN = new Set(['View', 'Pressable', 'Image', 'TextInput', 'ScrollView', 'RNText', 'UserText']);
const bypassing = ['screens', 'components', 'features'].flatMap(sources).flatMap((path) => {
  const found: string[] = [];
  const file = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const visit = (node: ts.Node) => {
    const report = (text: string) => {
      if (ARABIC.test(text) && !ORIGINAL.has(text.trim())) found.push(`${path} ${text.replace(/\s+/g, ' ').trim()}`);
    };
    if (ts.isJsxText(node) && ts.isJsxElement(node.parent) && PLAIN.has(node.parent.openingElement.tagName.getText())) report(node.text);
    if (ts.isJsxAttribute(node) && node.initializer && ts.isStringLiteral(node.initializer) && PLAIN.has(node.parent.parent.tagName.getText())) report(node.initializer.text);
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
});

describe('interface translations', () => {
  it('has French and English for every Arabic text', () => {
    expect(missing).toEqual([]);
  });

  it('sends every interface text through the translator', () => {
    expect(bypassing).toEqual([]);
  });

  it('keeps the same placeholders in every language', () => {
    const slots = (text: string) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort().join();
    const broken = Object.entries(CATALOG).filter(([ar, { fr, en }]) => slots(ar) !== slots(fr) || slots(ar) !== slots(en));
    expect(broken.map(([ar]) => ar)).toEqual([]);
  });
});
