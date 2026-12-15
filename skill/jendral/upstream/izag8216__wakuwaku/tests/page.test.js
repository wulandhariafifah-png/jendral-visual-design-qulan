/**
 * Page Model Tests
 */

describe('PageModel', () => {
  test('create returns page with default preset', () => {
    const page = PageModel.create();
    expect(page.width).toBe(1820);
    expect(page.height).toBe(2570);
    expect(page.presetKey).toBe('b5');
  });

  test('create with a4 preset', () => {
    const page = PageModel.create('a4');
    expect(page.width).toBe(2100);
    expect(page.height).toBe(2970);
    expect(page.presetKey).toBe('a4');
  });

  test('create with webtoon preset', () => {
    const page = PageModel.create('webtoon');
    expect(page.width).toBe(800);
    expect(page.height).toBe(1200);
  });

  test('create with overrides', () => {
    const page = PageModel.create('b5', { width: 500, backgroundColor: '#f0f0f0' });
    expect(page.width).toBe(500);
    expect(page.backgroundColor).toBe('#f0f0f0');
  });

  test('getCanvasSize subtracts bleed', () => {
    const page = PageModel.create('b5');
    const size = PageModel.getCanvasSize(page);
    expect(size.width).toBe(1820 - 40);
    expect(size.height).toBe(2570 - 40);
  });

  test('validate accepts valid page', () => {
    const page = PageModel.create();
    const result = PageModel.validate(page);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test('validate rejects invalid page', () => {
    const result = PageModel.validate({ width: 10, height: 10, bleed: -1 });
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  test('getAvailablePresets returns array', () => {
    const presets = PageModel.getAvailablePresets();
    expect(presets.length).toBeGreaterThanOrEqual(5);
    expect(presets[0]).toHaveProperty('key');
    expect(presets[0]).toHaveProperty('name');
  });

  test('create falls back to default for unknown preset', () => {
    const page = PageModel.create('nonexistent');
    expect(page.presetKey).toBe('b5');
  });
});
