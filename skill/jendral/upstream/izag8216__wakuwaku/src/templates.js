/**
 * WakuWaku - Layout Templates
 * 15+ manga panel layout presets
 */

const LayoutTemplates = (() => {
  function generatePanels(layout, canvasWidth, canvasHeight, gutter) {
    const g = gutter || 8;
    const templates = {
      '4koma': () => fourPanelGrid(canvasWidth, canvasHeight, 2, 2, g),
      '4koma-vertical': () => fourPanelGrid(canvasWidth, canvasHeight, 1, 4, g),
      '2x3-grid': () => fourPanelGrid(canvasWidth, canvasHeight, 2, 3, g),
      '3x2-grid': () => fourPanelGrid(canvasWidth, canvasHeight, 3, 2, g),
      'shonen-6': () => shonenSix(canvasWidth, canvasHeight, g),
      'shonen-5': () => shonenFive(canvasWidth, canvasHeight, g),
      'webtoon-strip': () => webtoonStrip(canvasWidth, canvasHeight, g),
      'manga-classic': () => mangaClassic(canvasWidth, canvasHeight, g),
      'splash-right': () => splashRight(canvasWidth, canvasHeight, g),
      'splash-left': () => splashLeft(canvasWidth, canvasHeight, g),
      'diagonal-split': () => diagonalSplit(canvasWidth, canvasHeight, g),
      'l-shape': () => lShape(canvasWidth, canvasHeight, g),
      'tiered-3': () => tieredThree(canvasWidth, canvasHeight, g),
      'asymmetric-4': () => asymmetricFour(canvasWidth, canvasHeight, g),
      'wide-top': () => wideTop(canvasWidth, canvasHeight, g),
      'wide-bottom': () => wideBottom(canvasWidth, canvasHeight, g),
    };

    const gen = templates[layout];
    if (!gen) return [];
    return gen();
  }

  function fourPanelGrid(cw, ch, cols, rows, g) {
    const pw = (cw - g * (cols + 1)) / cols;
    const ph = (ch - g * (rows + 1)) / rows;
    const panels = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        panels.push({
          x: g + c * (pw + g),
          y: g + r * (ph + g),
          width: pw,
          height: ph,
        });
      }
    }
    return panels;
  }

  function shonenSix(cw, ch, g) {
    // Top row: 1 wide panel
    // Middle row: 2 panels (1/3 + 2/3)
    // Bottom row: 3 equal panels
    const totalUsable = ch - g * 4; // 3 rows + top/bottom gutters
    const topH = totalUsable * 0.2;
    const midH = totalUsable * 0.35;
    const botH = totalUsable * 0.45;
    const panels = [
      // Top: full width
      { x: g, y: g, width: cw - g * 2, height: topH },
      // Middle left: 1/3
      { x: g, y: g + topH + g, width: (cw - g * 3) * 0.35, height: midH },
      // Middle right: 2/3
      { x: g + (cw - g * 3) * 0.35 + g, y: g + topH + g, width: (cw - g * 3) * 0.65, height: midH },
    ];
    const bw = (cw - g * 4) / 3;
    for (let i = 0; i < 3; i++) {
      panels.push({
        x: g + i * (bw + g),
        y: g + topH + g + midH + g,
        width: bw,
        height: botH,
      });
    }
    return panels;
  }

  function shonenFive(cw, ch, g) {
    const totalUsable = ch - g * 4;
    const topH = totalUsable * 0.25;
    const midH = totalUsable * 0.35;
    const botH = totalUsable * 0.4;
    return [
      { x: g, y: g, width: cw - g * 2, height: topH },
      { x: g, y: g + topH + g, width: (cw - g * 3) * 0.45, height: midH },
      { x: g + (cw - g * 3) * 0.45 + g, y: g + topH + g, width: (cw - g * 3) * 0.55, height: midH },
      { x: g, y: g + topH + g + midH + g, width: (cw - g * 3) * 0.55, height: botH },
      { x: g + (cw - g * 3) * 0.55 + g, y: g + topH + g + midH + g, width: (cw - g * 3) * 0.45, height: botH },
    ];
  }

  function webtoonStrip(cw, ch, g) {
    const count = 5;
    const ph = (ch - g * (count + 1)) / count;
    const panels = [];
    for (let i = 0; i < count; i++) {
      panels.push({
        x: g,
        y: g + i * (ph + g),
        width: cw - g * 2,
        height: ph,
      });
    }
    return panels;
  }

  function mangaClassic(cw, ch, g) {
    // Classic: top half split into 2, bottom half split into 3
    const topH = (ch - g * 3) * 0.5;
    const botH = (ch - g * 3) * 0.5;
    const hw = (cw - g * 3) / 2;
    const tw = (cw - g * 4) / 3;
    return [
      { x: g, y: g, width: hw, height: topH },
      { x: g + hw + g, y: g, width: hw, height: topH },
      { x: g, y: g + topH + g, width: tw, height: botH },
      { x: g + tw + g, y: g + topH + g, width: tw, height: botH },
      { x: g + tw * 2 + g * 2, y: g + topH + g, width: tw, height: botH },
    ];
  }

  function splashRight(cw, ch, g) {
    const leftW = cw * 0.35;
    return [
      { x: g, y: g, width: leftW - g, height: (ch - g * 3) * 0.5 },
      { x: g, y: g + (ch - g * 3) * 0.5 + g, width: leftW - g, height: (ch - g * 3) * 0.5 },
      { x: leftW + g, y: g, width: cw - leftW - g * 2, height: ch - g * 2 },
    ];
  }

  function splashLeft(cw, ch, g) {
    const rightW = cw * 0.35;
    return [
      { x: g, y: g, width: cw - rightW - g * 2, height: ch - g * 2 },
      { x: cw - rightW, y: g, width: rightW - g, height: (ch - g * 3) * 0.5 },
      { x: cw - rightW, y: g + (ch - g * 3) * 0.5 + g, width: rightW - g, height: (ch - g * 3) * 0.5 },
    ];
  }

  function diagonalSplit(cw, ch, g) {
    const halfW = (cw - g * 3) / 2;
    return [
      { x: g, y: g, width: cw - g * 2, height: (ch - g * 3) * 0.4 },
      { x: g, y: g + (ch - g * 3) * 0.4 + g, width: halfW, height: (ch - g * 3) * 0.6 },
      { x: g + halfW + g, y: g + (ch - g * 3) * 0.4 + g, width: halfW, height: (ch - g * 3) * 0.6 },
    ];
  }

  function lShape(cw, ch, g) {
    const sideW = cw * 0.35;
    const topH = ch * 0.35;
    const mainW = cw - sideW - g * 2;
    const mainH = ch - g * 2;
    return [
      { x: g, y: g, width: mainW, height: topH - g },
      { x: cw - sideW, y: g, width: sideW - g * 2, height: mainH },
      { x: g, y: topH, width: mainW, height: mainH - topH },
    ];
  }

  function tieredThree(cw, ch, g) {
    const h1 = ch * 0.2;
    const h2 = ch * 0.3;
    const h3 = ch * 0.5 - g * 2;
    return [
      { x: g, y: g, width: cw - g * 2, height: h1 },
      { x: g, y: h1 + g, width: cw - g * 2, height: h2 },
      { x: g, y: h1 + h2 + g * 2, width: cw - g * 2, height: h3 },
    ];
  }

  function asymmetricFour(cw, ch, g) {
    const leftW = cw * 0.4;
    const rightW = cw - leftW - g * 3;
    const topH = ch * 0.55;
    const botH = ch - topH - g * 3;
    return [
      { x: g, y: g, width: leftW, height: topH },
      { x: leftW + g * 2, y: g, width: rightW, height: topH * 0.5 },
      { x: leftW + g * 2, y: topH * 0.5 + g, width: rightW, height: topH * 0.5 },
      { x: g, y: topH + g * 2, width: cw - g * 2, height: botH },
    ];
  }

  function wideTop(cw, ch, g) {
    const topH = ch * 0.4;
    const botH = ch - topH - g * 3;
    const bw = (cw - g * 3) / 2;
    return [
      { x: g, y: g, width: cw - g * 2, height: topH },
      { x: g, y: topH + g * 2, width: bw, height: botH },
      { x: bw + g * 2, y: topH + g * 2, width: bw, height: botH },
    ];
  }

  function wideBottom(cw, ch, g) {
    const topH = ch * 0.35;
    const botH = ch - topH - g * 3;
    const tw = (cw - g * 3) / 2;
    return [
      { x: g, y: g, width: tw, height: topH },
      { x: tw + g * 2, y: g, width: tw, height: topH },
      { x: g, y: topH + g * 2, width: cw - g * 2, height: botH },
    ];
  }

  function getTemplateList() {
    return [
      { key: '4koma', name: '4-Koma (2x2)', description: 'Classic 4-panel grid' },
      { key: '4koma-vertical', name: '4-Koma Vertical', description: 'Vertical strip' },
      { key: '2x3-grid', name: '2x3 Grid', description: '6-panel grid' },
      { key: '3x2-grid', name: '3x2 Grid', description: '6-panel grid (wide)' },
      { key: 'shonen-6', name: 'Shonen 6-Panel', description: '1 wide + 2/3 split + 3 bottom' },
      { key: 'shonen-5', name: 'Shonen 5-Panel', description: '1 wide + 2+2 asymmetric' },
      { key: 'webtoon-strip', name: 'Webtoon Strip', description: '5 vertical panels' },
      { key: 'manga-classic', name: 'Manga Classic', description: '2 top + 3 bottom' },
      { key: 'splash-right', name: 'Splash Right', description: 'Big panel right + 2 small left' },
      { key: 'splash-left', name: 'Splash Left', description: 'Big panel left + 2 small right' },
      { key: 'diagonal-split', name: 'Diagonal Split', description: '1 wide + 2 bottom' },
      { key: 'l-shape', name: 'L-Shape', description: 'L-shaped layout' },
      { key: 'tiered-3', name: 'Tiered 3', description: '3 horizontal tiers' },
      { key: 'asymmetric-4', name: 'Asymmetric 4', description: 'Uneven 4-panel' },
      { key: 'wide-top', name: 'Wide Top', description: 'Wide top + 2 bottom' },
      { key: 'wide-bottom', name: 'Wide Bottom', description: '2 top + wide bottom' },
    ];
  }

  return {
    generatePanels,
    getTemplateList,
  };
})();
