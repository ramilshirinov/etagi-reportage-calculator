import * as XLSX from 'xlsx';
import { Apartment } from '../types/apartment';

function parseNumeric(value: unknown): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof value === 'string') {
    const cleaned = value.replace(/[^0-9.-]/g, '');
    const parsed = parseFloat(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function parseCellString(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

export interface ExcelImportResult {
  apartments: Apartment[];
  sheetName: string;
  totalRowsScanned: number;
}

export function parseReportageExcel(arrayBuffer: ArrayBuffer): ExcelImportResult {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });

  // Target "Reportage_Heights" sheet strictly first, then case-insensitive, then fallback to first sheet
  const targetSheetName =
    workbook.SheetNames.find((name) => name === 'Reportage_Heights') ||
    workbook.SheetNames.find((name) => name.trim().toLowerCase() === 'reportage_heights') ||
    workbook.SheetNames[0];

  if (!targetSheetName) {
    throw new Error('Excel faylında heç bir vərəq tapılmadı.');
  }

  const worksheet = workbook.Sheets[targetSheetName];
  const rawRows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
    header: 1,
    defval: '',
    raw: true,
  });

  // Start reading from row 7 (1-based) -> index 6 (0-based)
  const apartments: Apartment[] = [];
  const startIndex = 6;

  for (let i = startIndex; i < rawRows.length; i++) {
    const row = rawRows[i];
    if (!Array.isArray(row)) continue;

    const unitNumber = parseCellString(row[1]); // Column B
    const building = parseCellString(row[2]); // Column C
    const totalArea = parseNumeric(row[12]); // Column M
    const listPrice = parseNumeric(row[14]); // Column O

    // Skip empty or footer/header rows
    if (!unitNumber || unitNumber.toLowerCase() === 'unit number') {
      continue;
    }
    if (!building && totalArea === 0 && listPrice === 0) {
      continue;
    }

    const serialRaw = row[0];
    const serial =
      typeof serialRaw === 'number'
        ? serialRaw
        : parseCellString(serialRaw) || apartments.length + 1;

    const floorRaw = row[5];
    const floor =
      typeof floorRaw === 'number' ? floorRaw : parseCellString(floorRaw) || '-';

    const internalArea = parseNumeric(row[10]); // Column K
    const externalArea = parseNumeric(row[11]); // Column L
    const computedTotalArea = totalArea > 0 ? totalArea : internalArea + externalArea;
    const sqmPrice = parseNumeric(row[13]); // Column N
    const computedListPrice =
      listPrice > 0 ? listPrice : computedTotalArea * sqmPrice;

    apartments.push({
      serial,
      unitNumber,
      building: building || '-',
      block: parseCellString(row[3]) || '-',
      number: parseCellString(row[4]) || '-',
      floor,
      layout: parseCellString(row[6]) || 'Simplex',
      unitType: parseCellString(row[7]) || '-',
      subType: parseCellString(row[8]) || '-',
      view: parseCellString(row[9]) || '-',
      internalArea,
      externalArea,
      totalArea: computedTotalArea,
      sqmPrice,
      listPrice: computedListPrice,
    });
  }

  if (apartments.length === 0) {
    throw new Error(
      `"${targetSheetName}" vərəqinin 7-ci sətrindən etibarən uyğun mənzil məlumatı tapılmadı.`
    );
  }

  return {
    apartments,
    sheetName: targetSheetName,
    totalRowsScanned: Math.max(0, rawRows.length - startIndex),
  };
}

export function exportApartmentsAsJson(apartments: Apartment[]): void {
  const jsonString = JSON.stringify(apartments, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'reportage_heights_apartments.json';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
