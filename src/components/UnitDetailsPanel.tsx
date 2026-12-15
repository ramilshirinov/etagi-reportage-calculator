import React from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { Apartment, CalculationMode } from '../types/apartment';
import { formatArea, formatUSD } from '../utils/calculations';

interface UnitDetailsPanelProps {
  mode: CalculationMode;
  selectedUnit: Apartment | null;
  effectiveArea: number;
  effectiveSqmPrice: number;
  effectiveTotalPrice: number;
  isSimulationModified: boolean;
  onAreaChange: (val: string) => void;
  onSqmPriceChange: (val: string) => void;
  onResetSimulation: () => void;
}

export const UnitDetailsPanel: React.FC<UnitDetailsPanelProps> = ({
  mode,
  selectedUnit,
  effectiveArea,
  effectiveSqmPrice,
  effectiveTotalPrice,
  isSimulationModified,
  onAreaChange,
  onSqmPriceChange,
  onResetSimulation,
}) => {
  if (mode === 'manual') {
    return (
      <section
        aria-label="Sərbəst hesablama parametrləri"
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Sərbəst (Manual) Hesablama Parametrləri
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              İstənilən cəmi kvadratı (m²) və 1 kv.m qiymətini (USD) daxil edərək dərhal bütün 4 ödəniş paketini hesablayın.
            </p>
          </div>
          <div className="text-right">
            <span className="block text-xs text-slate-500">Hesablanmış Cəmi Məbləğ</span>
            <span className="font-mono text-2xl font-bold tabular-nums text-slate-900">
              {formatUSD(effectiveTotalPrice)}
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="manual-area" className="mb-1.5 block text-xs font-medium text-slate-700">
              Cəmi kvadrat (m²)
            </label>
            <input
              id="manual-area"
              type="number"
              min="1"
              step="0.01"
              value={effectiveArea || ''}
              onChange={(e) => onAreaChange(e.target.value)}
              placeholder="Məs: 45.50"
              className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono text-base tabular-nums text-slate-900 focus:border-cyan-800 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="manual-sqm-price" className="mb-1.5 block text-xs font-medium text-slate-700">
              1 kv.m qiyməti (USD)
            </label>
            <input
              id="manual-sqm-price"
              type="number"
              min="1"
              step="1"
              value={effectiveSqmPrice || ''}
              onChange={(e) => onSqmPriceChange(e.target.value)}
              placeholder="Məs: 2800"
              className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono text-base tabular-nums text-slate-900 focus:border-cyan-800 focus:outline-none"
            />
          </div>

          <div className="flex flex-col justify-end rounded-lg bg-slate-50 px-4 py-2.5">
            <span className="text-xs text-slate-500">Hesablama düsturu</span>
            <span className="mt-0.5 font-mono text-sm tabular-nums text-slate-800">
              {effectiveArea.toFixed(2)} m² × {formatUSD(effectiveSqmPrice)}
            </span>
          </div>
        </div>
      </section>
    );
  }

  if (!selectedUnit) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm font-medium text-slate-900">
          Hesablamaq üçün yuxarıdakı siyahıdan bir mənzil seçin.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Seçilmiş mənzil məlumatları"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      {/* Üst başlıq və əsas satış qiyməti */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{selectedUnit.building}</span>
            <span aria-hidden="true">·</span>
            <span>Blok {selectedUnit.block}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedUnit.floor}-ci mərtəbə</span>
            <span aria-hidden="true">·</span>
            <span>{selectedUnit.layout}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedUnit.unitType}{selectedUnit.subType ? ` (${selectedUnit.subType})` : ''}</span>
            <span aria-hidden="true">·</span>
            <span>Mənzərə: {selectedUnit.view}</span>
          </div>
          <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900">
            Mənzil {selectedUnit.unitNumber}
          </h2>
        </div>

        <div className="text-left sm:text-right">
          <span className="block text-xs text-slate-500">
            {isSimulationModified ? 'Simulyasiya edilmiş ümumi qiymət' : 'Ümumi satış qiyməti (Siyahı)'}
          </span>
          <span className="font-mono text-2xl font-bold tabular-nums text-slate-900">
            {formatUSD(effectiveTotalPrice)}
          </span>
          {isSimulationModified && (
            <span className="mt-0.5 block font-mono text-xs tabular-nums text-slate-500">
              Orijinal siyahı qiyməti: {formatUSD(selectedUnit.listPrice)}
            </span>
          )}
        </div>
      </div>

      {/* Bütün mənzil detalları */}
      <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-6">
        <div>
          <span className="block text-xs text-slate-500">Daxili sahə</span>
          <span className="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-slate-900">
            {formatArea(selectedUnit.internalArea)}
          </span>
        </div>
        <div>
          <span className="block text-xs text-slate-500">Xarici sahə</span>
          <span className="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-slate-900">
            {formatArea(selectedUnit.externalArea)}
          </span>
        </div>
        <div>
          <span className="block text-xs text-slate-500">Ümumi sahə</span>
          <span className="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-slate-900">
            {formatArea(selectedUnit.totalArea)}
          </span>
        </div>
        <div>
          <span className="block text-xs text-slate-500">1 kv.m qiyməti</span>
          <span className="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-slate-900">
            {formatUSD(selectedUnit.sqmPrice)}
          </span>
        </div>
        <div>
          <span className="block text-xs text-slate-500">Mərtəbə</span>
          <span className="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-slate-900">
            {selectedUnit.floor}
          </span>
        </div>
        <div>
          <span className="block text-xs text-slate-500">Mənzərə</span>
          <span className="mt-0.5 block text-sm font-semibold text-slate-900">
            {selectedUnit.view}
          </span>
        </div>
      </div>

      {/* "What-if" simulyasiya paneli */}
      <div className="mt-5 border-t border-slate-200 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-900" />
            <span>Sərbəst Dəyişiklik ("What-if" Simulyasiyası)</span>
          </div>

          {isSimulationModified && (
            <button
              type="button"
              onClick={onResetSimulation}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Orijinal qiymətə qaytar
            </button>
          )}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="sim-area" className="mb-1 block text-xs text-slate-600">
              Cəmi kvadratı dəyiş (m²)
            </label>
            <input
              id="sim-area"
              type="number"
              min="1"
              step="0.01"
              value={effectiveArea || ''}
              onChange={(e) => onAreaChange(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm tabular-nums text-slate-900 focus:border-cyan-800 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="sim-sqm" className="mb-1 block text-xs text-slate-600">
              1 kv.m qiymətini dəyiş (USD)
            </label>
            <input
              id="sim-sqm"
              type="number"
              min="1"
              step="1"
              value={effectiveSqmPrice || ''}
              onChange={(e) => onSqmPriceChange(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm tabular-nums text-slate-900 focus:border-cyan-800 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-col justify-center rounded-lg bg-slate-50 px-3.5 py-2 text-xs text-slate-600">
            {isSimulationModified ? (
              <span>
                Düstur: <strong className="font-mono tabular-nums text-slate-900">{effectiveArea.toFixed(2)} m² × {formatUSD(effectiveSqmPrice)}</strong>
              </span>
            ) : (
              <span>
                Hazırda bazadakı rəsmi siyahı qiyməti (<strong className="font-mono tabular-nums text-slate-900">{formatUSD(selectedUnit.listPrice)}</strong>) istifadə olunur.
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
