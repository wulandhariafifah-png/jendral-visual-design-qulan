/**
 * Integration Tests - Full Workflow
 */

describe('Integration: Panel Workflow', () => {
  test('Page + Panel: create page and validate', () => {
    const page = PageModel.create('b5');
    const validation = PageModel.validate(page);
    expect(validation.valid).toBe(true);
  });

  test('Template + Panel: generate and verify panels', () => {
    const page = PageModel.create('b5');
    const size = PageModel.getCanvasSize(page);
    const panels = LayoutTemplates.generatePanels('4koma', size.width, size.height, 8);
    expect(panels).toHaveLength(4);

    const fabricPanels = panels.map(p =>
      PanelModel.createFabricRect(p.x, p.y, p.width, p.height, {
        border: PanelModel.createDefaults().border,
      })
    );
    fabricPanels.forEach(fp => {
      expect(fp.left).toBeGreaterThanOrEqual(0);
      expect(fp.top).toBeGreaterThanOrEqual(0);
    });
  });

  test('Storage: serialize and deserialize roundtrip', () => {
    const mockCanvas = {
      getObjects: jest.fn(() => [
        { panelType: 'panel', left: 10, top: 20, width: 100, height: 200,
          stroke: '#000', strokeWidth: 3, rx: 0, ry: 0,
          scaleX: 1, scaleY: 1, angle: 0 },
      ]),
      renderAll: jest.fn(),
      remove: jest.fn(),
      add: jest.fn(),
    };

    const page = PageModel.create('b5');
    const defaults = PanelModel.createDefaults();

    const serialized = StorageManager.serializeProject(mockCanvas, page, defaults, 8);
    expect(serialized.version).toBe('1.0.0');
    expect(serialized.panels).toHaveLength(1);
    expect(serialized.page.presetKey).toBe('b5');

    const json = JSON.stringify(serialized);
    const parsed = JSON.parse(json);
    expect(parsed.panels).toHaveLength(1);
  });

  test('Storage: auto-save to localStorage', () => {
    const mockCanvas = {
      getObjects: jest.fn(() => []),
      renderAll: jest.fn(),
    };
    const page = PageModel.create('a4');
    const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');

    StorageManager.autoSave(mockCanvas, page, PanelModel.createDefaults(), 8);
    expect(setItemSpy).toHaveBeenCalled();
    setItemSpy.mockRestore();
  });

  test('All templates generate valid panels for all presets', () => {
    const presets = PageModel.getAvailablePresets();
    const templates = LayoutTemplates.getTemplateList();

    presets.forEach(preset => {
      const page = PageModel.create(preset.key);
      const size = PageModel.getCanvasSize(page);
      templates.forEach(tmpl => {
        const panels = LayoutTemplates.generatePanels(tmpl.key, size.width, size.height, 8);
        expect(panels.length).toBeGreaterThan(0);
        panels.forEach(p => {
          expect(p.width).toBeGreaterThan(0);
          expect(p.height).toBeGreaterThan(0);
        });
      });
    });
  });
});
