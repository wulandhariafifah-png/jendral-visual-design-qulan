/**
 * Templates Tests
 */

describe('LayoutTemplates', () => {
  const CW = 1780;
  const CH = 2530;

  test('getTemplateList returns 16 templates', () => {
    const list = LayoutTemplates.getTemplateList();
    expect(list.length).toBe(16);
    list.forEach(t => {
      expect(t).toHaveProperty('key');
      expect(t).toHaveProperty('name');
      expect(t).toHaveProperty('description');
    });
  });

  test.each([
    '4koma', '4koma-vertical', '2x3-grid', '3x2-grid',
    'shonen-6', 'shonen-5', 'webtoon-strip', 'manga-classic',
    'splash-right', 'splash-left', 'diagonal-split', 'l-shape',
    'tiered-3', 'asymmetric-4', 'wide-top', 'wide-bottom',
  ])('"%s" generates valid panels', (key) => {
    const panels = LayoutTemplates.generatePanels(key, CW, CH, 8);
    expect(panels.length).toBeGreaterThan(0);
    panels.forEach(p => {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.width).toBeGreaterThan(0);
      expect(p.height).toBeGreaterThan(0);
    });
  });

  test('4koma generates exactly 4 panels', () => {
    const panels = LayoutTemplates.generatePanels('4koma', CW, CH, 8);
    expect(panels).toHaveLength(4);
  });

  test('2x3-grid generates exactly 6 panels', () => {
    const panels = LayoutTemplates.generatePanels('2x3-grid', CW, CH, 8);
    expect(panels).toHaveLength(6);
  });

  test('shonen-6 generates exactly 6 panels', () => {
    const panels = LayoutTemplates.generatePanels('shonen-6', CW, CH, 8);
    expect(panels).toHaveLength(6);
  });

  test('shonen-5 generates exactly 5 panels', () => {
    const panels = LayoutTemplates.generatePanels('shonen-5', CW, CH, 8);
    expect(panels).toHaveLength(5);
  });

  test('webtoon-strip generates 5 vertical panels', () => {
    const panels = LayoutTemplates.generatePanels('webtoon-strip', CW, CH, 8);
    expect(panels).toHaveLength(5);
    // All panels should be full width
    panels.forEach(p => {
      expect(p.width).toBe(CW - 16); // minus gutters
    });
  });

  test('unknown template returns empty array', () => {
    const panels = LayoutTemplates.generatePanels('nonexistent', CW, CH, 8);
    expect(panels).toHaveLength(0);
  });

  test('panels do not exceed canvas bounds (with margin)', () => {
    LayoutTemplates.getTemplateList().forEach(t => {
      const panels = LayoutTemplates.generatePanels(t.key, CW, CH, 8);
      panels.forEach(p => {
        expect(p.x + p.width).toBeLessThanOrEqual(CW + 1);
        expect(p.y + p.height).toBeLessThanOrEqual(CH + 1);
      });
    });
  });

  test('gutter parameter affects spacing', () => {
    const p8 = LayoutTemplates.generatePanels('4koma', CW, CH, 8);
    const p16 = LayoutTemplates.generatePanels('4koma', CW, CH, 16);
    // Larger gutter means smaller panels
    expect(p16[0].width).toBeLessThan(p8[0].width);
  });
});
