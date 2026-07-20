import { addDays, startOfDay } from './dateHelpers';
import { getMonthsInfo } from './formatters';

/** Relatif ve ozel tarih on ayarlari */
export type RelativeRangePreset =
  | 'today'
  | 'yesterday'
  | 'thisWeek'
  | 'lastWeek'
  | 'thisMonth'
  | 'thisYear'
  | 'lastYear'
  | 'custom';

/** Ay bazli on ayarlar (mevcut yil) */
export type MonthRangePreset =
  | 'january'
  | 'february'
  | 'march'
  | 'april'
  | 'may'
  | 'june'
  | 'july'
  | 'august'
  | 'september'
  | 'october'
  | 'november'
  | 'december';

export type RangePresetId = RelativeRangePreset | MonthRangePreset;

export interface RangePresetOption {
  id: RangePresetId;
  label: string;
}

/** Gorseldeki sira: 3 sutunlu grid, satir satir */
export const DEFAULT_RANGE_PRESETS: RangePresetId[] = [
  'today',
  'yesterday',
  'thisWeek',
  'lastWeek',
  'thisMonth',
  'thisYear',
  'lastYear',
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
  'custom',
];

const MONTH_PRESET_IDS: MonthRangePreset[] = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];

const RELATIVE_LABELS_TR: Record<RelativeRangePreset, string> = {
  today: 'Bugün',
  yesterday: 'Dün',
  thisWeek: 'Bu Hafta',
  lastWeek: 'Geçen Hafta',
  thisMonth: 'Bu Ay',
  thisYear: 'Bu Yıl',
  lastYear: 'Geçen Yıl',
  custom: 'Özel Tarih',
};

const RELATIVE_LABELS_EN: Record<RelativeRangePreset, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  thisWeek: 'This Week',
  lastWeek: 'Last Week',
  thisMonth: 'This Month',
  thisYear: 'This Year',
  lastYear: 'Last Year',
  custom: 'Custom Date',
};

const isMonthPreset = (id: RangePresetId): id is MonthRangePreset =>
  MONTH_PRESET_IDS.includes(id as MonthRangePreset);

const monthIndex = (id: MonthRangePreset): number => MONTH_PRESET_IDS.indexOf(id);

const startOfWeek = (date: Date, weekStartsOn: 0 | 1): Date => {
  const d = startOfDay(date);
  const day = d.getDay();
  const diff = weekStartsOn === 1 ? (day === 0 ? 6 : day - 1) : day;
  return addDays(d, -diff);
};

const endOfMonth = (year: number, month: number): Date =>
  startOfDay(new Date(year, month + 1, 0));

/**
 * Locale'e gore on ayar etiketlerini dondurur.
 * Ay isimleri Intl ile lokalize edilir.
 */
export const getRangePresetLabel = (
  id: RangePresetId,
  locale: string = 'en-US',
  customLabels?: Partial<Record<RangePresetId, string>>
): string => {
  if (customLabels?.[id]) return customLabels[id]!;

  if (isMonthPreset(id)) {
    return getMonthsInfo(locale, 'long')[monthIndex(id)];
  }

  const isTr = locale.toLowerCase().startsWith('tr');
  return (isTr ? RELATIVE_LABELS_TR : RELATIVE_LABELS_EN)[id];
};

export const getRangePresetOptions = (
  presetIds: RangePresetId[] = DEFAULT_RANGE_PRESETS,
  locale: string = 'en-US',
  customLabels?: Partial<Record<RangePresetId, string>>
): RangePresetOption[] =>
  presetIds.map((id) => ({
    id,
    label: getRangePresetLabel(id, locale, customLabels),
  }));

/**
 * Secilen on ayar icin [baslangic, bitis] tarih araligini hesaplar.
 * 'custom' icin null doner (takvim ile elle secim).
 */
export const getRangeForPreset = (
  preset: RangePresetId,
  options: { referenceDate?: Date; weekStartsOn?: 0 | 1 } = {}
): [Date, Date] | null => {
  if (preset === 'custom') return null;

  const ref = options.referenceDate ? startOfDay(options.referenceDate) : startOfDay(new Date());
  const weekStartsOn = options.weekStartsOn ?? 1;
  const year = ref.getFullYear();
  const month = ref.getMonth();

  if (isMonthPreset(preset)) {
    const m = monthIndex(preset);
    return [startOfDay(new Date(year, m, 1)), endOfMonth(year, m)];
  }

  switch (preset) {
    case 'today':
      return [ref, ref];
    case 'yesterday': {
      const y = addDays(ref, -1);
      return [y, y];
    }
    case 'thisWeek': {
      const start = startOfWeek(ref, weekStartsOn);
      return [start, ref];
    }
    case 'lastWeek': {
      const thisWeekStart = startOfWeek(ref, weekStartsOn);
      const lastWeekStart = addDays(thisWeekStart, -7);
      const lastWeekEnd = addDays(thisWeekStart, -1);
      return [lastWeekStart, lastWeekEnd];
    }
    case 'thisMonth':
      return [startOfDay(new Date(year, month, 1)), ref];
    case 'thisYear':
      return [startOfDay(new Date(year, 0, 1)), ref];
    case 'lastYear':
      return [startOfDay(new Date(year - 1, 0, 1)), endOfMonth(year - 1, 11)];
    default:
      return null;
  }
};
