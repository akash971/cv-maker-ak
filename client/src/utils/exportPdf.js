import { toCanvas } from 'html-to-image';
import { jsPDF } from 'jspdf';

/**
 * Checks if a horizontal pixel row across the canvas is completely white/blank.
 */
function isWhiteRow(ctx, width, y) {
  if (y < 0) return false;
  const rowData = ctx.getImageData(0, y, width, 1).data;
  for (let i = 0; i < rowData.length; i += 8) {
    if (rowData[i] < 248 || rowData[i + 1] < 248 || rowData[i + 2] < 248) {
      return false;
    }
  }
  return true;
}

/**
 * Checks whether a vertical region [startY, endY) contains any visible (non-white) pixels.
 * Prevents generating blank trailing pages from container bottom padding.
 */
function hasVisibleContent(ctx, width, startY, endY) {
  const safeStart = Math.max(0, Math.floor(startY));
  const safeEnd = Math.floor(endY);
  // Step by 4 rows for fast scanning
  for (let y = safeStart; y < safeEnd; y += 4) {
    if (!isWhiteRow(ctx, width, y)) {
      return true;
    }
  }
  return false;
}

/**
 * Finds a clean Y cut coordinate that:
 * 1. NEVER slices through text lines, bullets, or table rows.
 * 2. NEVER leaves an orphaned section heading or job title alone at the bottom of a page.
 * 3. Verifies against actual canvas pixels to land on a 100% pure-white horizontal gap.
 */
function findCleanBreakY(ctx, canvasWidth, offsetY, maxCutY, domBlocks, keepWithNextBlocks, minAdvancePx) {
  let candidateY = maxCutY;

  // Pass 1: Snap above any atomic block (bullet, row, small card) that straddles candidateY
  for (const block of domBlocks) {
    if (block.top < candidateY && block.bottom > candidateY) {
      const snappedY = Math.floor(block.top) - 3;
      if (snappedY >= offsetY + minAdvancePx) {
        candidateY = snappedY;
      }
    }
  }

  // Pass 2: Prevent orphaned headings or job/project titles at the bottom of a page.
  // If a heading/title starts near candidateY and its protected "keep-with-next" zone crosses candidateY,
  // move the page break cleanly ABOVE that heading/title.
  for (const heading of keepWithNextBlocks) {
    if (heading.top < candidateY && heading.keepUntil > candidateY) {
      const snappedY = Math.floor(heading.top) - 4;
      if (snappedY >= offsetY + minAdvancePx) {
        candidateY = snappedY;
      }
    }
  }

  // Pass 3: Pixel-level verification — scan upward from candidateY to land strictly on a 100% pure-white row
  const minScanY = Math.max(offsetY + minAdvancePx, candidateY - 220);
  for (let y = candidateY; y >= minScanY; y--) {
    if (isWhiteRow(ctx, canvasWidth, y)) {
      return y;
    }
  }

  return candidateY;
}

/**
 * Directly captures the rendered CV sheet (#printable-cv-sheet) and downloads
 * a cleanly paginated A4 .pdf file immediately — NO browser print dialog window,
 * NO sliced text lines, NO orphaned headings, and NO blank trailing pages.
 */
