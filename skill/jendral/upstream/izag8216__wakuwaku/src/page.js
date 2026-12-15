/**
 * WakuWaku - Page Model
 * Page size presets, bleed margins, and page state
 */

const PageModel = (() => {
  const PRESETS = {
    b5: { name: 'B5 (182x257mm)', width: 1820, height: 2570, unit: 'px@10x' },
    a4: { name: 'A4 (210x297mm)', width: 2100, height: 2970, unit: 'px@10x' },
    a5: { name: 'A5 (148x210mm)', width: 1480, height: 2100, unit: 'px@10x' },
    webtoon: { name: 'Webtoon (800x1200px)', width: 800, height: 1200, unit: 'px' },
    uscomic: { name: 'US Comic (6.625x10.25in)', width: 660, height: 1025, unit: 'px@100dpi' },
  };

  const DEFAULT_BLEED = 20;
  const DEFAULT_PRESET = 'b5';

  function create(presetKey, overrides) {
    const key = (presetKey && PRESETS[presetKey]) ? presetKey : DEFAULT_PRESET;
    const preset = PRESETS[key];
    const page = {
      width: preset.width,
      height: preset.height,
      bleed: DEFAULT_BLEED,
      presetKey: key,
      presetName: preset.name,
      backgroundColor: '#ffffff',
    };
    if (overrides) {
      Object.keys(overrides).forEach(k => {
        if (k in page) page[k] = overrides[k];
      });
    }
    return page;
  }

  function getCanvasSize(page) {
    return {
      width: page.width - page.bleed * 2,
      height: page.height - page.bleed * 2,
    };
  }

  function getAvailablePresets() {
    return Object.keys(PRESETS).map(key => ({
      key,
      ...PRESETS[key],
    }));
  }

  function validate(page) {
    const errors = [];
    if (!page.width || page.width < 100) errors.push('Width must be >= 100');
    if (!page.height || page.height < 100) errors.push('Height must be >= 100');
    if (page.bleed < 0) errors.push('Bleed must be >= 0');
    return { valid: errors.length === 0, errors };
  }

  return {
    PRESETS,
    DEFAULT_PRESET,
    DEFAULT_BLEED,
    create,
    getCanvasSize,
    getAvailablePresets,
    validate,
  };
})();
