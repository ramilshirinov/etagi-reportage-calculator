import React from 'react';
import { Search, RotateCcw, Building2 } from 'lucide-react';
import { Apartment, FilterState } from '../types/apartment';
import { formatArea, formatUSD } from '../utils/calculations';

interface UnitSelectorPanelProps {
  apartments: Apartment[];
  filteredApartments: Apartment[];
  selectedUnit: Apartment | null;
  filters: FilterState;
  onFilterChange: (next: FilterState) => void;
  onResetFilters: () => void;
  onSelectUnit: (unit: Apartment) => void;
  uniqueOptions: {
    buildings: string[];
    blocks: string[];
    floors: string[];
    unitTypes: string[];
    layouts: string[];
    views: string[];
  };
}

export const UnitSelectorPanel: React.FC<UnitSelectorPanelProps> = ({
  apartments,
  filteredApartments,
  selectedUnit,
  filters,
  onFilterChange,
  onResetFilters,
  onSelectUnit,
  uniqueOptions,
}) => {
  const hasActiveFilters =
    filters.search !== '' ||
    filters.building !== '' ||
    filters.block !== '' ||
    filters.floor !== '' ||
    filters.unitType !== '' ||
    filters.layout !== '' ||
    filters.view !== '' ||
    filters.minArea !== '' ||
    filters.maxArea !== '';

  const updateField = (key: keyof FilterState, value: string) => {
    onFilterChange({ ...filters, [key]: value });
  };

  return (
    <section
      aria-label="Mövcud mənzil bazası və filtrlər"
      className="rounded-xl border border-slate-200 bg-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <Building2 className="h-4 w-4 text-cyan-900" />
          <h2 className="text-base font-semibold text-slate-900">
            Mövcud Mənzil Siyahısı
          </h2>
          <span className="text-xs text-slate-500">
            · <span className="font-mono tabular-nums font-medium text-slate-700">{filteredApartments.length}</span> / {apartments.length} mənzil
          </span>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Filtrləri sıfırla
          </button>
        )}
      </div>

      {/* Axtarış və Filtrlər */}
      <div className="border-b border-slate-200 bg-slate-50/70 p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          {/* Mənzil nömrəsi axtarışı */}
          <div className="sm:col-span-2 lg:col-span-2 xl:col-span-1">
            <label htmlFor="unit-search" className="mb-1 block text-xs font-medium text-slate-600">
              Mənzil nömrəsi
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="unit-search"
                type="text"
                value={filters.search}
                onChange={(e) => updateField('search', e.target.value)}
                placeholder="Məs: D-101"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-800 focus:outline-none"
              />
            </div>
          </div>

          {/* Bina */}
          <div>
            <label htmlFor="filter-building" className="mb-1 block text-xs font-medium text-slate-600">
              Bina
            </label>
            <select
              id="filter-building"
              value={filters.building}
              onChange={(e) => updateField('building', e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-cyan-800 focus:outline-none"
            >
              <option value="">Hamısı</option>
              {uniqueOptions.buildings.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Blok */}
          <div>
            <label htmlFor="filter-block" className="mb-1 block text-xs font-medium text-slate-600">
              Blok
            </label>
            <select
              id="filter-block"
              value={filters.block}
              onChange={(e) => updateField('block', e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-cyan-800 focus:outline-none"
            >
              <option value="">Hamısı</option>
              {uniqueOptions.blocks.map((blk) => (
                <option key={blk} value={blk}>
                  Blok {blk}
                </option>
              ))}
            </select>
          </div>

          {/* Mərtəbə */}
          <div>
            <label htmlFor="filter-floor" className="mb-1 block text-xs font-medium text-slate-600">
              Mərtəbə
            </label>
            <select
              id="filter-floor"
              value={filters.floor}
              onChange={(e) => updateField('floor', e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-cyan-800 focus:outline-none"
            >
              <option value="">Hamısı</option>
              {uniqueOptions.floors.map((fl) => (
                <option key={fl} value={fl}>
                  {fl}-ci mərtəbə
                </option>
              ))}
            </select>
          </div>

          {/* Mənzil tipi */}
          <div>
            <label htmlFor="filter-type" className="mb-1 block text-xs font-medium text-slate-600">
              Mənzil tipi
            </label>
            <select
              id="filter-type"
              value={filters.unitType}
              onChange={(e) => updateField('unitType', e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-cyan-800 focus:outline-none"
            >
              <option value="">Hamısı</option>
              {uniqueOptions.unitTypes.map((ut) => (
                <option key={ut} value={ut}>
                  {ut}
                </option>
              ))}
            </select>
          </div>

          {/* Planlaşdırma (Simplex / Loft / Duplex) */}
          <div>
            <label htmlFor="filter-layout" className="mb-1 block text-xs font-medium text-slate-600">
              Planlaşdırma
            </label>
            <select
              id="filter-layout"
              value={filters.layout}
              onChange={(e) => updateField('layout', e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-cyan-800 focus:outline-none"
            >
              <option value="">Hamısı</option>
              {uniqueOptions.layouts.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          {/* Mənzərə */}
          <div>
            <label htmlFor="filter-view" className="mb-1 block text-xs font-medium text-slate-600">
              Mənzərə
            </label>
            <select
              id="filter-view"
              value={filters.view}
              onChange={(e) => updateField('view', e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-cyan-800 focus:outline-none"
            >
              <option value="">Hamısı</option>
              {uniqueOptions.views.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          {/* Ümumi sahə (Min - Max) */}
          <div className="sm:col-span-2 lg:col-span-2">
            <span className="mb-1 block text-xs font-medium text-slate-600">
              Ümumi sahə aralığı (m²)
            </span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                step="0.1"
                value={filters.minArea}
                onChange={(e) => updateField('minArea', e.target.value)}
                placeholder="Min m²"
                aria-label="Minimum sahə m²"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-cyan-800 focus:outline-none"
              />
              <input
                type="number"
                min="0"
                step="0.1"
                value={filters.maxArea}
                onChange={(e) => updateField('maxArea', e.target.value)}
                placeholder="Max m²"
                aria-label="Maksimum sahə m²"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-cyan-800 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mənzil cədvəli */}
      {filteredApartments.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-900">
            Seçilmiş filtrlərə uyğun mənzil tapılmadı.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Axtarış şərtlərini dəyişin və ya bütün filtrləri sıfırlayın.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Filtrləri sıfırla
          </button>
        </div>
      ) : (
        <div className="max-h-72 overflow-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-2.5 whitespace-nowrap">Mənzil №</th>
                <th className="px-4 py-2.5 whitespace-nowrap">Bina / Blok</th>
                <th className="px-4 py-2.5 whitespace-nowrap">Mərtəbə</th>
                <th className="px-4 py-2.5 whitespace-nowrap">Tip · Planlaşdırma</th>
                <th className="px-4 py-2.5 whitespace-nowrap">Mənzərə</th>
                <th className="px-4 py-2.5 text-right whitespace-nowrap">Ümumi sahə</th>
                <th className="px-4 py-2.5 text-right whitespace-nowrap">1 kv.m</th>
                <th className="px-4 py-2.5 text-right whitespace-nowrap">Satış qiyməti</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredApartments.map((apt) => {
                const isSelected =
                  selectedUnit?.unitNumber === apt.unitNumber &&
                  String(selectedUnit?.serial) === String(apt.serial);

                return (
                  <tr
                    key={`${apt.serial}-${apt.unitNumber}`}
                    onClick={() => onSelectUnit(apt)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectUnit(apt);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-pressed={isSelected}
                    className={`cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-cyan-800 ${
                      isSelected
                        ? 'bg-cyan-900 text-white'
                        : 'bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-4 py-2.5 font-mono font-semibold tabular-nums whitespace-nowrap">
                      {apt.unitNumber}
                    </td>
                    <td className={`px-4 py-2.5 whitespace-nowrap ${isSelected ? 'text-cyan-100' : 'text-slate-600'}`}>
                      {apt.building} · Blok {apt.block}
                    </td>
                    <td className={`px-4 py-2.5 font-mono tabular-nums whitespace-nowrap ${isSelected ? 'text-cyan-100' : 'text-slate-600'}`}>
                      {apt.floor}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <span>{apt.unitType}</span>
                      <span className={isSelected ? 'text-cyan-200' : 'text-slate-400'}> · </span>
                      <span className={isSelected ? 'text-cyan-100' : 'text-slate-600'}>{apt.layout}</span>
                    </td>
                    <td className={`px-4 py-2.5 whitespace-nowrap ${isSelected ? 'text-cyan-100' : 'text-slate-600'}`}>
                      {apt.view}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                      {formatArea(apt.totalArea)}
                    </td>
                    <td className={`px-4 py-2.5 text-right font-mono tabular-nums whitespace-nowrap ${isSelected ? 'text-cyan-100' : 'text-slate-600'}`}>
                      {formatUSD(apt.sqmPrice)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                      {formatUSD(apt.listPrice)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