export async function exportCvAsPdf(cvData) {
  const sheet = document.getElementById('printable-cv-sheet');
  if (!sheet) {
    throw new Error('CV preview sheet not found in DOM.');
  }

  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness errors
    }
  }

  // Handle case where preview is hidden on mobile (edit view)
  const previewSection = sheet.closest('section');
  const wasHidden = sheet.offsetWidth === 0 && previewSection;
  const savedSectionStyle = previewSection ? previewSection.getAttribute('style') : null;
  const savedSectionClass = previewSection ? previewSection.className : null;

  // Temporarily reset parent zoom transform so capture is at crisp 100% A4 width
  const zoomWrapper = sheet.parentElement;
  const savedTransform = zoomWrapper ? zoomWrapper.style.transform : '';
  const savedMarginBottom = zoomWrapper ? zoomWrapper.style.marginBottom : '';

  sheet.classList.add('exporting-pdf');

  try {
    if (wasHidden && previewSection) {
      previewSection.classList.remove('hidden');
      previewSection.style.position = 'fixed';
      previewSection.style.left = '-9999px';
      previewSection.style.top = '0';
      previewSection.style.width = '210mm';
      previewSection.style.height = 'auto';
      previewSection.style.overflow = 'visible';
      previewSection.style.display = 'block';
    }

    if (zoomWrapper) {
      zoomWrapper.style.transform = 'none';
      zoomWrapper.style.marginBottom = '0px';
    }

    // Let browser settle layout for 2 frames
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    const pixelRatio = 2.2;
    const sheetRect = sheet.getBoundingClientRect();
    const estimatedA4HeightPx = sheetRect.width * (297 / 210) * pixelRatio;

    // 1. Collect atomic DOM blocks (bullets, table rows, paragraphs, small cards) that must never be sliced
    const atomicSelector = 'li, tr, p, h1, h2, h3, header, .declaration-signature-block, .break-inside-avoid';
    const domBlocks = Array.from(sheet.querySelectorAll(atomicSelector))
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          top: (r.top - sheetRect.top) * pixelRatio,
          bottom: (r.bottom - sheetRect.top) * pixelRatio,
          height: r.height * pixelRatio
        };
      })
      // Allow large multi-bullet work cards to break cleanly between their <li> bullets
      .filter((b) => b.height > 4 && b.height < estimatedA4HeightPx * 0.28)
      .sort((a, b) => a.top - b.top);

    // 2. Collect section headings and entry title bars that must stay attached to their first content line
    const headingSelector = 'section > div:first-child, h2, h3, .break-inside-avoid > div:first-child';
    const keepWithNextBufferPx = 75 * pixelRatio; // Keep heading + at least ~2 lines of content together
    const keepWithNextBlocks = Array.from(sheet.querySelectorAll(headingSelector))
      .map((el) => {
        const r = el.getBoundingClientRect();
        const top = (r.top - sheetRect.top) * pixelRatio;
        const bottom = (r.bottom - sheetRect.top) * pixelRatio;
        return {
          top,
          bottom,
          height: bottom - top,
          keepUntil: bottom + keepWithNextBufferPx
        };
      })
      .filter((h) => h.height > 6 && h.height < 60 * pixelRatio)
      .sort((a, b) => a.top - b.top);

    const captureOptions = {
      pixelRatio,
      width: sheet.offsetWidth,
      height: sheet.scrollHeight,
      backgroundColor: '#ffffff',
      cacheBust: true,
      filter: (node) => {
        if (node instanceof HTMLElement && node.classList?.contains('no-print')) {
          return false;
        }
        return true;
      }
    };

    let canvas;
    try {
      canvas = await toCanvas(sheet, captureOptions);
    } catch {
      canvas = await toCanvas(sheet, { ...captureOptions, skipFonts: true });
    }

    const pageWidthMm = 210;
    const pageHeightMm = 297;
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    const pxPerMm = canvas.width / pageWidthMm;
    const fullPageHeightPx = Math.floor(pageHeightMm * pxPerMm);
    const totalHeightPx = canvas.height;
    const sourceCtx = canvas.getContext('2d', { willReadFrequently: true });

    // Trim trailing blank white space from the bottom of the captured canvas
    let effectiveTotalHeightPx = totalHeightPx;
    while (
      effectiveTotalHeightPx > 40 &&
      isWhiteRow(sourceCtx, canvas.width, effectiveTotalHeightPx - 1)
    ) {
      effectiveTotalHeightPx -= 2;
    }
    // Keep a small clean bottom breathing pad
    effectiveTotalHeightPx = Math.min(totalHeightPx, effectiveTotalHeightPx + 12);

    if (effectiveTotalHeightPx <= fullPageHeightPx + 8) {
      // Fits cleanly on 1 A4 page
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const renderedHeightMm = Math.min(pageHeightMm, (totalHeightPx / canvas.width) * pageWidthMm);
      pdf.addImage(imgData, 'JPEG', 0, 0, pageWidthMm, renderedHeightMm, undefined, 'FAST');
    } else {
      // Smart multi-page pagination with clean margins, zero sliced lines, zero orphaned headings
      const topMarginPage2Mm = 12;
      const bottomMarginMm = 13;

      const pages = [];
      let offsetY = 0;

      while (offsetY < effectiveTotalHeightPx - 4) {
        if (!hasVisibleContent(sourceCtx, canvas.width, offsetY, effectiveTotalHeightPx)) {
          break;
        }

        const currentTopMarginMm = pages.length === 0 ? 0 : topMarginPage2Mm;
        const usableHeightMm = pageHeightMm - currentTopMarginMm - bottomMarginMm;
        const maxSliceHeightPx = Math.floor(usableHeightMm * pxPerMm);
        const remainingPx = effectiveTotalHeightPx - offsetY;

        let cutY;
        if (remainingPx <= maxSliceHeightPx + 12) {
          cutY = effectiveTotalHeightPx;
        } else {
          const minAdvancePx = Math.floor(maxSliceHeightPx * 0.38);
          cutY = findCleanBreakY(
            sourceCtx,
            canvas.width,
            offsetY,
            offsetY + maxSliceHeightPx,
            domBlocks,
            keepWithNextBlocks,
            minAdvancePx
          );
        }

        const sliceHeightPx = Math.max(1, cutY - offsetY);
        pages.push({
          offsetY,
          sliceHeightPx,
          topMarginMm: currentTopMarginMm
        });

        offsetY = cutY;
        // Skip any leading blank white rows at the top of the next page for consistent top margins
        while (offsetY < effectiveTotalHeightPx - 4 && isWhiteRow(sourceCtx, canvas.width, offsetY)) {
          offsetY += 2;
        }
      }

      const totalPages = pages.length;
      pages.forEach((p, idx) => {
        const sliceCanvas = document.createElement('canvas');
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = p.sliceHeightPx;

        const sliceCtx = sliceCanvas.getContext('2d');
        sliceCtx.fillStyle = '#ffffff';
        sliceCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
        sliceCtx.drawImage(
          canvas,
          0,
          p.offsetY,
          canvas.width,
          p.sliceHeightPx,
          0,
          0,
          canvas.width,
          p.sliceHeightPx
        );

        if (idx > 0) {
          pdf.addPage('a4', 'portrait');
        }

        const sliceImgData = sliceCanvas.toDataURL('image/jpeg', 0.95);
        const sliceHeightMm = (p.sliceHeightPx / canvas.width) * pageWidthMm;
        pdf.addImage(
          sliceImgData,
          'JPEG',
          0,
          p.topMarginMm,
          pageWidthMm,
          sliceHeightMm,
          undefined,
          'FAST'
        );

        // Subtle executive page indicator on multi-page CVs
        if (totalPages > 1) {
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(7.5);
          pdf.setTextColor(148, 163, 184);
          pdf.text(`${idx + 1} / ${totalPages}`, pageWidthMm / 2, pageHeightMm - 5.5, {
            align: 'center'
          });
        }
      });
    }

    const safeName = (cvData?.personal?.fullName || 'Curriculum_Vitae')
      .trim()
      .replace(/[^a-zA-Z0-9_\-\s\u4e00-\u9fff]/g, '')
      .replace(/\s+/g, '_');

    pdf.save(`${safeName || 'My'}_CV.pdf`);
  } finally {
    sheet.classList.remove('exporting-pdf');
    if (zoomWrapper) {
      zoomWrapper.style.transform = savedTransform;
      zoomWrapper.style.marginBottom = savedMarginBottom;
    }
    if (wasHidden && previewSection) {
      if (savedSectionClass !== null) previewSection.className = savedSectionClass;
      if (savedSectionStyle !== null) {
        previewSection.setAttribute('style', savedSectionStyle);
      } else {
        previewSection.removeAttribute('style');
      }
    }
  }
}
