/**
 * Writes dist/__labels.json: Arabic source string -> { fr, en }.
 *
 * The screenshot harness clicks UI labels by their Arabic source text, so a
 * French or English capture needs the same strings in those languages. Deriving
 * the map from lib/catalog.ts keeps the harness honest: it can only reach a
 * screen through labels the app actually ships.
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');

async function main() {
  const mod = await import(pathToFileURL(path.join(root, 'lib', 'catalog.ts')).href);
  const catalog = mod.CATALOG;
  const out = {};
  for (const [key, value] of Object.entries(catalog)) {
    out[key] = { fr: value.fr, en: value.en };
  }
  fs.writeFileSync(path.join(dist, '__labels.json'), JSON.stringify(out), 'utf8');
  console.log('labels written:', Object.keys(out).length);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
