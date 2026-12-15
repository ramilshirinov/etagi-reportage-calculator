export interface Apartment {
  serial: number | string;
  unitNumber: string;
  building: string;
  block: string;
  number: string;
  floor: number | string;
  layout: string; // Simplex / Loft / Duplex
  unitType: string; // Studio, 1BR, 2BR, 3BR, etc.
  subType: string;
  view: string; // Pool, Garden, Sea, Partial Canal, etc.
  internalArea: number;
  externalArea: number;
  totalArea: number;
  sqmPrice: number;
  listPrice: number;
}

export type PaymentPackageId = 'pkg-5' | 'pkg-10' | 'pkg-20' | 'pkg-30';

export interface PaymentPackage {
  id: PaymentPackageId;
  name: string;
  shortLabel: string;
  downPaymentPct: number;
  discountPct: number;
  monthlyPct: number;
  monthsCount: number;
}

export interface PaymentBreakdown {
  package: PaymentPackage;
  totalPrice: number;
  downPayment: number;
  discountAmount: number;
  discountedTotal: number;
  netBalance: number;
  monthlyPayment: number;
  fortyMonthsTotal: number;
  month41FinalBalance: number;
}

export type CalculationMode = 'database' | 'manual';

export interface FilterState {
  search: string;
  building: string;
  block: string;
  floor: string;
  unitType: string;
  layout: string;
  view: string;
  minArea: string;
  maxArea: string;
}
