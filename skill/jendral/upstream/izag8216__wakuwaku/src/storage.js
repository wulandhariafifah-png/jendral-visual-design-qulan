/**
 * WakuWaku - Storage Manager
 * Save/load project as JSON, localStorage auto-save
 */

const StorageManager = (() => {
  const STORAGE_KEY = 'wakuwaku_project';
  const AUTO_SAVE_KEY = 'wakuwaku_autosave';
  let autoSaveInterval = null;

  function serializeProject(canvas, page, panelDefaults, gutter) {
    const panels = canvas.getObjects()
      .filter(obj => obj.panelType === 'panel')
      .map(obj => ({
        left: obj.left,
        top: obj.top,
        width: obj.width,
        height: obj.height,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        stroke: obj.stroke,
        strokeWidth: obj.strokeWidth,
        rx: obj.rx,
        ry: obj.ry,
        angle: obj.angle,
      }));

    return {
      version: '1.0.0',
      page: {
        width: page.width,
        height: page.height,
        bleed: page.bleed,
        presetKey: page.presetKey,
        backgroundColor: page.backgroundColor,
      },
      panelDefaults: panelDefaults || PanelModel.createDefaults(),
      gutter: gutter || PanelModel.DEFAULT_GUTTER,
      panels,
      savedAt: new Date().toISOString(),
    };
  }

  function deserializeProject(canvas, data) {
    if (!data || !data.panels) {
      throw new Error('Invalid project data');
    }

    // Clear existing panels
    canvas.getObjects()
      .filter(obj => obj.panelType === 'panel')
      .forEach(obj => canvas.remove(obj));

    // Recreate panels
    data.panels.forEach(p => {
      const panel = PanelModel.createFabricRect(p.left, p.top, p.width, p.height, {
        border: {
          color: p.stroke,
          width: p.strokeWidth,
          cornerRadius: p.rx,
        },
      });
      if (p.scaleX) panel.set('scaleX', p.scaleX);
      if (p.scaleY) panel.set('scaleY', p.scaleY);
      if (p.angle) panel.set('angle', p.angle);
      canvas.add(panel);
    });

    canvas.renderAll();
    return {
      page: data.page,
      panelDefaults: data.panelDefaults,
      gutter: data.gutter,
    };
  }

  function saveToFile(canvas, page, panelDefaults, gutter) {
    const data = serializeProject(canvas, page, panelDefaults, gutter);
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.download = `wakuwaku-${data.page.presetKey || 'custom'}-${Date.now()}.json`;
    link.href = url;
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return data;
  }

  function loadFromFile() {
    return new Promise((resolve, reject) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return reject(new Error('No file selected'));

        const reader = new FileReader();
        reader.onload = (ev) => {
          try {
            const data = JSON.parse(ev.target.result);
            resolve(data);
          } catch (err) {
            reject(new Error('Invalid JSON file'));
          }
        };
        reader.readAsText(file);
      };
      input.click();
    });
  }

  function autoSave(canvas, page, panelDefaults, gutter) {
    try {
      const data = serializeProject(canvas, page, panelDefaults, gutter);
      localStorage.setItem(AUTO_SAVE_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      console.warn('Auto-save failed:', e);
      return false;
    }
  }

  function loadAutoSave() {
    try {
      const raw = localStorage.getItem(AUTO_SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function clearAutoSave() {
    localStorage.removeItem(AUTO_SAVE_KEY);
  }

  function startAutoSave(canvas, page, panelDefaults, gutter, intervalMs) {
    stopAutoSave();
    autoSaveInterval = setInterval(() => {
      autoSave(canvas, page, panelDefaults, gutter);
    }, intervalMs || 30000);
  }

  function stopAutoSave() {
    if (autoSaveInterval) {
      clearInterval(autoSaveInterval);
      autoSaveInterval = null;
    }
  }

  return {
    serializeProject,
    deserializeProject,
    saveToFile,
    loadFromFile,
    autoSave,
    loadAutoSave,
    clearAutoSave,
    startAutoSave,
    stopAutoSave,
  };
})();
