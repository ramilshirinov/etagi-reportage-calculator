import React from 'react';
import { Apartment, CalculationMode, PaymentBreakdown } from '../types/apartment';
import { formatArea, formatUSD } from '../utils/calculations';

interface PrintOfferSheetProps {
  mode: CalculationMode;
  selectedUnit: Apartment | null;
  isSimulationModified: boolean;
  effectiveArea: number;
  effectiveSqmPrice: number;
  effectiveTotalPrice: number;
  activeBreakdown: PaymentBreakdown;
  allBreakdowns: PaymentBreakdown[];
}

export const PrintOfferSheet: React.FC<PrintOfferSheetProps> = ({
  mode,
  selectedUnit,
  isSimulationModified,
  effectiveArea,
  effectiveSqmPrice,
  effectiveTotalPrice,
  activeBreakdown,
  allBreakdowns,
}) => {
  const formattedDate = new Intl.DateTimeFormat('az-AZ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  return (
    <div className="hidden print:block print:text-slate-900">
      {/* Başlıq */}
      <div className="border-b-2 border-slate-900 pb-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              Etagi.com — Sea Breeze Reportage Mənzil Ödəniş Hesablama Sistemi
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Etagi.com · Sea Breeze · Reportage Tikinti Layihəsi
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold text-slate-900">Kommersiya Təklifi</p>
            <p>{formattedDate}</p>
          </div>
        </div>
      </div>

      {/* Mənzil məlumatları */}
      <div className="mt-5 rounded-lg border border-slate-300 p-4">
        <h2 className="mb-3 text-sm font-bold text-slate-900">
          {mode === 'database' && selectedUnit
            ? `Mənzil Məlumatları — ${selectedUnit.unitNumber}`
            : 'Sərbəst (Manual) Hesablama Parametrləri'}
        </h2>

        {mode === 'database' && selectedUnit ? (
          <div className="grid grid-cols-4 gap-3 text-xs">
            <div>
              <span className="block text-slate-500">Bina / Blok</span>
              <span className="font-semibold">{selectedUnit.building} · Blok {selectedUnit.block}</span>
            </div>
            <div>
              <span className="block text-slate-500">Mərtəbə</span>
              <span className="font-mono font-semibold">{selectedUnit.floor}</span>
            </div>
            <div>
              <span className="block text-slate-500">Tip / Planlaşdırma</span>
              <span className="font-semibold">{selectedUnit.unitType} · {selectedUnit.layout}</span>
            </div>
            <div>
              <span className="block text-slate-500">Mənzərə</span>
              <span className="font-semibold">{selectedUnit.view}</span>
            </div>
            <div>
              <span className="block text-slate-500">Daxili sahə</span>
              <span className="font-mono font-semibold tabular-nums">{formatArea(selectedUnit.internalArea)}</span>
            </div>
            <div>
              <span className="block text-slate-500">Xarici sahə</span>
              <span className="font-mono font-semibold tabular-nums">{formatArea(selectedUnit.externalArea)}</span>
            </div>
            <div>
              <span className="block text-slate-500">Ümumi sahə</span>
              <span className="font-mono font-semibold tabular-nums">
                {formatArea(effectiveArea)}{isSimulationModified ? ' (Sim.)' : ''}
              </span>
            </div>
            <div>
              <span className="block text-slate-500">1 kv.m / Cəmi qiymət</span>
              <span className="font-mono font-bold tabular-nums">
                {formatUSD(effectiveSqmPrice)} · {formatUSD(effectiveTotalPrice)}
              </span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4 text-xs">
            <div>
              <span className="block text-slate-500">Cəmi sahə</span>
              <span className="font-mono font-semibold tabular-nums">{formatArea(effectiveArea)}</span>
            </div>
            <div>
              <span className="block text-slate-500">1 kv.m qiyməti</span>
              <span className="font-mono font-semibold tabular-nums">{formatUSD(effectiveSqmPrice)}</span>
            </div>
            <div>
              <span className="block text-slate-500">Cəmi məbləğ</span>
              <span className="font-mono font-bold tabular-nums">{formatUSD(effectiveTotalPrice)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Seçilmiş ödəniş paketi */}
      <div className="mt-5 rounded-lg border border-slate-300 p-4">
        <h2 className="mb-3 text-sm font-bold text-slate-900">
          Seçilmiş Ödəniş Planı: {activeBreakdown.package.name}
        </h2>
        <table className="w-full border-collapse text-xs">
          <tbody className="divide-y divide-slate-200">
            <tr>
              <td className="py-1.5 text-slate-600">Cəmi Məbləğ</td>
              <td className="py-1.5 text-right font-mono font-semibold tabular-nums">{formatUSD(activeBreakdown.totalPrice)}</td>
            </tr>
            <tr>
              <td className="py-1.5 text-slate-600">Endirim Məbləği ({activeBreakdown.package.discountPct}%)</td>
              <td className="py-1.5 text-right font-mono font-semibold tabular-nums">-{formatUSD(activeBreakdown.discountAmount)}</td>
            </tr>
            <tr>
              <td className="py-1.5 text-slate-600">Endirimdən Sonra Yekun Dəyər</td>
              <td className="py-1.5 text-right font-mono font-semibold tabular-nums">{formatUSD(activeBreakdown.discountedTotal)}</td>
            </tr>
            <tr>
              <td className="py-1.5 text-slate-600">İlkin Ödəniş ({activeBreakdown.package.downPaymentPct}%)</td>
              <td className="py-1.5 text-right font-mono font-semibold tabular-nums">{formatUSD(activeBreakdown.downPayment)}</td>
            </tr>
            <tr>
              <td className="py-1.5 text-slate-600">Endirim və İlkin Ödənişdən Sonra Qalan Məbləğ</td>
              <td className="py-1.5 text-right font-mono font-semibold tabular-nums">{formatUSD(activeBreakdown.netBalance)}</td>
            </tr>
            <tr>
              <td className="py-1.5 text-slate-600">Aylıq Ödəniş (1% · 40 ay)</td>
              <td className="py-1.5 text-right font-mono font-bold tabular-nums">{formatUSD(activeBreakdown.monthlyPayment)}</td>
            </tr>
            <tr>
              <td className="py-1.5 text-slate-600">40 Ay Ərzində Ödənilən Ümumi Məbləğ</td>
              <td className="py-1.5 text-right font-mono font-semibold tabular-nums">{formatUSD(activeBreakdown.fortyMonthsTotal)}</td>
            </tr>
            <tr>
              <td className="py-1.5 font-bold text-slate-900">41-ci Ayda Ödəniləcək Son Qalıq Məbləğ</td>
              <td className="py-1.5 text-right font-mono font-bold tabular-nums">{formatUSD(activeBreakdown.month41FinalBalance)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 4 paketin müqayisə cədvəli */}
      <div className="mt-5">
        <h2 className="mb-2 text-sm font-bold text-slate-900">
          4 Ödəniş Paketinin Müqayisəsi
        </h2>
        <table className="w-full border-collapse border border-slate-300 text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-300 px-2.5 py-2 text-left">Göstərici</th>
              {allBreakdowns.map((b) => (
                <th key={b.package.id} className="border border-slate-300 px-2.5 py-2 text-right">
                  {b.package.downPaymentPct}% İlkin ({b.package.discountPct}% End.)
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-slate-300 px-2.5 py-1.5">Endirim Məbləği</td>
              {allBreakdowns.map((b) => (
                <td key={b.package.id} className="border border-slate-300 px-2.5 py-1.5 text-right font-mono tabular-nums">
                  -{formatUSD(b.discountAmount)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="border border-slate-300 px-2.5 py-1.5">İlkin Ödəniş</td>
              {allBreakdowns.map((b) => (
                <td key={b.package.id} className="border border-slate-300 px-2.5 py-1.5 text-right font-mono tabular-nums">
                  {formatUSD(b.downPayment)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="border border-slate-300 px-2.5 py-1.5">Aylıq Ödəniş (40 ay)</td>
              {allBreakdowns.map((b) => (
                <td key={b.package.id} className="border border-slate-300 px-2.5 py-1.5 text-right font-mono font-semibold tabular-nums">
                  {formatUSD(b.monthlyPayment)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="border border-slate-300 px-2.5 py-1.5 font-semibold">41-ci Ay Son Qalıq</td>
              {allBreakdowns.map((b) => (
                <td key={b.package.id} className="border border-slate-300 px-2.5 py-1.5 text-right font-mono font-bold tabular-nums">
                  {formatUSD(b.month41FinalBalance)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <p className="mt-6 text-[11px] text-slate-500">
        Bu sənəd Etagi.com — Sea Breeze Reportage Mənzil Ödəniş Hesablama Sistemi vasitəsilə hazırlanmışdır.
      </p>
    </div>
  );
};
