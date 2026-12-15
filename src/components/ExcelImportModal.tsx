import React, { useRef, useState } from 'react';
import { Upload, FileSpreadsheet, RotateCcw, Download, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { Apartment } from '../types/apartment';
import { exportApartmentsAsJson, parseReportageExcel } from '../utils/excelParser';

interface ExcelImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  apartments: Apartment[];
  dataSourceLabel: string;
  isCustomData: boolean;
  onImportSuccess: (apartments: Apartment[], fileName: string, sheetName: string) => void;
  onResetDefault: () => void;
}

export const ExcelImportModal: React.FC<ExcelImportModalProps> = ({
  isOpen,
  onClose,
  apartments,
  dataSourceLabel,
  isCustomData,
  onImportSuccess,
  onResetDefault,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleFile = async (file: File) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsProcessing(true);

    try {
      const buffer = await file.arrayBuffer();
      const result = parseReportageExcel(buffer);
      onImportSuccess(result.apartments, file.name, result.sheetName);
      setSuccessMsg(
        `"${result.sheetName}" vərəqindən ${result.apartments.length} mənzil uğurla yükləndi və yadda saxlanıldı.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Fayl oxunarkən xəta baş verdi. Zəhmət olmasa düzgün .xlsx faylı seçin.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleFile(file);
    }
    e.target.value = '';
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="excel-modal-title"
    >
      <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="h-5 w-5 text-cyan-800" />
            <h2 id="excel-modal-title" className="text-lg font-semibold text-slate-900">
              Excel Mənzil Bazası İdxalı (.xlsx)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-cyan-700"
            aria-label="Bağla"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
            <p className="font-medium text-slate-900">Hazırkı aktiv baza:</p>
            <p className="mt-0.5 text-slate-600">
              {dataSourceLabel} · <span className="font-mono tabular-nums">{apartments.length}</span> mənzil
            </p>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
              isDragging
                ? 'border-cyan-700 bg-cyan-50/50'
                : 'border-slate-300 bg-white hover:border-slate-400'
            }`}
          >
            <Upload className="h-8 w-8 text-cyan-800" />
            <p className="mt-3 text-sm font-medium text-slate-900">
              "BAKU REPORTAGE HEIGHTS Availability_13 DEC 2026.xlsx" faylını bura sürükləyin
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Sistem avtomatik olaraq "Reportage_Heights" vərəqini 7-ci sətirdən sona qədər (A–O sütunları) oxuyacaq.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={onFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-cyan-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-cyan-800 disabled:opacity-60 whitespace-nowrap"
            >
              <Upload className="h-4 w-4" />
              {isProcessing ? 'Oxunur...' : 'Fayl Seç (.xlsx)'}
            </button>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => exportApartmentsAsJson(apartments)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                JSON İxrac Et
              </button>
              {isCustomData && (
                <button
                  type="button"
                  onClick={() => {
                    onResetDefault();
                    setSuccessMsg('Başlanğıc nümunə bazası bərpa olundu.');
                    setErrorMsg(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Nümunə Bazaya Qayıt
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
            >
              Tamam
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
