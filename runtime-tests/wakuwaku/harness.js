// Harness aman: memuat modul murni wakuwaku (page+templates) seperti tests/setup.js,
// tanpa Jest/jsdom/fabric/CDN. Bukan uji browser interaktif.
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(process.env.HOME, 'workspace/custom-skills/jendral/upstream/izag8216__wakuwaku');
for (const mod of ['src/page.js', 'src/templates.js']) {
  const code = fs.readFileSync(path.join(root, mod), 'utf8');
  (0, eval)(code.replace(/^const\s+(\w+)\s*=\s*\(/gm, 'global.$1 = ('));
}
const page = PageModel.create('b5');
assert.strictEqual(page.width, 1820); assert.strictEqual(page.height, 2570);
assert.deepStrictEqual(PageModel.getCanvasSize(page), {width: 1780, height: 2530});
assert.strictEqual(PageModel.getAvailablePresets().length, 5);
assert.strictEqual(PageModel.validate(page).valid, true);
const list = LayoutTemplates.getTemplateList();
assert.strictEqual(list.length, 16);
const summary = {};
for (const t of list) {
  const panels = LayoutTemplates.generatePanels(t.key, 1780, 2530, 8);
  assert.ok(panels.length > 0, t.key);
  for (const p of panels) {
    assert.ok(p.x >= 0 && p.y >= 0 && p.width > 0 && p.height > 0, t.key);
    assert.ok(p.x + p.width <= 1780.01 && p.y + p.height <= 2530.01, t.key + ' out of bounds');
  }
  summary[t.key] = panels.length;
}
const sample = {page, canvas: {width: 1780, height: 2530}, template: 'manga-classic',
  panels: LayoutTemplates.generatePanels('manga-classic', 1780, 2530, 8), summary};
fs.writeFileSync(path.join(__dirname, 'panels-manga-classic.json'), JSON.stringify(sample, null, 2));
console.log('PASS page presets=5 canvas=1780x2530 templates=16');
console.log('panel counts', JSON.stringify(summary));
console.log('sample manga-classic panels=' + sample.panels.length);
