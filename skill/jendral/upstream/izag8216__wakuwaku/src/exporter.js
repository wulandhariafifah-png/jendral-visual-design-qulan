/**
 * WakuWaku - Export Manager
 * PNG, SVG, PDF export
 */

const ExportManager = (() => {
  function exportPNG(canvas, options) {
    const opts = options || {};
    const multiplier = opts.multiplier || 2;
    const format = opts.format || 'png';
    const quality = opts.quality || 1;

    return new Promise((resolve) => {
      // Deselect all for clean export
      canvas.discardActiveObject();
      canvas.renderAll();

      const dataURL = canvas.toDataURL({
        format,
        multiplier,
        quality,
      });

      const link = document.createElement('a');
      link.download = opts.filename || 'wakuwaku-layout.png';
      link.href = dataURL;
      link.click();
      resolve(dataURL);
    });
  }

  function exportSVG(canvas, options) {
    const opts = options || {};

    canvas.discardActiveObject();
    canvas.renderAll();

    const svgData = canvas.toSVG();
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.download = opts.filename || 'wakuwaku-layout.svg';
    link.href = url;
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return svgData;
  }

  function exportPDF(canvas, options) {
    const opts = options || {};

    canvas.discardActiveObject();
    canvas.renderAll();

    const imgData = canvas.toDataURL({
      format: 'png',
      multiplier: 2,
    });

    const jsPDF = window.jspdf ? window.jspdf.jsPDF : null;
    if (!jsPDF) {
      throw new Error('jsPDF not loaded');
    }

    const canvasWidth = canvas.getWidth();
    const canvasHeight = canvas.getHeight();

    // Determine orientation
    const orientation = canvasHeight > canvasWidth ? 'portrait' : 'landscape';
    const doc = new jsPDF({
      orientation,
      unit: 'px',
      format: [canvasWidth, canvasHeight],
    });

    doc.addImage(imgData, 'PNG', 0, 0, canvasWidth, canvasHeight);
    doc.save(opts.filename || 'wakuwaku-layout.pdf');

    return true;
  }

  return {
    exportPNG,
    exportSVG,
    exportPDF,
  };
})();
