import { DEFAULT_PRICE_LIST } from '../data/defaultPriceList';
import { PriceListDocument } from '../types/priceList';

const STORAGE_KEY = 'wuwer_service_price_list_v1';

export function savePriceListToLocalStorage(doc: PriceListDocument): void {
  try {
    const payload: PriceListDocument = {
      ...doc,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function loadPriceListFromLocalStorage(): PriceListDocument {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PRICE_LIST;
    return parseImportedPriceListJson(raw);
  } catch {
    return DEFAULT_PRICE_LIST;
  }
}

export function clearLocalStoragePriceList(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function parseImportedPriceListJson(rawText: string): PriceListDocument {
  const parsed = JSON.parse(rawText) as Partial<PriceListDocument>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Nieprawidłowy format pliku JSON.');
  }
  if (!Array.isArray(parsed.sections) || parsed.sections.length === 0) {
    throw new Error('Plik JSON nie zawiera tabeli stawek serwisowych (sections).');
  }

  return {
    schemaVersion: parsed.schemaVersion ?? 1,
    updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    company: {
      ...DEFAULT_PRICE_LIST.company,
      ...(parsed.company ?? {}),
    },
    header: {
      ...DEFAULT_PRICE_LIST.header,
      ...(parsed.header ?? {}),
    },
    sections: parsed.sections.map((sec, idx) => ({
      id: sec.id || `sec-${idx + 1}`,
      group: sec.group === 1 || sec.group === 2 ? sec.group : 2,
      title: sec.title ?? 'NOWA SEKCJA SERWISOWA',
      subtitle: sec.subtitle ?? '',
      mergeSundayCell: sec.mergeSundayCell ?? true,
      colHeaders: {
        hours: sec.colHeaders?.hours ?? 'Praca w godzinach',
        weekday: sec.colHeaders?.weekday ?? 'Poniedziałek - Piątek',
        saturday: sec.colHeaders?.saturday ?? 'Sobota',
        sunday: sec.colHeaders?.sunday ?? 'Niedziela i święta',
      },
      rows: Array.isArray(sec.rows)
        ? sec.rows.map((r, rIdx) => ({
            id: r.id || `row-${idx}-${rIdx}`,
            hours: r.hours ?? '08:00 – 16:00',
            weekdayRate: String(r.weekdayRate ?? '0'),
            saturdayRate: String(r.saturdayRate ?? '0'),
            sundayRate: String(r.sundayRate ?? '0'),
          }))
        : [],
    })),
    conditions: Array.isArray(parsed.conditions)
      ? parsed.conditions
      : DEFAULT_PRICE_LIST.conditions,
    signature: {
      ...DEFAULT_PRICE_LIST.signature,
      ...(parsed.signature ?? {}),
    },
  };
}

export function exportPriceListJson(doc: PriceListDocument): void {
  const payload: PriceListDocument = {
    ...doc,
    updatedAt: new Date().toISOString(),
  };
  const jsonString = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const slug = doc.header.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '');
  const a = document.createElement('a');
  a.href = url;
  a.download = `wuwer-${slug || 'cennik-serwisowy'}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function scaleRateString(raw: string, factor: number): string {
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  const usesComma = trimmed.includes(',');
  const normalized = trimmed.replace(/\s+/g, '').replace(',', '.');
  const num = Number(normalized);
  if (Number.isNaN(num)) return raw;

  const hasDecimal = normalized.includes('.');
  const scaled = num * factor;

  if (hasDecimal) {
    const decimals = normalized.split('.')[1]?.length ?? 1;
    const fixed = scaled.toFixed(Math.min(decimals, 2));
    return usesComma ? fixed.replace('.', ',') : fixed;
  }

  return String(Math.round(scaled));
}

export function applyPercentageToRates(
  doc: PriceListDocument,
  percentDelta: number,
  includeConditions: boolean
): PriceListDocument {
  const factor = 1 + percentDelta / 100;
  return {
    ...doc,
    sections: doc.sections.map((sec) => ({
      ...sec,
      rows: sec.rows.map((row) => ({
        ...row,
        weekdayRate: scaleRateString(row.weekdayRate, factor),
        saturdayRate: scaleRateString(row.saturdayRate, factor),
        sundayRate: scaleRateString(row.sundayRate, factor),
      })),
    })),
    conditions: includeConditions
      ? doc.conditions.map((cond) => ({
          ...cond,
          lines: cond.lines.map((line) =>
            line.hasRate
              ? { ...line, rate: scaleRateString(line.rate, factor) }
              : line
          ),
        }))
      : doc.conditions,
  };
}
