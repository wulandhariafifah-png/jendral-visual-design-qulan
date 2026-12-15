/**
 * Jest setup - loads source modules as browser globals
 * Transforms const declarations to global assignments for Node.js compatibility
 */

const fs = require('fs');
const path = require('path');

// Mock fabric.js
global.fabric = {
  Rect: class Rect {
    constructor(opts) {
      Object.assign(this, {
        left: 0, top: 0, width: 100, height: 100,
        fill: 'transparent', stroke: '#000', strokeWidth: 3,
        rx: 0, ry: 0, selectable: true, panelType: 'panel',
        scaleX: 1, scaleY: 1, angle: 0,
        ...opts,
      });
    }
    set(key, val) {
      if (typeof key === 'object') Object.assign(this, key);
      else this[key] = val;
      return this;
    }
    getScaledWidth() { return this.width * (this.scaleX || 1); }
    getScaledHeight() { return this.height * (this.scaleY || 1); }
  },
  Image: { fromURL: jest.fn() },
};

const modules = [
  'src/page.js',
  'src/panel.js',
  'src/templates.js',
  'src/exporter.js',
  'src/storage.js',
];

modules.forEach(mod => {
  const code = fs.readFileSync(path.join(__dirname, '..', mod), 'utf8');
  // Transform: const Foo = (() -> global.Foo = ((
  const transformed = code.replace(/^const\s+(\w+)\s*=\s*\(/gm, 'global.$1 = (');
  // Use indirect eval to execute in global scope
  (0, eval)(transformed);
});
