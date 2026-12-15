import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Calculator } from 'lucide-react';
import { PaymentBreakdown } from '../types/apartment';
import { formatUSD } from '../utils/calculations';

interface ActivePaymentBreakdownProps {
  breakdown: PaymentBreakdown;
}

export const ActivePaymentBreakdown: React.FC<ActivePaymentBreakdownProps> = ({
  breakdown,
}) => {
  const [showSchedule, setShowSchedule] = useState(false);

  const totalBase = breakdown.totalPrice > 0 ? breakdown.totalPrice : 1;
  const discountShare = (breakdown.discountAmount / totalBase) * 100;
  const downShare = (breakdown.downPayment / totalBase) * 100;
  const fortyMonthsShare = (breakdown.fortyMonthsTotal / totalBase) * 100;
  const month41Share = (breakdown.month41FinalBalance / totalBase) * 100;

  return (
    <section
      aria-label="Seçilmiş ödəniş paketinin addım-addım hesablanması"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2.5">
          <Calculator className="h-5 w-5 text-cyan-900" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {breakdown.package.name} — Addım-addım Hesablama
            </h2>
            <p className="text-xs text-slate-500">
              İlkin ödəniş: {breakdown.package.downPaymentPct}% · Endirim: {breakdown.package.discountPct}% · Aylıq ödəniş: {breakdown.package.monthlyPct}% (40 ay)
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <span className="block text-xs text-slate-500">Endirimli Yekun Ödəniləcək Məbləğ</span>
          <span className="font-mono text-xl font-bold tabular-nums text-cyan-900">
            {formatUSD(breakdown.discountedTotal)}
          </span>
        </div>
      </div>

      {/* Addım-addım düstur sətirləri */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <dl className="divide-y divide-slate-100 text-sm">
            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-slate-600">
                1. Cəmi Məbləğ (Siyahı / Hesablanan qiymət)
              </dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {formatUSD(breakdown.totalPrice)}
              </dd>
            </div>

            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-slate-600">
                2. Endirim Məbləği ({breakdown.package.discountPct}%)
              </dt>
              <dd className="font-mono font-semibold tabular-nums text-emerald-700">
                -{formatUSD(breakdown.discountAmount)}
              </dd>
            </div>

            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-slate-600">
                3. İlkin Ödəniş ({breakdown.package.downPaymentPct}%)
              </dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {formatUSD(breakdown.downPayment)}
              </dd>
            </div>

            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="font-medium text-slate-900">
                4. Endirim və İlkin Ödənişdən Sonra Qalan Məbləğ
              </dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {formatUSD(breakdown.netBalance)}
              </dd>
            </div>

            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-slate-600">
                5. Aylıq Ödəniş (Qalan məbləğin 1%-i · 40 ay)
              </dt>
              <dd className="font-mono font-semibold tabular-nums text-cyan-900">
                {formatUSD(breakdown.monthlyPayment)} / ay
              </dd>
            </div>

            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-slate-600">
                6. 40 Ay Ərzində Ödənilən Ümumi Məbləğ
              </dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {formatUSD(breakdown.fortyMonthsTotal)}
              </dd>
            </div>

            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="font-semibold text-slate-900">
                7. 41-ci Ayda Ödəniləcək Son Qalıq Məbləğ
              </dt>
              <dd className="font-mono text-base font-bold tabular-nums text-slate-900">
                {formatUSD(breakdown.month41FinalBalance)}
              </dd>
            </div>
          </dl>
        </div>

        {/* Ödəniş paylanması vizual xülasəsi */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-5 lg:col-span-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Ödəniş Strukturunun Paylanması
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Ümumi satış dəyərinin hissələr üzrə bölgüsü
            </p>

            {/* Stacked proportion bar */}
            <div
              className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-slate-200"
              aria-hidden="true"
            >
              <div
                style={{ width: `${downShare}%` }}
                className="bg-cyan-900"
                title="İlkin ödəniş"
              />
              <div
                style={{ width: `${fortyMonthsShare}%` }}
                className="bg-cyan-600"
                title="40 aylıq ödənişlər"
              />
              <div
                style={{ width: `${month41Share}%` }}
                className="bg-slate-400"
                title="41-ci ay son qalıq"
              />
              <div
                style={{ width: `${discountShare}%` }}
                className="bg-emerald-600"
                title="Endirim"
              />
            </div>

            <div className="mt-5 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-cyan-900" aria-hidden="true" />
                  İlkin ödəniş ({breakdown.package.downPaymentPct}%)
                </span>
                <span className="font-mono font-medium tabular-nums text-slate-900">
                  {formatUSD(breakdown.downPayment)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-cyan-600" aria-hidden="true" />
                  40 aylıq ödəniş cəmi
                </span>
                <span className="font-mono font-medium tabular-nums text-slate-900">
                  {formatUSD(breakdown.fortyMonthsTotal)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-slate-400" aria-hidden="true" />
                  41-ci ay son qalıq
                </span>
                <span className="font-mono font-medium tabular-nums text-slate-900">
                  {formatUSD(breakdown.month41FinalBalance)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-2">
                <span className="flex items-center gap-2 text-emerald-800">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-emerald-600" aria-hidden="true" />
                  Endirim qənaəti ({breakdown.package.discountPct}%)
                </span>
                <span className="font-mono font-semibold tabular-nums text-emerald-700">
                  -{formatUSD(breakdown.discountAmount)}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSchedule((prev) => !prev)}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            {showSchedule ? (
              <>
                <ChevronUp className="h-4 w-4" />
                41 Aylıq Ödəniş Qrafikini Gizlət
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4" />
                41 Aylıq Ödəniş Qrafikinə Bax
              </>
            )}
          </button>
        </div>
      </div>

      {/* Açılan 41 Aylıq Ödəniş Qrafiki */}
      {showSchedule && (
        <div className="mt-6 border-t border-slate-200 pt-5">
          <h3 className="mb-3 text-sm font-semibold text-slate-900">
            Tam Ödəniş Qrafiki (İlkin Ödəniş + 40 Ay + 41-ci Ay Son Qalıq)
          </h3>
          <div className="max-h-80 overflow-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-slate-50 text-slate-600">
                <tr className="border-b border-slate-200">
                  <th className="px-4 py-2.5 font-semibold">Mərhələ</th>
                  <th className="px-4 py-2.5 font-semibold">Açıqlama</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Ödəniş Məbləği</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Qalan Borc</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className="bg-cyan-50/40">
                  <td className="px-4 py-2 font-mono font-semibold">0-cı mərhələ</td>
                  <td className="px-4 py-2 text-slate-700">
                    İlkin ödəniş ({breakdown.package.downPaymentPct}%) — Endirim çıxıldıqdan sonra
                  </td>
                  <td className="px-4 py-2 text-right font-mono font-semibold tabular-nums text-slate-900">
                    {formatUSD(breakdown.downPayment)}
                  </td>
                  <td className="px-4 py-2 text-right font-mono tabular-nums text-slate-700">
                    {formatUSD(breakdown.netBalance)}
                  </td>
                </tr>

                {Array.from({ length: breakdown.package.monthsCount }, (_, idx) => {
                  const monthNum = idx + 1;
                  const remainingAfter = Math.max(
                    0,
                    breakdown.netBalance - breakdown.monthlyPayment * monthNum
                  );
                  return (
                    <tr key={monthNum} className="hover:bg-slate-50">
                      <td className="px-4 py-2 font-mono text-slate-700">{monthNum}-ci ay</td>
                      <td className="px-4 py-2 text-slate-600">Standart aylıq ödəniş (1%)</td>
                      <td className="px-4 py-2 text-right font-mono tabular-nums text-slate-900">
                        {formatUSD(breakdown.monthlyPayment)}
                      </td>
                      <td className="px-4 py-2 text-right font-mono tabular-nums text-slate-600">
                        {formatUSD(remainingAfter)}
                      </td>
                    </tr>
                  );
                })}

                <tr className="bg-slate-100 font-semibold">
                  <td className="px-4 py-2.5 font-mono text-slate-900">41-ci ay</td>
                  <td className="px-4 py-2.5 text-slate-900">Son qalıq ödənişi (Yekun)</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-900">
                    {formatUSD(breakdown.month41FinalBalance)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-900">
                    {formatUSD(0)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
