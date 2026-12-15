/**
 * WakuWaku - Canvas Manager
 * Fabric.js canvas setup, event handling, drawing mode
 */

const CanvasManager = (() => {
  let canvas = null;
  let page = null;
  let isDrawing = false;
  let drawStart = null;
  let tempRect = null;
  let panelDefaults = null;
  let onPanelCreated = null;
  let gridSize = 0;

  function init(canvasEl, pageModel, defaults, callbacks) {
    const size = PageModel.getCanvasSize(pageModel);
    page = pageModel;
    panelDefaults = defaults || PanelModel.createDefaults();
    onPanelCreated = callbacks ? callbacks.onPanelCreated : null;

    canvas = new fabric.Canvas(canvasEl, {
      width: size.width,
      height: size.height,
      backgroundColor: pageModel.backgroundColor || '#ffffff',
      selection: true,
      preserveObjectStacking: true,
    });

    // Drawing mode: click-drag creates panels
    canvas.on('mouse:down', onMouseDown);
    canvas.on('mouse:move', onMouseMove);
    canvas.on('mouse:up', onMouseUp);

    // Keyboard: delete selected
    document.addEventListener('keydown', onKeyDown);

    return canvas;
  }

  function onMouseDown(opt) {
    // Only start drawing if clicking on empty canvas area
    if (opt.target) return;
    isDrawing = true;
    const pointer = canvas.getPointer(opt.e);
    drawStart = { x: pointer.x, y: pointer.y };

    tempRect = new fabric.Rect({
      left: pointer.x,
      top: pointer.y,
      width: 0,
      height: 0,
      fill: 'rgba(74, 144, 217, 0.1)',
      stroke: '#4a90d9',
      strokeDashArray: [5, 5],
      strokeWidth: 1,
      selectable: false,
      evented: false,
    });
    canvas.add(tempRect);
  }

  function onMouseMove(opt) {
    if (!isDrawing || !tempRect) return;
    const pointer = canvas.getPointer(opt.e);

    let left = Math.min(drawStart.x, pointer.x);
    let top = Math.min(drawStart.y, pointer.y);
    let width = Math.abs(pointer.x - drawStart.x);
    let height = Math.abs(pointer.y - drawStart.y);

    if (gridSize > 0) {
      left = PanelModel.snapToGrid(left, gridSize);
      top = PanelModel.snapToGrid(top, gridSize);
      width = PanelModel.snapToGrid(width, gridSize);
      height = PanelModel.snapToGrid(height, gridSize);
    }

    tempRect.set({ left, top, width, height });
    canvas.renderAll();
  }

  function onMouseUp(opt) {
    if (!isDrawing) return;
    isDrawing = false;

    if (tempRect) {
      canvas.remove(tempRect);
      tempRect = null;
    }

    if (!drawStart) return;
    const pointer = canvas.getPointer(opt.e);

    let left = Math.min(drawStart.x, pointer.x);
    let top = Math.min(drawStart.y, pointer.y);
    let width = Math.abs(pointer.x - drawStart.x);
    let height = Math.abs(pointer.y - drawStart.y);

    if (gridSize > 0) {
      left = PanelModel.snapToGrid(left, gridSize);
      top = PanelModel.snapToGrid(top, gridSize);
      width = PanelModel.snapToGrid(width, gridSize);
      height = PanelModel.snapToGrid(height, gridSize);
    }

    // Minimum size threshold
    if (width < 20 || height < 20) {
      drawStart = null;
      return;
    }

    const panel = PanelModel.createFabricRect(left, top, width, height, {
      border: panelDefaults.border,
    });
    canvas.add(panel);
    canvas.setActiveObject(panel);
    canvas.renderAll();

    if (onPanelCreated) onPanelCreated(panel);
    drawStart = null;
  }

  function onKeyDown(e) {
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (!active || active.panelType !== 'panel') return;

    if (e.key === 'Delete' || e.key === 'Backspace') {
      // Don't delete if user is typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      canvas.remove(active);
      canvas.renderAll();
      e.preventDefault();
    }
  }

  function getCanvas() {
    return canvas;
  }

  function setGridSize(size) {
    gridSize = size;
  }

  function getGridSize() {
    return gridSize;
  }

  function resize(newPage) {
    if (!canvas) return;
    page = newPage;
    const size = PageModel.getCanvasSize(newPage);
    canvas.setWidth(size.width);
    canvas.setHeight(size.height);
    canvas.renderAll();
  }

  function getPanels() {
    if (!canvas) return [];
    return canvas.getObjects().filter(obj => obj.panelType === 'panel');
  }

  function clearAll() {
    if (!canvas) return;
    canvas.getObjects()
      .filter(obj => obj.panelType === 'panel')
      .forEach(obj => canvas.remove(obj));
    canvas.renderAll();
  }

  function destroy() {
    if (canvas) {
      document.removeEventListener('keydown', onKeyDown);
      canvas.dispose();
      canvas = null;
    }
  }

  return {
    init,
    getCanvas,
    setGridSize,
    getGridSize,
    resize,
    getPanels,
    clearAll,
    destroy,
  };
})();
