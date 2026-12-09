import React, { useState, useRef, useEffect } from 'react';
import { Download, FileText, FileSpreadsheet, ChevronDown, Loader2, FileJson } from 'lucide-react';
import { exportCvAsWord } from '../../utils/exportDocx';
import { exportCvAsPdf } from '../../utils/exportPdf';

export default function DownloadCvMenu({
  cvData,
  onDownloadJson,
  compact = false
}) {
  const [open, setOpen] = useState(false);
  const [exportingFormat, setExportingFormat] = useState(null); // 'pdf' | 'word' | null
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const handlePdfClick = async () => {
    setOpen(false);
    setExportingFormat('pdf');
    try {
      await exportCvAsPdf(cvData);
    } catch (err) {
      console.error('Direct PDF export failed:', err);
      alert('Could not generate PDF file. Please try again.');
    } finally {
      setExportingFormat(null);
    }
  };

  const handleWordClick = async () => {
    setOpen(false);
    setExportingFormat('word');
    try {
      await exportCvAsWord(cvData);
    } catch (err) {
      console.error('Word export failed:', err);
      alert('Could not generate Word (.docx) file. Please try again.');
    } finally {
      setExportingFormat(null);
    }
  };

  const handleJsonClick = () => {
    setOpen(false);
    if (onDownloadJson) onDownloadJson();
  };

  const isExporting = exportingFormat !== null;

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        disabled={isExporting}
        className={`flex items-center gap-1.5 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold shadow-sm transition cursor-pointer active:scale-95 disabled:opacity-70 ${
          compact ? 'px-2.5 sm:px-3 py-1.5 rounded-lg text-xs' : 'px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs'
        }`}
        title="Download your completed CV as PDF or Word (.docx)"
      >
        {isExporting ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        )}
        <span className="hidden sm:inline">
          {exportingFormat === 'pdf'
            ? 'Saving PDF...'
            : exportingFormat === 'word'
            ? 'Saving Word...'
            : 'Download CV'}
        </span>
        <span className="sm:hidden">{isExporting ? '...' : 'Download'}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white text-slate-800 border border-slate-200 rounded-xl shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="px-3 py-1.5 border-b border-slate-100">
            <div className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider">
              Download Completed CV
            </div>
            <div className="text-[10px] text-slate-400">Direct instant download — no print popup</div>
          </div>

          {/* 1. Download as PDF */}
          <button
            type="button"
            onClick={handlePdfClick}
            disabled={isExporting}
            className="w-full text-left px-3 py-2.5 hover:bg-blue-50/70 transition flex items-start gap-2.5 cursor-pointer disabled:opacity-60"
          >
            <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <span>Download as PDF</span>
                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-rose-100 text-rose-700">
                  .PDF
                </span>
              </div>
              <div className="text-[10.5px] text-slate-500 leading-snug mt-0.5">
                Instant full-CV A4 PDF file download
              </div>
            </div>
          </button>

          {/* 2. Download as Microsoft Word (.docx) */}
          <button
            type="button"
            onClick={handleWordClick}
            disabled={isExporting}
            className="w-full text-left px-3 py-2.5 hover:bg-blue-50/70 transition flex items-start gap-2.5 cursor-pointer disabled:opacity-60"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <span>Download as Word</span>
                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-blue-100 text-blue-700">
                  .DOCX
                </span>
              </div>
              <div className="text-[10.5px] text-slate-500 leading-snug mt-0.5">
                Editable Microsoft Word file (instant download)
              </div>
            </div>
          </button>

          {/* 3. Optional JSON backup */}
          {onDownloadJson && (
            <button
              type="button"
              onClick={handleJsonClick}
              className="w-full text-left px-3 py-2 hover:bg-slate-50 border-t border-slate-100 transition flex items-center gap-2.5 cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center shrink-0">
                <FileJson className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-700">Export Data Backup (.JSON)</div>
                <div className="text-[10px] text-slate-400">Re-import later to continue editing</div>
              </div>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
