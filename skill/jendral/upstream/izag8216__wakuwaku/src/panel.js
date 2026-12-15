/**
 * WakuWaku - Panel Model
 * Panel creation, configuration, and state management
 */

const PanelModel = (() => {
  const DEFAULT_BORDER = {
    width: 3,
    color: '#000000',
    cornerRadius: 0,
  };

  const DEFAULT_GUTTER = 8;

  function createDefaults() {
    return {
      border: { ...DEFAULT_BORDER },
      gutter: DEFAULT_GUTTER,
    };
  }

  function createFabricRect(x, y, width, height, options) {
    const opts = options || {};
    const border = opts.border || { ...DEFAULT_BORDER };

    return new fabric.Rect({
      left: x,
      top: y,
      width: Math.max(10, width),
      height: Math.max(10, height),
      fill: 'transparent',
      stroke: border.color,
      strokeWidth: border.width,
      rx: border.cornerRadius,
      ry: border.cornerRadius,
      selectable: true,
      hasControls: true,
      hasBorders: true,
      cornerColor: '#4a90d9',
      cornerSize: 8,
      transparentCorners: false,
      cornerStyle: 'circle',
      panelType: 'panel',
      clipPath: null,
      imageData: null,
    });
  }

  function updateBorder(panel, settings) {
    if (!panel) return;
    if (settings.color !== undefined) panel.set('stroke', settings.color);
    if (settings.width !== undefined) panel.set('strokeWidth', Math.max(0.5, settings.width));
    if (settings.cornerRadius !== undefined) {
      panel.set({ rx: settings.cornerRadius, ry: settings.cornerRadius });
    }
  }

  function setGutter(panels, gutter) {
    // Gutter affects new panel placement, not existing panels
    return Math.max(0, gutter);
  }

  function getPanelBounds(panel) {
    return {
      x: panel.left,
      y: panel.top,
      width: panel.getScaledWidth(),
      height: panel.getScaledHeight(),
    };
  }

  function panelsOverlap(a, b) {
    const ab = getPanelBounds(a);
    const bb = getPanelBounds(b);
    return !(ab.x + ab.width < bb.x || bb.x + bb.width < ab.x ||
             ab.y + ab.height < bb.y || bb.y + bb.height < ab.y);
  }

  function snapToGrid(value, gridSize) {
    if (!gridSize || gridSize <= 0) return value;
    return Math.round(value / gridSize) * gridSize;
  }

  return {
    DEFAULT_BORDER,
    DEFAULT_GUTTER,
    createDefaults,
    createFabricRect,
    updateBorder,
    setGutter,
    getPanelBounds,
    panelsOverlap,
    snapToGrid,
  };
})();
