/**
 * Panel Model Tests
 */

describe('PanelModel', () => {
  test('createDefaults returns expected structure', () => {
    const defaults = PanelModel.createDefaults();
    expect(defaults).toHaveProperty('border');
    expect(defaults).toHaveProperty('gutter');
    expect(defaults.border).toHaveProperty('width');
    expect(defaults.border).toHaveProperty('color');
    expect(defaults.border).toHaveProperty('cornerRadius');
  });

  test('createFabricRect creates rect with minimum size', () => {
    const rect = PanelModel.createFabricRect(10, 10, 5, 5);
    expect(rect.width).toBeGreaterThanOrEqual(10);
    expect(rect.height).toBeGreaterThanOrEqual(10);
  });

  test('createFabricRect uses custom border settings', () => {
    const rect = PanelModel.createFabricRect(0, 0, 100, 100, {
      border: { color: '#ff0000', width: 5, cornerRadius: 10 },
    });
    expect(rect.stroke).toBe('#ff0000');
    expect(rect.strokeWidth).toBe(5);
    expect(rect.rx).toBe(10);
  });

  test('updateBorder modifies panel properties', () => {
    const panel = { set: jest.fn() };
    PanelModel.updateBorder(panel, { color: '#00ff00' });
    expect(panel.set).toHaveBeenCalled();
  });

  test('updateBorder ignores null panel', () => {
    expect(() => PanelModel.updateBorder(null, { color: '#000' })).not.toThrow();
  });

  test('setGutter returns non-negative value', () => {
    expect(PanelModel.setGutter([], -5)).toBe(0);
    expect(PanelModel.setGutter([], 10)).toBe(10);
  });

  test('snapToGrid snaps correctly', () => {
    expect(PanelModel.snapToGrid(23, 10)).toBe(20);
    expect(PanelModel.snapToGrid(27, 10)).toBe(30);
    expect(PanelModel.snapToGrid(25, 10)).toBe(30);
  });

  test('snapToGrid returns value when grid is 0', () => {
    expect(PanelModel.snapToGrid(23, 0)).toBe(23);
  });

  test('panelsOverlap detects overlapping panels', () => {
    const a = {
      left: 0, top: 0, getScaledWidth: () => 100, getScaledHeight: () => 100,
    };
    const b = {
      left: 50, top: 50, getScaledWidth: () => 100, getScaledHeight: () => 100,
    };
    expect(PanelModel.panelsOverlap(a, b)).toBe(true);
  });

  test('panelsOverlap detects non-overlapping panels', () => {
    const a = {
      left: 0, top: 0, getScaledWidth: () => 50, getScaledHeight: () => 50,
    };
    const b = {
      left: 100, top: 100, getScaledWidth: () => 50, getScaledHeight: () => 50,
    };
    expect(PanelModel.panelsOverlap(a, b)).toBe(false);
  });

  test('getPanelBounds returns correct bounds', () => {
    const panel = {
      left: 10, top: 20,
      getScaledWidth: () => 100,
      getScaledHeight: () => 200,
    };
    const bounds = PanelModel.getPanelBounds(panel);
    expect(bounds).toEqual({ x: 10, y: 20, width: 100, height: 200 });
  });
});
