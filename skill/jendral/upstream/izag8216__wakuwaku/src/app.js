/**
 * WakuWaku - Main Application Controller
 * Orchestrates all modules
 */

const WakuWakuApp = (() => {
  let canvas = null;
  let page = null;
  let panelDefaults = null;
  let gutter = PanelModel.DEFAULT_GUTTER;
  let history = [];
  let historyIndex = -1;
  const MAX_HISTORY = 50;

  function init() {
    page = PageModel.create('b5');
    panelDefaults = PanelModel.createDefaults();

    canvas = CanvasManager.init(
      document.getElementById('canvas-container'),
      page,
      panelDefaults,
      { onPanelCreated: saveHistory }
    );

    ToolbarUI.create({
      changePagePreset,
      updateSelectedBorder,
      setGutter,
      setGridSize,
      applyTemplate,
      importImage,
      exportAs,
      saveProject,
      loadProject,
      undo,
      redo,
    });

    // Track selection for toolbar updates
    canvas.on('selection:created', onSelectionChange);
    canvas.on('selection:updated', onSelectionChange);
    canvas.on('object:modified', saveHistory);

    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboard);

    // Auto-save every 30s
    StorageManager.startAutoSave(canvas, page, panelDefaults, gutter);

    // Check for auto-saved project
    const autoSaved = StorageManager.loadAutoSave();
    if (autoSaved) {
      const doRestore = confirm('Auto-saved project found. Restore?');
      if (doRestore) {
        restoreProject(autoSaved);
      }
    }

    saveHistory();
  }

  function onSelectionChange(opt) {
    const selected = opt.selected ? opt.selected[0] : null;
    if (selected && selected.panelType === 'panel') {
      ToolbarUI.updateSelectionUI(selected);
    }
  }

  function handleKeyboard(e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.ctrlKey || e.metaKey) {
      if (e.key === 'z') { e.preventDefault(); undo(); }
      if (e.key === 'y') { e.preventDefault(); redo(); }
      if (e.key === 's') { e.preventDefault(); saveProject(); }
    }
  }

  // History (Undo/Redo)
  function saveHistory() {
    const state = JSON.stringify(
      StorageManager.serializeProject(canvas, page, panelDefaults, gutter)
    );
    // Don't save duplicate states
    if (historyIndex >= 0 && history[historyIndex] === state) return;

    // Truncate future states if we're in the middle of history
    if (historyIndex < history.length - 1) {
      history = history.slice(0, historyIndex + 1);
    }

    history.push(state);
    if (history.length > MAX_HISTORY) {
      history.shift();
    }
    historyIndex = history.length - 1;
  }

  function undo() {
    if (historyIndex <= 0) return;
    historyIndex--;
    restoreFromHistory();
  }

  function redo() {
    if (historyIndex >= history.length - 1) return;
    historyIndex++;
    restoreFromHistory();
  }

  function restoreFromHistory() {
    const state = JSON.parse(history[historyIndex]);
    const restored = StorageManager.deserializeProject(canvas, state);
    page = PageModel.create(state.page.presetKey, state.page);
    panelDefaults = restored.panelDefaults;
    gutter = restored.gutter;
  }

  // Page
  function changePagePreset(presetKey) {
    page = PageModel.create(presetKey);
    CanvasManager.resize(page);
    CanvasManager.clearAll();
    history = [];
    historyIndex = -1;
    saveHistory();
  }

  // Border
  function updateSelectedBorder(settings) {
    const active = canvas.getActiveObject();
    if (active && active.panelType === 'panel') {
      PanelModel.updateBorder(active, settings);
      canvas.renderAll();
      saveHistory();
    } else {
      // Update defaults
      Object.assign(panelDefaults.border, settings);
    }
  }

  // Gutter
  function setGutter(value) {
    gutter = PanelModel.setGutter([], value);
  }

  // Grid
  function setGridSize(value) {
    CanvasManager.setGridSize(value);
  }

  // Templates
  function applyTemplate(templateKey) {
    const size = PageModel.getCanvasSize(page);
    const panels = LayoutTemplates.generatePanels(
      templateKey, size.width, size.height, gutter
    );
    if (panels.length === 0) return;

    CanvasManager.clearAll();

    panels.forEach(p => {
      const panel = PanelModel.createFabricRect(p.x, p.y, p.width, p.height, {
        border: panelDefaults.border,
      });
      canvas.add(panel);
    });

    canvas.renderAll();
    saveHistory();
  }

  // Image Import
  function importImage() {
    const active = canvas.getActiveObject();
    if (!active || active.panelType !== 'panel') {
      alert('Select a panel first, then import an image.');
      return;
    }

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (ev) => {
        fabric.Image.fromURL(ev.target.result, (img) => {
          const panelBounds = PanelModel.getPanelBounds(active);

          // Scale image to fill panel
          const scaleX = panelBounds.width / img.width;
          const scaleY = panelBounds.height / img.height;
          const scale = Math.max(scaleX, scaleY);

          img.set({
            left: panelBounds.x,
            top: panelBounds.y,
            scaleX: scale,
            scaleY: scale,
            clipPath: new fabric.Rect({
              left: 0,
              top: 0,
              width: panelBounds.width,
              height: panelBounds.height,
              originX: 'left',
              originY: 'top',
            }),
            selectable: false,
            evented: false,
          });

          // Insert image behind the panel border
          canvas.insertAt(img, canvas.getObjects().indexOf(active));
          canvas.renderAll();
          saveHistory();
        });
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  // Export
  function exportAs(format) {
    try {
      switch (format) {
        case 'png':
          ExportManager.exportPNG(canvas);
          break;
        case 'svg':
          ExportManager.exportSVG(canvas);
          break;
        case 'pdf':
          ExportManager.exportPDF(canvas);
          break;
      }
    } catch (err) {
      alert('Export failed: ' + err.message);
    }
  }

  // Save/Load
  function saveProject() {
    StorageManager.saveToFile(canvas, page, panelDefaults, gutter);
    StorageManager.autoSave(canvas, page, panelDefaults, gutter);
  }

  function loadProject() {
    StorageManager.loadFromFile().then(data => {
      restoreProject(data);
    }).catch(err => {
      alert('Load failed: ' + err.message);
    });
  }

  function restoreProject(data) {
    const restored = StorageManager.deserializeProject(canvas, data);
    page = PageModel.create(data.page.presetKey, data.page);
    panelDefaults = restored.panelDefaults;
    gutter = restored.gutter;

    // Update toolbar controls
    document.getElementById('page-preset').value = data.page.presetKey;
    document.getElementById('gutter-size').value = gutter;
    if (panelDefaults && panelDefaults.border) {
      document.getElementById('border-width').value = panelDefaults.border.width;
      document.getElementById('border-color').value = panelDefaults.border.color;
      document.getElementById('border-radius').value = panelDefaults.border.cornerRadius;
    }

    CanvasManager.resize(page);
    history = [];
    historyIndex = -1;
    saveHistory();
  }

  return { init };
})();

// Boot
document.addEventListener('DOMContentLoaded', () => {
  WakuWakuApp.init();
});
