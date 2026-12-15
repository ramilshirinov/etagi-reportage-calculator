import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  FileSpreadsheet,
  Printer,
  Building,
  Calculator,
} from 'lucide-react';
import { INITIAL_APARTMENTS } from './data/apartments';
import {
  Apartment,
  CalculationMode,
  FilterState,
  PaymentPackageId,
} from './types/apartment';
import {
  PAYMENT_PACKAGES,
  buildWhatsAppOfferText,
  calculatePaymentBreakdown,
} from './utils/calculations';
import { ExcelImportModal } from './components/ExcelImportModal';
import { UnitSelectorPanel } from './components/UnitSelectorPanel';
import { UnitDetailsPanel } from './components/UnitDetailsPanel';
import { PackageComparisonSection } from './components/PackageComparisonSection';
import { ActivePaymentBreakdown } from './components/ActivePaymentBreakdown';
import { PrintOfferSheet } from './components/PrintOfferSheet';

const STORAGE_DATA_KEY = 'etagi_reportage_apartments_v1';
const STORAGE_META_KEY = 'etagi_reportage_source_v1';

const EMPTY_FILTERS: FilterState = {
  search: '',
  building: '',
  block: '',
  floor: '',
  unitType: '',
  layout: '',
  view: '',
  minArea: '',
  maxArea: '',
};

interface StoredSourceMeta {
  fileName: string;
  sheetName: string;
  isCustom: boolean;
}

