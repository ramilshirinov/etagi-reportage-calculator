import { Apartment, PaymentBreakdown, PaymentPackage } from '../types/apartment';

export const PAYMENT_PACKAGES: PaymentPackage[] = [
  {
    id: 'pkg-5',
    name: '5% İlkin ödəniş paketi',
    shortLabel: '5% İlkin · 2.5% Endirim',
    downPaymentPct: 5,
    discountPct: 2.5,
    monthlyPct: 1,
    monthsCount: 40,
  },
  {
    id: 'pkg-10',
    name: '10% İlkin ödəniş paketi',
    shortLabel: '10% İlkin · 5% Endirim',
    downPaymentPct: 10,
    discountPct: 5,
    monthlyPct: 1,
    monthsCount: 40,
  },
  {
    id: 'pkg-20',
    name: '20% İlkin ödəniş paketi',
    shortLabel: '20% İlkin · 10% Endirim',
    downPaymentPct: 20,
    discountPct: 10,
    monthlyPct: 1,
    monthsCount: 40,
  },
  {
    id: 'pkg-30',
    name: '30% İlkin ödəniş paketi',
    shortLabel: '30% İlkin · 15% Endirim',
    downPaymentPct: 30,
    discountPct: 15,
    monthlyPct: 1,
    monthsCount: 40,
  },
];

export function calculatePaymentBreakdown(
  totalPrice: number,
  pkg: PaymentPackage
): PaymentBreakdown {
  const safeTotal = Number.isFinite(totalPrice) && totalPrice > 0 ? totalPrice : 0;
  const downPayment = safeTotal * (pkg.downPaymentPct / 100);
  const discountAmount = safeTotal * (pkg.discountPct / 100);
  const discountedTotal = safeTotal - discountAmount;
  const netBalance = safeTotal - discountAmount - downPayment;
  const monthlyPayment = netBalance * (pkg.monthlyPct / 100);
  const fortyMonthsTotal = monthlyPayment * pkg.monthsCount;
  const month41FinalBalance = netBalance - fortyMonthsTotal;

  return {
    package: pkg,
    totalPrice: safeTotal,
    downPayment,
    discountAmount,
    discountedTotal,
    netBalance,
    monthlyPayment,
    fortyMonthsTotal,
    month41FinalBalance,
  };
}

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatUSD(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return usdFormatter.format(safe);
}

export function formatArea(area: number): string {
  const safe = Number.isFinite(area) ? area : 0;
  return `${safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} m²`;
}

export function buildWhatsAppOfferText(params: {
  mode: 'database' | 'manual';
  unit: Apartment | null;
  isSimulationModified: boolean;
  effectiveArea: number;
  effectiveSqmPrice: number;
  effectiveTotalPrice: number;
  activeBreakdown: PaymentBreakdown;
  allBreakdowns: PaymentBreakdown[];
}): string {
  const {
    mode,
    unit,
    isSimulationModified,
    effectiveArea,
    effectiveSqmPrice,
    effectiveTotalPrice,
    activeBreakdown,
    allBreakdowns,
  } = params;

  const lines: string[] = [];
  lines.push('*Etagi.com — Sea Breeze Reportage Tikinti Layihəsi*');
  lines.push('*Mənzil Ödəniş Təklifi*');
  lines.push('');

  if (mode === 'database' && unit) {
    lines.push(`*Mənzil nömrəsi:* ${unit.unitNumber}`);
    lines.push(`*Bina / Blok:* ${unit.building} / Blok ${unit.block}`);
    lines.push(`*Mərtəbə:* ${unit.floor}`);
    lines.push(`*Tip / Planlaşdırma:* ${unit.unitType}${unit.subType ? ` (${unit.subType})` : ''} · ${unit.layout}`);
    lines.push(`*Mənzərə:* ${unit.view}`);
    lines.push(`*Daxili sahə:* ${formatArea(unit.internalArea)}`);
    lines.push(`*Xarici sahə:* ${formatArea(unit.externalArea)}`);
    lines.push(`*Ümumi sahə:* ${formatArea(effectiveArea)}${isSimulationModified ? ' (Simulyasiya)' : ''}`);
    lines.push(`*1 kv.m qiyməti:* ${formatUSD(effectiveSqmPrice)}`);
    lines.push(`*Cəmi satış qiyməti:* ${formatUSD(effectiveTotalPrice)}`);
  } else {
    lines.push('*Hesablama növü:* Sərbəst (Manual) Hesablama');
    lines.push(`*Cəmi sahə:* ${formatArea(effectiveArea)}`);
    lines.push(`*1 kv.m qiyməti:* ${formatUSD(effectiveSqmPrice)}`);
    lines.push(`*Cəmi məbləğ:* ${formatUSD(effectiveTotalPrice)}`);
  }

  lines.push('');
  lines.push(`*Seçilmiş ödəniş paketi: ${activeBreakdown.package.name}*`);
  lines.push(`• İlkin ödəniş (${activeBreakdown.package.downPaymentPct}%): ${formatUSD(activeBreakdown.downPayment)}`);
  lines.push(`• Endirim (${activeBreakdown.package.discountPct}%): -${formatUSD(activeBreakdown.discountAmount)}`);
  lines.push(`• Endirimli yekun dəyər: ${formatUSD(activeBreakdown.discountedTotal)}`);
  lines.push(`• Endirim və ilkin ödənişdən sonra qalan məbləğ: ${formatUSD(activeBreakdown.netBalance)}`);
  lines.push(`• Aylıq ödəniş (1% · 40 ay): ${formatUSD(activeBreakdown.monthlyPayment)}`);
  lines.push(`• 40 ay ərzində ödənilən cəmi məbləğ: ${formatUSD(activeBreakdown.fortyMonthsTotal)}`);
  lines.push(`• 41-ci ayda ödəniləcək son qalıq: ${formatUSD(activeBreakdown.month41FinalBalance)}`);

  lines.push('');
  lines.push('*Bütün 4 paketin qısa müqayisəsi:*');
  allBreakdowns.forEach((b) => {
    lines.push(
      `— ${b.package.downPaymentPct}% ilkin (${b.package.discountPct}% endirim): İlkin ${formatUSD(b.downPayment)} | Aylıq ${formatUSD(b.monthlyPayment)} | 41-ci ay ${formatUSD(b.month41FinalBalance)}`
    );
  });

  lines.push('');
  lines.push('Ətraflı məlumat və rezervasiya üçün Etagi.com nümayəndəsi ilə əlaqə saxlayın.');

  return lines.join('\n');
}
