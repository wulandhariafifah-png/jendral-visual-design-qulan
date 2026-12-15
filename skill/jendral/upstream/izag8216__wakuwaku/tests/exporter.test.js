/**
 * Exporter Tests
 */

describe('ExportManager', () => {
  let mockCanvas;
  let mockLink;

  beforeAll(() => {
    global.URL.createObjectURL = jest.fn(() => 'blob:mock');
    global.URL.revokeObjectURL = jest.fn();
  });

  afterAll(() => {
    delete global.URL.createObjectURL;
    delete global.URL.revokeObjectURL;
  });

  beforeEach(() => {
    mockCanvas = {
      discardActiveObject: jest.fn(),
      renderAll: jest.fn(),
      toDataURL: jest.fn(() => 'data:image/png;base64,test'),
      toSVG: jest.fn(() => '<svg xmlns="http://www.w3.org/2000/svg"></svg>'),
      getWidth: jest.fn(() => 800),
      getHeight: jest.fn(() => 1200),
    };

    mockLink = { click: jest.fn(), href: '', download: '' };
    jest.spyOn(document, 'createElement').mockReturnValue(mockLink);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('exportPNG creates download link', async () => {
    await ExportManager.exportPNG(mockCanvas);
    expect(mockCanvas.toDataURL).toHaveBeenCalled();
    expect(mockLink.click).toHaveBeenCalled();
  });

  test('exportPNG uses custom filename', async () => {
    await ExportManager.exportPNG(mockCanvas, { filename: 'test.png' });
    expect(mockLink.download).toBe('test.png');
  });

  test('exportSVG creates blob download', () => {
    const result = ExportManager.exportSVG(mockCanvas);
    expect(result).toContain('svg');
    expect(mockLink.click).toHaveBeenCalled();
  });

  test('exportPDF throws when jsPDF not loaded', () => {
    window.jspdf = undefined;
    expect(() => ExportManager.exportPDF(mockCanvas)).toThrow('jsPDF not loaded');
  });
});