export default function App() {
  const [apartments, setApartments] = useState<Apartment[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_DATA_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed as Apartment[];
        }
      }
    } catch {
      // Fallback to built-in data
    }
    return INITIAL_APARTMENTS;
  });

  const [sourceMeta, setSourceMeta] = useState<StoredSourceMeta>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_META_KEY);
      if (saved) {
        return JSON.parse(saved) as StoredSourceMeta;
      }
    } catch {
      // Ignore storage read error
    }
    return {
      fileName: 'Başlanğıc nümunə siyahısı',
      sheetName: 'Reportage_Heights',
      isCustom: false,
    };
  });

  const [mode, setMode] = useState<CalculationMode>('database');
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [selectedUnit, setSelectedUnit] = useState<Apartment | null>(
    () => apartments[0] ?? null
  );

  // What-if simulation overrides in Rejim A
  const [simArea, setSimArea] = useState<number | null>(null);
  const [simSqmPrice, setSimSqmPrice] = useState<number | null>(null);

  // Manual inputs in Rejim B
  const [manualArea, setManualArea] = useState<number>(45);
  const [manualSqmPrice, setManualSqmPrice] = useState<number>(2800);

  // Selected payment package
  const [activePackageId, setActivePackageId] =
    useState<PaymentPackageId>('pkg-10');

  // UI states
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [copiedOffer, setCopiedOffer] = useState(false);

  // Keep selectedUnit synced if apartments array changes
  useEffect(() => {
    if (apartments.length > 0) {
      const stillExists =
        selectedUnit &&
        apartments.some(
          (a) =>
            a.unitNumber === selectedUnit.unitNumber &&
            String(a.serial) === String(selectedUnit.serial)
        );
      if (!stillExists) {
        setSelectedUnit(apartments[0]);
        setSimArea(null);
        setSimSqmPrice(null);
      }
    } else {
      setSelectedUnit(null);
    }
  }, [apartments, selectedUnit]);

  // Extract unique filter options dynamically from loaded inventory
  const uniqueOptions = useMemo(() => {
    const sortAlpha = (arr: string[]) =>
      arr.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    const buildings = sortAlpha(
      Array.from(new Set(apartments.map((a) => a.building).filter(Boolean)))
    );
    const blocks = sortAlpha(
      Array.from(new Set(apartments.map((a) => a.block).filter(Boolean)))
    );
    const floors = sortAlpha(
      Array.from(new Set(apartments.map((a) => String(a.floor)).filter(Boolean)))
    );
    const unitTypes = sortAlpha(
      Array.from(new Set(apartments.map((a) => a.unitType).filter(Boolean)))
    );
    const layouts = sortAlpha(
      Array.from(new Set(apartments.map((a) => a.layout).filter(Boolean)))
    );
    const views = sortAlpha(
      Array.from(new Set(apartments.map((a) => a.view).filter(Boolean)))
    );

    return { buildings, blocks, floors, unitTypes, layouts, views };
  }, [apartments]);

  // Filter apartments in Rejim A
  const filteredApartments = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const minA = filters.minArea !== '' ? parseFloat(filters.minArea) : null;
    const maxA = filters.maxArea !== '' ? parseFloat(filters.maxArea) : null;

    return apartments.filter((apt) => {
      if (q && !apt.unitNumber.toLowerCase().includes(q)) return false;
      if (filters.building && apt.building !== filters.building) return false;
      if (filters.block && apt.block !== filters.block) return false;
      if (filters.floor && String(apt.floor) !== filters.floor) return false;
      if (filters.unitType && apt.unitType !== filters.unitType) return false;
      if (filters.layout && apt.layout !== filters.layout) return false;
      if (filters.view && apt.view !== filters.view) return false;
      if (minA !== null && Number.isFinite(minA) && apt.totalArea < minA) {
        return false;
      }
      if (maxA !== null && Number.isFinite(maxA) && apt.totalArea > maxA) {
        return false;
      }
      return true;
    });
  }, [apartments, filters]);

  // Effective area, price per sq.m, and total price
  const isSimulationModified =
    mode === 'database' &&
    selectedUnit !== null &&
    ((simArea !== null && Math.abs(simArea - selectedUnit.totalArea) > 0.001) ||
      (simSqmPrice !== null &&
        Math.abs(simSqmPrice - selectedUnit.sqmPrice) > 0.001));

  const effectiveArea = useMemo(() => {
    if (mode === 'manual') return manualArea;
    if (!selectedUnit) return 0;
    return simArea !== null ? simArea : selectedUnit.totalArea;
  }, [mode, manualArea, selectedUnit, simArea]);

  const effectiveSqmPrice = useMemo(() => {
    if (mode === 'manual') return manualSqmPrice;
    if (!selectedUnit) return 0;
    return simSqmPrice !== null ? simSqmPrice : selectedUnit.sqmPrice;
  }, [mode, manualSqmPrice, selectedUnit, simSqmPrice]);

  const effectiveTotalPrice = useMemo(() => {
    if (mode === 'manual') {
      return manualArea * manualSqmPrice;
    }
    if (!selectedUnit) return 0;
    if (!isSimulationModified) {
      return selectedUnit.listPrice;
    }
    return effectiveArea * effectiveSqmPrice;
  }, [
    mode,
    manualArea,
    manualSqmPrice,
    selectedUnit,
    isSimulationModified,
    effectiveArea,
    effectiveSqmPrice,
  ]);

  // Calculate all 4 payment packages
  const allBreakdowns = useMemo(
    () =>
      PAYMENT_PACKAGES.map((pkg) =>
        calculatePaymentBreakdown(effectiveTotalPrice, pkg)
      ),
    [effectiveTotalPrice]
  );

  const activeBreakdown = useMemo(
    () =>
      allBreakdowns.find((b) => b.package.id === activePackageId) ||
      allBreakdowns[0],
    [allBreakdowns, activePackageId]
  );

  const handleSelectUnit = (unit: Apartment) => {
    setSelectedUnit(unit);
    setSimArea(null);
    setSimSqmPrice(null);
  };

  const handleAreaChange = (val: string) => {
    const num = parseFloat(val);
    const clean = Number.isFinite(num) && num >= 0 ? num : 0;
    if (mode === 'manual') {
      setManualArea(clean);
    } else {
      setSimArea(clean);
    }
  };

  const handleSqmPriceChange = (val: string) => {
    const num = parseFloat(val);
    const clean = Number.isFinite(num) && num >= 0 ? num : 0;
    if (mode === 'manual') {
      setManualSqmPrice(clean);
    } else {
      setSimSqmPrice(clean);
    }
  };

  const handleResetSimulation = () => {
    setSimArea(null);
    setSimSqmPrice(null);
  };

  const handleImportSuccess = (
    imported: Apartment[],
    fileName: string,
    sheetName: string
  ) => {
    const meta: StoredSourceMeta = {
      fileName,
      sheetName,
      isCustom: true,
    };
    setApartments(imported);
    setSourceMeta(meta);
    setFilters(EMPTY_FILTERS);
    setSelectedUnit(imported[0] ?? null);
    setSimArea(null);
    setSimSqmPrice(null);

    try {
      localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(imported));
      localStorage.setItem(STORAGE_META_KEY, JSON.stringify(meta));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleResetDefaultData = () => {
    const meta: StoredSourceMeta = {
      fileName: 'Başlanğıc nümunə siyahısı',
      sheetName: 'Reportage_Heights',
      isCustom: false,
    };
    setApartments(INITIAL_APARTMENTS);
    setSourceMeta(meta);
    setFilters(EMPTY_FILTERS);
    setSelectedUnit(INITIAL_APARTMENTS[0] ?? null);
    setSimArea(null);
    setSimSqmPrice(null);

    try {
      localStorage.removeItem(STORAGE_DATA_KEY);
      localStorage.removeItem(STORAGE_META_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleCopyOffer = async () => {
    const text = buildWhatsAppOfferText({
      mode,
      unit: selectedUnit,
      isSimulationModified,
      effectiveArea,
      effectiveSqmPrice,
      effectiveTotalPrice,
      activeBreakdown,
      allBreakdowns,
    });

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setCopiedOffer(true);
    window.setTimeout(() => setCopiedOffer(false), 2400);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Ekran görünüşü (Çapda gizlənir) */}
      <div className="print:hidden">
        {/* Üst Başlıq və Əsas Əməliyyatlar */}
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl [text-wrap:balance]">
                Etagi.com — Sea Breeze Reportage Mənzil Ödəniş Hesablama Sistemi
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Etagi.com · Sea Breeze · Reportage Tikinti Layihəsi
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsImportModalOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <FileSpreadsheet className="h-4 w-4 text-cyan-900" />
                Excel İdxal (.xlsx)
              </button>

              <button
                type="button"
                onClick={handleCopyOffer}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                {copiedOffer ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-700" />
                    Təklif kopyalandı
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-cyan-900" />
                    Təklifi Kopyala
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-cyan-900 px-4 text-sm font-medium text-white transition-colors hover:bg-cyan-800 whitespace-nowrap shrink-0"
              >
                <Printer className="h-4 w-4" />
                PDF / Çap et
              </button>
            </div>
          </div>
        </header>

        {/* Əsas iş sahəsi */}
        <main className="mx-auto max-w-[1280px] space-y-6 px-4 py-6 sm:px-6">
          {/* Rejim Seçimi və Aktiv Məlumat Bazası Məlumatı */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              className="inline-flex rounded-lg border border-slate-200 bg-white p-1"
              role="tablist"
              aria-label="Hesablama rejimi"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'database'}
                onClick={() => setMode('database')}
                className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  mode === 'database'
                    ? 'bg-cyan-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building className="h-4 w-4" />
                Rejim A: Mövcud Mənzil Bazası
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'manual'}
                onClick={() => setMode('manual')}
                className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  mode === 'manual'
                    ? 'bg-cyan-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Calculator className="h-4 w-4" />
                Rejim B: Sərbəst (Manual) Hesablama
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>
                Baza: <strong className="font-medium text-slate-700">{sourceMeta.fileName}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{apartments.length} mənzil</span>
              {!sourceMeta.isCustom && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setIsImportModalOpen(true)}
                    className="font-medium text-cyan-900 underline-offset-2 hover:underline whitespace-nowrap"
                  >
                    Öz .xlsx faylınızı yükləyin
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Rejim A: Mənzil axtarış və filtr cədvəli */}
          {mode === 'database' && (
            <UnitSelectorPanel
              apartments={apartments}
              filteredApartments={filteredApartments}
              selectedUnit={selectedUnit}
              filters={filters}
              onFilterChange={setFilters}
              onResetFilters={() => setFilters(EMPTY_FILTERS)}
              onSelectUnit={handleSelectUnit}
              uniqueOptions={uniqueOptions}
            />
          )}

          {/* Seçilmiş mənzil detalları və ya Manual giriş paneli */}
          <UnitDetailsPanel
            mode={mode}
            selectedUnit={selectedUnit}
            effectiveArea={effectiveArea}
            effectiveSqmPrice={effectiveSqmPrice}
            effectiveTotalPrice={effectiveTotalPrice}
            isSimulationModified={isSimulationModified}
            onAreaChange={handleAreaChange}
            onSqmPriceChange={handleSqmPriceChange}
            onResetSimulation={handleResetSimulation}
          />

          {/* 4 Ödəniş Paketi və Yan-yana Müqayisə Cədvəli */}
          <PackageComparisonSection
            allBreakdowns={allBreakdowns}
            activePackageId={activePackageId}
            onSelectPackage={setActivePackageId}
          />

          {/* Seçilmiş Paket üzrə Addım-addım Hesablama və 41 Aylıq Qrafik */}
          <ActivePaymentBreakdown breakdown={activeBreakdown} />
        </main>

        {/* Sadə alt məlumat */}
        <footer className="mt-10 border-t border-slate-200 bg-white py-5">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:px-6">
            <span>Etagi.com · Sea Breeze · Reportage Tikinti Layihəsi</span>
            <span>Bütün hesablamalar USD ($) ilə aparılır</span>
          </div>
        </footer>
      </div>

      {/* Çap / PDF Kommersiya Təklifi Vərəqi */}
      <PrintOfferSheet
        mode={mode}
        selectedUnit={selectedUnit}
        isSimulationModified={isSimulationModified}
        effectiveArea={effectiveArea}
        effectiveSqmPrice={effectiveSqmPrice}
        effectiveTotalPrice={effectiveTotalPrice}
        activeBreakdown={activeBreakdown}
        allBreakdowns={allBreakdowns}
      />

      {/* Excel (.xlsx) İdxal Pəncərəsi */}
      <ExcelImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        apartments={apartments}
        dataSourceLabel={`${sourceMeta.fileName} (${sourceMeta.sheetName})`}
        isCustomData={sourceMeta.isCustom}
        onImportSuccess={handleImportSuccess}
        onResetDefault={handleResetDefaultData}
      />
    </div>
  );
}
