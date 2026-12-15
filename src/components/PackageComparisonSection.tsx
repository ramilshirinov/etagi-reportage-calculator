import React from 'react';
import { Check } from 'lucide-react';
import { PaymentBreakdown, PaymentPackageId } from '../types/apartment';
import { formatUSD } from '../utils/calculations';

interface PackageComparisonSectionProps {
  allBreakdowns: PaymentBreakdown[];
  activePackageId: PaymentPackageId;
  onSelectPackage: (id: PaymentPackageId) => void;
}

export const PackageComparisonSection: React.FC<PackageComparisonSectionProps> = ({
  allBreakdowns,
  activePackageId,
  onSelectPackage,
}) => {
  return (
    <section aria-label="4 standart ödəniş paketi və müqayisə" className="space-y-6">
      {/* 4 Paket Seçim Kartları */}
      <div>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900">
            Ödəniş Paketləri
          </h2>
          <p className="text-xs text-slate-500">
            Ətraflı hesablama və təklif ixracı üçün paketlərdən birini seçin
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {allBreakdowns.map((item) => {
            const isSelected = item.package.id === activePackageId;
            return (
              <button
                key={item.package.id}
                type="button"
                onClick={() => onSelectPackage(item.package.id)}
                aria-pressed={isSelected}
                className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-cyan-800 ${
                  isSelected
                    ? 'border-cyan-900 bg-cyan-900 text-white'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50/70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-medium ${
                        isSelected ? 'text-cyan-100' : 'text-slate-500'
                      }`}
                    >
                      {item.package.downPaymentPct}% İlkin · {item.package.discountPct}% Endirim
                    </span>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-white">
                        <Check className="h-3.5 w-3.5" />
                        Seçilib
                      </span>
                    )}
                  </div>

                  <h3 className="mt-1.5 font-display text-base font-semibold">
                    {item.package.name}
                  </h3>
                </div>

                <div
                  className={`mt-4 space-y-2 border-t pt-3 text-xs ${
                    isSelected ? 'border-cyan-800' : 'border-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={isSelected ? 'text-cyan-100' : 'text-slate-500'}>
                      İlkin ödəniş:
                    </span>
                    <span className="font-mono font-semibold tabular-nums">
                      {formatUSD(item.downPayment)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={isSelected ? 'text-cyan-100' : 'text-slate-500'}>
                      Aylıq ödəniş (40 ay):
                    </span>
                    <span className="font-mono font-semibold tabular-nums">
                      {formatUSD(item.monthlyPayment)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={isSelected ? 'text-cyan-100' : 'text-slate-500'}>
                      Endirim qənaəti:
                    </span>
                    <span
                      className={`font-mono font-semibold tabular-nums ${
                        isSelected ? 'text-emerald-200' : 'text-emerald-700'
                      }`}
                    >
                      -{formatUSD(item.discountAmount)}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Yan-yana Müqayisə Cədvəli */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-semibold text-slate-900">
            Bütün 4 Paketin Yan-Yana Müqayisə Cədvəli
          </h3>
          <span className="text-xs text-slate-500">
            Bütün məbləğlər ABŞ dolları (USD) ilə göstərilir
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-5 py-3 text-xs font-semibold text-slate-600">
                  Ödəniş Göstəricisi
                </th>
                {allBreakdowns.map((item) => {
                  const isSelected = item.package.id === activePackageId;
                  return (
                    <th
                      key={item.package.id}
                      className={`px-4 py-3 text-right text-xs font-semibold whitespace-nowrap ${
                        isSelected ? 'bg-cyan-50 text-cyan-950' : 'text-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectPackage(item.package.id)}
                        className="w-full text-right hover:underline focus-visible:outline-2 focus-visible:outline-cyan-800"
                      >
                        {item.package.downPaymentPct}% İlkin ({item.package.discountPct}% Endirim)
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-5 py-3 text-slate-600">Cəmi Məbləğ (Baza qiymət)</td>
                {allBreakdowns.map((item) => (
                  <td
                    key={item.package.id}
                    className={`px-4 py-3 text-right font-mono tabular-nums ${
                      item.package.id === activePackageId
                        ? 'bg-cyan-50/50 font-medium text-slate-900'
                        : 'text-slate-800'
                    }`}
                  >
                    {formatUSD(item.totalPrice)}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-5 py-3 text-slate-600">Endirim Məbləği</td>
                {allBreakdowns.map((item) => (
                  <td
                    key={item.package.id}
                    className={`px-4 py-3 text-right font-mono tabular-nums text-emerald-700 ${
                      item.package.id === activePackageId ? 'bg-cyan-50/50 font-medium' : ''
                    }`}
                  >
                    -{formatUSD(item.discountAmount)}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-5 py-3 text-slate-600">Endirimdən Sonra Yekun Dəyər</td>
                {allBreakdowns.map((item) => (
                  <td
                    key={item.package.id}
                    className={`px-4 py-3 text-right font-mono tabular-nums ${
                      item.package.id === activePackageId
                        ? 'bg-cyan-50/50 font-semibold text-slate-900'
                        : 'font-medium text-slate-900'
                    }`}
                  >
                    {formatUSD(item.discountedTotal)}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-5 py-3 text-slate-600">İlkin Ödəniş Məbləği</td>
                {allBreakdowns.map((item) => (
                  <td
                    key={item.package.id}
                    className={`px-4 py-3 text-right font-mono tabular-nums ${
                      item.package.id === activePackageId
                        ? 'bg-cyan-50/50 font-semibold text-cyan-950'
                        : 'font-medium text-slate-900'
                    }`}
                  >
                    {formatUSD(item.downPayment)}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-5 py-3 text-slate-600">
                  Endirim və İlkin Ödənişdən Sonra Qalan Məbləğ
                </td>
                {allBreakdowns.map((item) => (
                  <td
                    key={item.package.id}
                    className={`px-4 py-3 text-right font-mono tabular-nums ${
                      item.package.id === activePackageId
                        ? 'bg-cyan-50/50 font-medium text-slate-900'
                        : 'text-slate-800'
                    }`}
                  >
                    {formatUSD(item.netBalance)}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-5 py-3 font-medium text-slate-900">
                  Aylıq Ödəniş (1% · 40 ay)
                </td>
                {allBreakdowns.map((item) => (
                  <td
                    key={item.package.id}
                    className={`px-4 py-3 text-right font-mono font-semibold tabular-nums ${
                      item.package.id === activePackageId
                        ? 'bg-cyan-50/50 text-cyan-950'
                        : 'text-slate-900'
                    }`}
                  >
                    {formatUSD(item.monthlyPayment)}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-5 py-3 text-slate-600">
                  40 Ay Ərzində Ödənilən Ümumi Məbləğ
                </td>
                {allBreakdowns.map((item) => (
                  <td
                    key={item.package.id}
                    className={`px-4 py-3 text-right font-mono tabular-nums ${
                      item.package.id === activePackageId
                        ? 'bg-cyan-50/50 font-medium text-slate-900'
                        : 'text-slate-800'
                    }`}
                  >
                    {formatUSD(item.fortyMonthsTotal)}
                  </td>
                ))}
              </tr>

              <tr className="bg-slate-50/50">
                <td className="px-5 py-3.5 font-semibold text-slate-900">
                  41-ci Ayda Ödəniləcək Son Qalıq Məbləğ
                </td>
                {allBreakdowns.map((item) => (
                  <td
                    key={item.package.id}
                    className={`px-4 py-3.5 text-right font-mono font-bold tabular-nums ${
                      item.package.id === activePackageId
                        ? 'bg-cyan-50 text-cyan-950'
                        : 'text-slate-900'
                    }`}
                  >
                    {formatUSD(item.month41FinalBalance)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
