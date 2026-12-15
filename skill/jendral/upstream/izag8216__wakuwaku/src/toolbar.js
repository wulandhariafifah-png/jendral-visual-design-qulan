/**
 * WakuWaku - Toolbar UI Controller
 * Border, gutter, template selection, export controls
 */

const ToolbarUI = (() => {
  function create(app) {
    const toolbar = document.getElementById('toolbar');
    if (!toolbar) return;

    toolbar.innerHTML = `
      <div class="toolbar-group">
        <label>Page Size</label>
        <select id="page-preset">
          ${PageModel.getAvailablePresets().map(p =>
            `<option value="${p.key}">${p.name}</option>`
          ).join('')}
        </select>
      </div>

      <div class="toolbar-divider"></div>

      <div class="toolbar-group">
        <label>Border</label>
        <input type="number" id="border-width" value="3" min="0.5" max="20" step="0.5" title="Border width">
        <input type="color" id="border-color" value="#000000" title="Border color">
        <input type="number" id="border-radius" value="0" min="0" max="50" step="1" title="Corner radius">
      </div>

      <div class="toolbar-group">
        <label>Gutter</label>
        <input type="number" id="gutter-size" value="8" min="0" max="50" step="1" title="Gutter spacing">
      </div>

      <div class="toolbar-group">
        <label>Grid Snap</label>
        <input type="number" id="grid-size" value="0" min="0" max="50" step="5" title="Grid size (0=off)">
      </div>

      <div class="toolbar-divider"></div>

      <div class="toolbar-group">
        <label>Templates</label>
        <select id="template-select">
          <option value="">-- Select --</option>
          ${LayoutTemplates.getTemplateList().map(t =>
            `<option value="${t.key}">${t.name}</option>`
          ).join('')}
        </select>
        <button id="btn-apply-template" title="Apply template">Apply</button>
      </div>

      <div class="toolbar-divider"></div>

      <div class="toolbar-group">
        <label>Image</label>
        <button id="btn-import-image" title="Import image to selected panel">Import</button>
      </div>

      <div class="toolbar-divider"></div>

      <div class="toolbar-group">
        <label>Export</label>
        <button id="btn-export-png">PNG</button>
        <button id="btn-export-svg">SVG</button>
        <button id="btn-export-pdf">PDF</button>
      </div>

      <div class="toolbar-divider"></div>

      <div class="toolbar-group">
        <label>Project</label>
        <button id="btn-save" title="Save project (Ctrl+S)">Save</button>
        <button id="btn-load" title="Load project">Load</button>
      </div>

      <div class="toolbar-divider"></div>

      <div class="toolbar-group">
        <button id="btn-undo" title="Undo (Ctrl+Z)">Undo</button>
        <button id="btn-redo" title="Redo (Ctrl+Y)">Redo</button>
      </div>
    `;

    bindEvents(app);
  }

  function bindEvents(app) {
    // Page preset
    document.getElementById('page-preset').addEventListener('change', (e) => {
      app.changePagePreset(e.target.value);
    });

    // Border controls - apply to selected panel
    document.getElementById('border-width').addEventListener('change', (e) => {
      app.updateSelectedBorder({ width: parseFloat(e.target.value) });
    });
    document.getElementById('border-color').addEventListener('change', (e) => {
      app.updateSelectedBorder({ color: e.target.value });
    });
    document.getElementById('border-radius').addEventListener('change', (e) => {
      app.updateSelectedBorder({ cornerRadius: parseFloat(e.target.value) });
    });

    // Gutter
    document.getElementById('gutter-size').addEventListener('change', (e) => {
      app.setGutter(parseInt(e.target.value, 10));
    });

    // Grid
    document.getElementById('grid-size').addEventListener('change', (e) => {
      app.setGridSize(parseInt(e.target.value, 10));
    });

    // Templates
    document.getElementById('btn-apply-template').addEventListener('click', () => {
      const key = document.getElementById('template-select').value;
      if (key) app.applyTemplate(key);
    });

    // Image import
    document.getElementById('btn-import-image').addEventListener('click', () => {
      app.importImage();
    });

    // Export
    document.getElementById('btn-export-png').addEventListener('click', () => app.exportAs('png'));
    document.getElementById('btn-export-svg').addEventListener('click', () => app.exportAs('svg'));
    document.getElementById('btn-export-pdf').addEventListener('click', () => app.exportAs('pdf'));

    // Save/Load
    document.getElementById('btn-save').addEventListener('click', () => app.saveProject());
    document.getElementById('btn-load').addEventListener('click', () => app.loadProject());

    // Undo/Redo
    document.getElementById('btn-undo').addEventListener('click', () => app.undo());
    document.getElementById('btn-redo').addEventListener('click', () => app.redo());
  }

  function updateSelectionUI(panel) {
    if (!panel) return;
    const bw = document.getElementById('border-width');
    const bc = document.getElementById('border-color');
    const br = document.getElementById('border-radius');
    if (bw) bw.value = panel.strokeWidth;
    if (bc) bc.value = panel.stroke;
    if (br) br.value = panel.rx;
  }

  return {
    create,
    updateSelectionUI,
  };
})();
