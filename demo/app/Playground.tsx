'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { DateTimePicker, DateTimeField } from 'modern-rdp-pro';
import type { PickerMode, RangePresetId } from 'modern-rdp-pro';

type ComponentType = 'inline' | 'field';
type Theme = 'light' | 'dark';
type Locale = 'tr-TR' | 'en-US';

const UI = {
  'tr-TR': {
    playgroundTitle: 'Canlı Playground',
    playgroundDesc: 'Parametreleri değiştirerek pickerin nasıl oluştuğunu anında görün. Çoklu tarih için Multi; aralık için Range seçin.',
    reset: 'Sıfırla',
    preview: 'Önizleme',
    code: 'Kod',
    selected: 'Seçilen:',
    type: 'Tür',
    mode: 'Mod',
    theme: 'Tema',
    months: 'Aylar',
    behavior: 'Davranış',
    inline: 'Gömülü',
    field: 'Form alanı',
    date: 'Tarih',
    time: 'Saat',
    datetime: 'Tarih + Saat',
    multi: 'Çoklu',
    range: 'Aralık',
    datetimerange: 'Aralık + Saat',
    light: 'Açık',
    dark: 'Koyu',
    oneMonth: '1 Ay',
    twoMonths: '2 Ay',
    showWeekNumbers: 'Hafta numaraları',
    showTodayButton: 'Bugün butonu',
    showNowButton: 'Şimdi butonu',
    showActionButtons: 'Onay butonları',
    showClearButton: 'Temizle butonu',
    iconActionButtons: 'İkon butonlar',
    showSelectionPreview: 'Seçim önizlemesi',
    autoTabSwitch: 'Otomatik sekme',
    showPresets: 'Hazır aralıklar',
    showAMPM: 'AM/PM göster',
    is24Hour: '24 saat',
    weekStartsOn: 'Hafta başlangıcı',
    minuteStep: 'Dakika adımı',
    minTime: 'Min. saat',
    maxTime: 'Maks. saat',
    disabledHour: 'Kapali saat',
    addDisabledHour: 'Saat ekle',
    disabledTime: 'Kapali saat-dakika',
    addDisabledTime: 'Zaman ekle',
    defaultPreset: 'Varsayılan aralık',
    monday: 'Pazartesi',
    sunday: 'Pazar',
    limits: 'Sınırlar',
    customStyle: 'Özel stil',
    customStylesActive: 'Özel stil aktif',
    colorPicker: 'Renk seçici',
    minDate: 'Min. tarih',
    maxDate: 'Maks. tarih',
    saturdayOff: 'Cumartesi kapalı',
    sundayOff: 'Pazar kapalı',
    disabledDate: 'Kapalı tarih',
    addDisabledDate: 'Ekle',
    primaryColor: 'Ana renk',
    borderRadius: 'Köşe yuvarlaklığı',
  },
  'en-US': {
    playgroundTitle: 'Live Playground',
    playgroundDesc: 'Tweak parameters to see how the picker updates instantly. Choose Multi for multiple dates, Range for date ranges.',
    reset: 'Reset',
    preview: 'Preview',
    code: 'Code',
    selected: 'Selected:',
    type: 'Type',
    mode: 'Mode',
    theme: 'Theme',
    months: 'Months',
    behavior: 'Behavior',
    inline: 'Inline',
    field: 'Form field',
    date: 'Date',
    time: 'Time',
    datetime: 'Date + Time',
    multi: 'Multi',
    range: 'Range',
    datetimerange: 'Range + Time',
    light: 'Light',
    dark: 'Dark',
    oneMonth: '1 Month',
    twoMonths: '2 Months',
    showWeekNumbers: 'Week numbers',
    showTodayButton: 'Today button',
    showNowButton: 'Now button',
    showActionButtons: 'Action buttons',
    showClearButton: 'Clear button',
    iconActionButtons: 'Icon buttons',
    showSelectionPreview: 'Selection preview',
    autoTabSwitch: 'Auto tab switch',
    showPresets: 'Quick ranges',
    showAMPM: 'Show AM/PM',
    is24Hour: '24-hour',
    weekStartsOn: 'Week starts on',
    minuteStep: 'Minute step',
    minTime: 'Min time',
    maxTime: 'Max time',
    disabledHour: 'Blocked hour',
    addDisabledHour: 'Add hour',
    disabledTime: 'Blocked time',
    addDisabledTime: 'Add time',
    defaultPreset: 'Default range',
    monday: 'Monday',
    sunday: 'Sunday',
    limits: 'Limits',
    customStyle: 'Custom style',
    customStylesActive: 'Custom styles on',
    colorPicker: 'Color picker',
    minDate: 'Min date',
    maxDate: 'Max date',
    saturdayOff: 'Saturday off',
    sundayOff: 'Sunday off',
    disabledDate: 'Blocked date',
    addDisabledDate: 'Add',
    primaryColor: 'Primary color',
    borderRadius: 'Border radius',
  },
} as const;

interface PlaygroundConfig {
  componentType: ComponentType;
  mode: PickerMode;
  locale: Locale;
  theme: Theme;
  showWeekNumbers: boolean;
  showTodayButton: boolean;
  showNowButton: boolean;
  showActionButtons: boolean;
  showClearButton: boolean;
  iconActionButtons: boolean;
  showSelectionPreview: boolean;
  showPresets: boolean;
  defaultPreset: RangePresetId;
  numberOfMonths: 1 | 2;
  autoTabSwitch: boolean;
  showAMPM: boolean;
  is24Hour: boolean;
  minuteStep: number;
  minTime: string;
  maxTime: string;
  weekStartsOn: 0 | 1;
  closeOnSelect: boolean;
  label: string;
  placeholder: string;
  required: boolean;
  disabled: boolean;
  minDate: string;
  maxDate: string;
  disabledSunday: boolean;
  disabledSaturday: boolean;
  /** YYYY-MM-DD listesi — disabledDates */
  disabledDates: string[];
  /** 0-23 listesi — disabledHours */
  disabledHours: number[];
  /** HH:mm listesi — disabledTimes */
  disabledTimes: string[];
  useCustomStyles: boolean;
  primaryColor: string;
  borderRadius: string;
}

const DEFAULT_CONFIG: PlaygroundConfig = {
  componentType: 'inline',
  mode: 'date',
  locale: 'tr-TR',
  theme: 'light',
  showWeekNumbers: false,
  showTodayButton: false,
  showNowButton: false,
  showActionButtons: false,
  showClearButton: false,
  iconActionButtons: false,
  showSelectionPreview: true,
  showPresets: false,
  defaultPreset: 'today',
  numberOfMonths: 1,
  autoTabSwitch: true,
  showAMPM: true,
  is24Hour: false,
  minuteStep: 1,
  minTime: '',
  maxTime: '',
  weekStartsOn: 1,
  closeOnSelect: false,
  label: 'Tarih',
  placeholder: 'Tarih seçin',
  required: false,
  disabled: false,
  minDate: '',
  maxDate: '',
  disabledSunday: false,
  disabledSaturday: false,
  disabledDates: [],
  disabledHours: [],
  disabledTimes: [],
  useCustomStyles: false,
  primaryColor: '#007aff',
  borderRadius: '12px',
};

const DEFAULT_PRESET_OPTIONS: { value: RangePresetId; labelKey: 'today' | 'yesterday' | 'thisWeek' | 'lastWeek' | 'thisMonth' | 'thisYear' | 'lastYear' | 'custom' }[] = [
  { value: 'today', labelKey: 'today' },
  { value: 'yesterday', labelKey: 'yesterday' },
  { value: 'thisWeek', labelKey: 'thisWeek' },
  { value: 'lastWeek', labelKey: 'lastWeek' },
  { value: 'thisMonth', labelKey: 'thisMonth' },
  { value: 'thisYear', labelKey: 'thisYear' },
  { value: 'lastYear', labelKey: 'lastYear' },
  { value: 'custom', labelKey: 'custom' },
];

const PRESET_LABELS: Record<Locale, Record<(typeof DEFAULT_PRESET_OPTIONS)[number]['labelKey'], string>> = {
  'tr-TR': {
    today: 'Bugün',
    yesterday: 'Dün',
    thisWeek: 'Bu Hafta',
    lastWeek: 'Geçen Hafta',
    thisMonth: 'Bu Ay',
    thisYear: 'Bu Yıl',
    lastYear: 'Geçen Yıl',
    custom: 'Özel Tarih',
  },
  'en-US': {
    today: 'Today',
    yesterday: 'Yesterday',
    thisWeek: 'This Week',
    lastWeek: 'Last Week',
    thisMonth: 'This Month',
    thisYear: 'This Year',
    lastYear: 'Last Year',
    custom: 'Custom Date',
  },
};

function formatValue(val: Date | Date[] | null, locale: string, mode?: PickerMode): string {
  if (!val) return '—';
  if (Array.isArray(val)) {
    if (mode === 'multi' || (val.length !== 2 && mode !== 'range' && mode !== 'datetimerange')) {
      return val.map((d) => d.toLocaleDateString(locale)).join(', ');
    }
    return `${val[0].toLocaleString(locale)} → ${val[1].toLocaleString(locale)}`;
  }
  return val.toLocaleString(locale);
}

function formatInputDisplay(
  val: Date | Date[] | null,
  locale: string,
  mode: PickerMode,
): string {
  if (!val) return '';
  if (Array.isArray(val)) {
    if (mode === 'multi') {
      return val.map((d) => d.toLocaleDateString(locale)).join(', ');
    }
    if (mode === 'datetimerange') {
      return `${val[0].toLocaleString(locale)} - ${val[1].toLocaleString(locale)}`;
    }
    return `${val[0].toLocaleDateString(locale)} - ${val[1].toLocaleDateString(locale)}`;
  }
  if (mode === 'time') {
    return val.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  }
  if (mode === 'date' || mode === 'multi') {
    return val.toLocaleDateString(locale);
  }
  return val.toLocaleString(locale);
}

function parseDateInput(value: string): Date | undefined {
  if (!value) return undefined;
  const d = new Date(`${value}T00:00:00`);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

function parseTimeInput(value: string): Date | undefined {
  if (!value) return undefined;
  const [h, m] = value.split(':').map(Number);
  if (
    Number.isNaN(h)
    || Number.isNaN(m)
    || h < 0
    || h > 23
    || m < 0
    || m > 59
  ) {
    return undefined;
  }
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
}

function parseDisabledDates(isoDates: string[]): Date[] | undefined {
  if (isoDates.length === 0) return undefined;
  const dates = isoDates
    .map((iso) => parseDateInput(iso))
    .filter((d): d is Date => !!d);
  return dates.length > 0 ? dates : undefined;
}

function parseDisabledTimes(timeValues: string[]): Date[] | undefined {
  if (timeValues.length === 0) return undefined;
  const times = timeValues
    .map((value) => parseTimeInput(value))
    .filter((d): d is Date => !!d);
  return times.length > 0 ? times : undefined;
}

function buildDisabledDays(config: PlaygroundConfig): number[] | undefined {
  const days: number[] = [];
  if (config.disabledSunday) days.push(0);
  if (config.disabledSaturday) days.push(6);
  return days.length > 0 ? days : undefined;
}

function isRangeLike(mode: PickerMode): boolean {
  return mode === 'range' || mode === 'datetimerange';
}

function labelForMode(mode: PickerMode, locale: Locale): { label: string; placeholder: string } {
  if (locale === 'tr-TR') {
    if (mode === 'datetimerange') return { label: 'Tarih-Saat Aralığı', placeholder: 'Başlangıç - Bitiş' };
    if (mode === 'range') return { label: 'Tarih Aralığı', placeholder: 'Başlangıç - Bitiş' };
    if (mode === 'multi') return { label: 'Çoklu Tarih', placeholder: 'Tarih seçin (Ctrl)' };
    if (mode === 'date') return { label: 'Tarih', placeholder: 'Tarih seçin' };
    if (mode === 'time') return { label: 'Saat', placeholder: 'Saat seçin' };
    return { label: 'Tarih Seçimi', placeholder: 'Tarih ve saat seçin' };
  }
  if (mode === 'datetimerange') return { label: 'Date-Time Range', placeholder: 'Start - End' };
  if (mode === 'range') return { label: 'Date Range', placeholder: 'Start - End' };
  if (mode === 'multi') return { label: 'Multiple Dates', placeholder: 'Select dates (Ctrl)' };
  if (mode === 'date') return { label: 'Date', placeholder: 'Select date' };
  if (mode === 'time') return { label: 'Time', placeholder: 'Select time' };
  return { label: 'Date & Time', placeholder: 'Select date & time' };
}

function buildCodeSnippet(config: PlaygroundConfig): string {
  const lines: string[] = [];
  const Component = config.componentType === 'field' ? 'DateTimeField' : 'DateTimePicker';

  lines.push(`<${Component}`);

  if (config.componentType === 'field') {
    lines.push(`  label="${config.label}"`);
    lines.push(`  placeholder="${config.placeholder}"`);
    if (config.required) lines.push('  required');
    if (config.disabled) lines.push('  disabled');
    if (!config.closeOnSelect) lines.push('  closeOnSelect={false}');
  }

  lines.push(`  mode="${config.mode}"`);
  lines.push(`  locale="${config.locale}"`);
  if (config.theme !== 'light') lines.push(`  theme="${config.theme}"`);
  if (config.showWeekNumbers) lines.push('  showWeekNumbers');
  if (
    (config.mode === 'date' || config.mode === 'datetime' || config.mode === 'multi')
    && config.showTodayButton
  ) {
    lines.push('  showTodayButton');
  }
  if (
    (config.mode === 'time' || config.mode === 'datetime' || config.mode === 'datetimerange')
    && config.showNowButton
  ) {
    lines.push('  showNowButton');
  }
  if (config.showActionButtons) lines.push('  showActionButtons');
  if (config.showClearButton) lines.push('  showClearButton');
  if (
    config.iconActionButtons
    && (config.showActionButtons || config.showClearButton)
  ) {
    lines.push('  iconActionButtons');
  }
  if (!config.showSelectionPreview) lines.push('  showSelectionPreview={false}');
  if (isRangeLike(config.mode) && config.showPresets) {
    lines.push('  showPresets');
    if (config.defaultPreset !== 'today') {
      lines.push(`  defaultPreset="${config.defaultPreset}"`);
    }
  }
  if (isRangeLike(config.mode) && config.numberOfMonths === 2) {
    lines.push('  numberOfMonths={2}');
  }
  if (!config.autoTabSwitch && (config.mode === 'datetime' || config.mode === 'datetimerange')) {
    lines.push('  autoTabSwitch={false}');
  }
  if (config.mode === 'time' || config.mode === 'datetime' || config.mode === 'datetimerange') {
    if (!config.is24Hour && !config.showAMPM) lines.push('  showAMPM={false}');
    if (config.is24Hour) lines.push('  is24Hour');
    if (config.minuteStep !== 1) lines.push(`  minuteStep={${config.minuteStep}}`);
    if (config.minTime) lines.push(`  minTime={new Date('1970-01-01T${config.minTime}:00')}`);
    if (config.maxTime) lines.push(`  maxTime={new Date('1970-01-01T${config.maxTime}:00')}`);
    if (config.disabledHours.length > 0) {
      lines.push(`  disabledHours={[${config.disabledHours.join(', ')}]}`);
    }
    if (config.disabledTimes.length > 0) {
      const list = config.disabledTimes.map((t) => `new Date('1970-01-01T${t}:00')`).join(', ');
      lines.push(`  disabledTimes={[${list}]}`);
    }
  }
  if (config.weekStartsOn === 0) lines.push('  weekStartsOn={0}');

  const disabledDays = buildDisabledDays(config);
  if (disabledDays) lines.push(`  disabledDaysOfWeek={[${disabledDays.join(', ')}]}`);
  if (config.disabledDates.length > 0) {
    const list = config.disabledDates.map((d) => `new Date('${d}')`).join(', ');
    lines.push(`  disabledDates={[${list}]}`);
  }
  if (config.minDate) lines.push(`  minDate={new Date('${config.minDate}')}`);
  if (config.maxDate) lines.push(`  maxDate={new Date('${config.maxDate}')}`);

  if (config.useCustomStyles) {
    lines.push('  customStyles={{');
    lines.push(`    primaryColor: '${config.primaryColor}',`);
    lines.push(`    borderRadius: '${config.borderRadius}',`);
    lines.push('  }}');
  }

  lines.push('  onChange={(val) => console.log(val)}');
  lines.push('/>');

  return lines.join('\n');
}

function IconBtn({
  label,
  title,
  active,
  onClick,
  children,
}: {
  label: string;
  title?: string;
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`pg-icon-btn${active ? ' active' : ''}`}
      title={title ?? label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
    >
      {children}
      <span className="pg-icon-btn-label">{label}</span>
    </button>
  );
}

function IconGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="pg-icon-group">
      <span className="pg-icon-group-title">{title}</span>
      <div className="pg-icon-group-btns">{children}</div>
    </div>
  );
}

const IconInline = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 9h18" />
    <path d="M8 14h3M13 14h3M8 17h8" />
  </svg>
);

const IconField = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="8" width="18" height="8" rx="2" />
    <path d="M7 12h6" />
  </svg>
);

const IconDate = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

const IconTime = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const IconDateTime = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="2" y="4" width="12" height="12" rx="2" />
    <path d="M10 2v3M6 2v3M2 9h12" />
    <circle cx="17" cy="16" r="5" />
    <path d="M17 14v2l1.5 1" />
  </svg>
);

const IconMulti = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
    <circle cx="8" cy="15" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="12" cy="15" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="16" cy="15" r="1.5" fill="currentColor" stroke="none" />
  </svg>
);

const IconRange = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M8 3v4M16 3v4M3 11h18" />
    <path d="M8 15h8" />
  </svg>
);

const IconDateTimeRange = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="2" y="4" width="12" height="12" rx="2" />
    <path d="M10 2v3M6 2v3M2 9h12" />
    <path d="M6 13h4" />
    <circle cx="18" cy="17" r="4" />
    <path d="M18 15v2l1.2 1" />
  </svg>
);

const IconSun = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
);

const IconMoon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M21 14.5A8.5 8.5 0 1 1 9.5 3a7 7 0 0 0 11.5 11.5z" />
  </svg>
);

const IconOneMonth = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <path d="M4 9h16" />
    <path d="M9 4v5" />
  </svg>
);

const IconTwoMonths = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="2" y="5" width="9" height="14" rx="1.5" />
    <rect x="13" y="5" width="9" height="14" rx="1.5" />
    <path d="M2 9h9M13 9h9" />
  </svg>
);

export function Playground({ locale }: { locale: Locale }) {
  const [config, setConfig] = useState<PlaygroundConfig>(() => ({
    ...DEFAULT_CONFIG,
    locale,
    ...labelForMode(DEFAULT_CONFIG.mode, locale),
  }));
  const [value, setValue] = useState<Date | Date[] | null>(null);
  const [showCode, setShowCode] = useState(false);
  const [inlinePickerNonce, setInlinePickerNonce] = useState(0);
  const [disabledDateDraft, setDisabledDateDraft] = useState('');
  const [disabledHourDraft, setDisabledHourDraft] = useState('');
  const [disabledTimeDraft, setDisabledTimeDraft] = useState('');

  const patch = (partial: Partial<PlaygroundConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
  };

  const addDisabledDate = () => {
    if (!disabledDateDraft) return;
    if (config.disabledDates.includes(disabledDateDraft)) {
      setDisabledDateDraft('');
      return;
    }
    patch({ disabledDates: [...config.disabledDates, disabledDateDraft].sort() });
    setDisabledDateDraft('');
  };

  const removeDisabledDate = (iso: string) => {
    patch({ disabledDates: config.disabledDates.filter((d) => d !== iso) });
  };

  const addDisabledHour = () => {
    if (disabledHourDraft === '') return;
    const hour = Number(disabledHourDraft);
    if (Number.isNaN(hour) || hour < 0 || hour > 23) return;
    if (config.disabledHours.includes(hour)) {
      setDisabledHourDraft('');
      return;
    }
    patch({ disabledHours: [...config.disabledHours, hour].sort((a, b) => a - b) });
    setDisabledHourDraft('');
  };

  const removeDisabledHour = (hour: number) => {
    patch({ disabledHours: config.disabledHours.filter((h) => h !== hour) });
  };

  const addDisabledTime = () => {
    if (!disabledTimeDraft) return;
    if (config.disabledTimes.includes(disabledTimeDraft)) {
      setDisabledTimeDraft('');
      return;
    }
    patch({ disabledTimes: [...config.disabledTimes, disabledTimeDraft].sort() });
    setDisabledTimeDraft('');
  };

  const removeDisabledTime = (time: string) => {
    patch({ disabledTimes: config.disabledTimes.filter((t) => t !== time) });
  };

  // Ust bardaki picker dili ile senkronize et
  useEffect(() => {
    setConfig((prev) => {
      const fieldTexts = labelForMode(prev.mode, locale);
      return {
        ...prev,
        locale,
        label: fieldTexts.label,
        placeholder: fieldTexts.placeholder,
      };
    });
  }, [locale]);

  const handleModeChange = (mode: PickerMode) => {
    const fieldTexts = labelForMode(mode, config.locale);
    setValue(null);
    setConfig((prev) => ({
      ...prev,
      mode,
      label: fieldTexts.label,
      placeholder: fieldTexts.placeholder,
      // Range / datetime range secilince hazir araliklari varsayilan ac
      showPresets: isRangeLike(mode) ? true : prev.showPresets,
      showWeekNumbers: mode === 'time' ? false : prev.showWeekNumbers,
    }));
  };

  // Yalnizca yapiyi degistiren secimlerde remount et (ay navigasyonunu sifirlamasin)
  const pickerKey = useMemo(
    () =>
      [
        config.componentType,
        config.mode,
        config.showPresets,
        config.numberOfMonths,
      ].join('|'),
    [config.componentType, config.mode, config.showPresets, config.numberOfMonths],
  );

  const sharedProps = {
    mode: config.mode,
    locale: config.locale,
    theme: config.theme,
    showWeekNumbers: config.showWeekNumbers,
    showTodayButton:
      config.mode === 'date' || config.mode === 'datetime' || config.mode === 'multi'
        ? config.showTodayButton
        : false,
    showNowButton:
      config.mode === 'time' || config.mode === 'datetime' || config.mode === 'datetimerange'
        ? config.showNowButton
        : false,
    showSelectionPreview: config.showSelectionPreview,
    showClearButton: config.showClearButton,
    iconActionButtons:
      config.iconActionButtons
      && (config.showActionButtons || config.showClearButton),
    showPresets: isRangeLike(config.mode) ? config.showPresets : false,
    defaultPreset: config.defaultPreset,
    numberOfMonths: isRangeLike(config.mode) ? config.numberOfMonths : 1,
    autoTabSwitch: config.autoTabSwitch,
    showAMPM: config.is24Hour ? false : config.showAMPM,
    is24Hour: config.is24Hour,
    minuteStep: config.minuteStep,
    minTime: parseTimeInput(config.minTime),
    maxTime: parseTimeInput(config.maxTime),
    weekStartsOn: config.weekStartsOn,
    minDate: parseDateInput(config.minDate),
    maxDate: parseDateInput(config.maxDate),
    disabledDaysOfWeek: buildDisabledDays(config),
    disabledDates: parseDisabledDates(config.disabledDates),
    disabledHours: config.disabledHours.length > 0 ? config.disabledHours : undefined,
    disabledTimes: parseDisabledTimes(config.disabledTimes),
    customStyles: config.useCustomStyles
      ? { primaryColor: config.primaryColor, borderRadius: config.borderRadius }
      : undefined,
    onChange: setValue,
    onConfirm: () => console.log('Onaylandı:', value),
    onCancel: () => console.log('İptal'),
  };

  const showActionButtons =
    config.showActionButtons || (config.componentType === 'field' && !config.closeOnSelect);

  const showTimeOptions =
    config.mode === 'time' || config.mode === 'datetime' || config.mode === 'datetimerange';
  const showDateOptions =
    config.mode === 'date' || config.mode === 'datetime' || config.mode === 'multi' || isRangeLike(config.mode);

  const codeSnippet = useMemo(() => buildCodeSnippet(config), [config]);
  const L = UI[locale];

  return (
    <section className="card playground">
      <h2>{L.playgroundTitle}</h2>
      <p className="desc">{L.playgroundDesc}</p>

      <div className="playground-grid">
        <div className="playground-preview-wrap">
          <div className="playground-preview-header">
            <span>{showCode ? L.code : L.preview}</span>
            <div className="pg-preview-header-actions">
              <button
                type="button"
                className="pg-reset-btn"
                onClick={() => {
                  setConfig({
                    ...DEFAULT_CONFIG,
                    locale,
                    ...labelForMode(DEFAULT_CONFIG.mode, locale),
                  });
                  setValue(null);
                  setDisabledDateDraft('');
                  setDisabledHourDraft('');
                  setDisabledTimeDraft('');
                }}
              >
                {L.reset}
              </button>
              <button
                type="button"
                className={`pg-code-btn${showCode ? ' active' : ''}`}
                onClick={() => setShowCode((v) => !v)}
                aria-pressed={showCode}
              >
                {showCode ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <rect x="3" y="4" width="18" height="16" rx="2" />
                      <path d="M3 9h18" />
                    </svg>
                    {L.preview}
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <polyline points="16 18 22 12 16 6" />
                      <polyline points="8 6 2 12 8 18" />
                    </svg>
                    {L.code}
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="pg-preview-toolbar" role="toolbar" aria-label={L.type}>
            <IconGroup title={L.type}>
              <IconBtn
                label={L.inline}
                title="DateTimePicker (inline)"
                active={config.componentType === 'inline'}
                onClick={() => patch({ componentType: 'inline' })}
              >
                <IconInline />
              </IconBtn>
              <IconBtn
                label={L.field}
                title="DateTimeField (form)"
                active={config.componentType === 'field'}
                onClick={() => patch({ componentType: 'field' })}
              >
                <IconField />
              </IconBtn>
            </IconGroup>

            <IconGroup title={L.mode}>
              <IconBtn
                label={L.date}
                title="mode=&quot;date&quot;"
                active={config.mode === 'date'}
                onClick={() => handleModeChange('date')}
              >
                <IconDate />
              </IconBtn>
              <IconBtn
                label={L.time}
                title="mode=&quot;time&quot;"
                active={config.mode === 'time'}
                onClick={() => handleModeChange('time')}
              >
                <IconTime />
              </IconBtn>
              <IconBtn
                label={L.datetime}
                title="mode=&quot;datetime&quot;"
                active={config.mode === 'datetime'}
                onClick={() => handleModeChange('datetime')}
              >
                <IconDateTime />
              </IconBtn>
              <IconBtn
                label={L.multi}
                title="mode=&quot;multi&quot; — Ctrl/Cmd"
                active={config.mode === 'multi'}
                onClick={() => handleModeChange('multi')}
              >
                <IconMulti />
              </IconBtn>
              <IconBtn
                label={L.range}
                title="mode=&quot;range&quot;"
                active={config.mode === 'range'}
                onClick={() => handleModeChange('range')}
              >
                <IconRange />
              </IconBtn>
              <IconBtn
                label={L.datetimerange}
                title="mode=&quot;datetimerange&quot;"
                active={config.mode === 'datetimerange'}
                onClick={() => handleModeChange('datetimerange')}
              >
                <IconDateTimeRange />
              </IconBtn>
            </IconGroup>

            <IconGroup title={L.theme}>
              <IconBtn
                label={L.light}
                title="theme=&quot;light&quot;"
                active={config.theme === 'light'}
                onClick={() => patch({ theme: 'light' })}
              >
                <IconSun />
              </IconBtn>
              <IconBtn
                label={L.dark}
                title="theme=&quot;dark&quot;"
                active={config.theme === 'dark'}
                onClick={() => patch({ theme: 'dark' })}
              >
                <IconMoon />
              </IconBtn>
            </IconGroup>

            {isRangeLike(config.mode) && (
              <IconGroup title={L.months}>
                <IconBtn
                  label={L.oneMonth}
                  title="numberOfMonths={1}"
                  active={config.numberOfMonths === 1}
                  onClick={() => patch({ numberOfMonths: 1 })}
                >
                  <IconOneMonth />
                </IconBtn>
                <IconBtn
                  label={L.twoMonths}
                  title="numberOfMonths={2}"
                  active={config.numberOfMonths === 2}
                  onClick={() => patch({ numberOfMonths: 2 })}
                >
                  <IconTwoMonths />
                </IconBtn>
              </IconGroup>
            )}

            <div className="pg-icon-group pg-style-dropdown-wrap">
              <span className="pg-icon-group-title">{L.customStyle}</span>
              <details className={`pg-style-dropdown${config.useCustomStyles ? ' active' : ''}`}>
                <summary>
                  {config.useCustomStyles ? L.customStylesActive : L.customStyle}
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </summary>
                <div className="pg-style-menu">
                  <label className="pg-check">
                    <input
                      type="checkbox"
                      checked={config.useCustomStyles}
                      onChange={(e) => patch({ useCustomStyles: e.target.checked })}
                    />
                    <span>{L.customStylesActive}</span>
                  </label>
                  {config.useCustomStyles && (
                    <>
                      <label className="pg-field">
                        <span>{L.primaryColor}</span>
                        <input
                          type="text"
                          value={config.primaryColor}
                          onChange={(e) => patch({ primaryColor: e.target.value })}
                        />
                      </label>
                      <label className="pg-field pg-color-field">
                        <span>{L.colorPicker}</span>
                        <input
                          type="color"
                          value={config.primaryColor}
                          onChange={(e) => patch({ primaryColor: e.target.value })}
                        />
                      </label>
                      <label className="pg-field">
                        <span>{L.borderRadius}</span>
                        <input
                          type="text"
                          value={config.borderRadius}
                          onChange={(e) => patch({ borderRadius: e.target.value })}
                        />
                      </label>
                    </>
                  )}
                </div>
              </details>
            </div>
          </div>

          <div className="pg-preview-toolbar pg-preview-toolbar--behavior" role="toolbar" aria-label={L.behavior}>
            <div className="pg-behavior-row">
              {showDateOptions && (
                <label className={`pg-chip${config.showWeekNumbers ? ' active' : ''}`} title="showWeekNumbers">
                  <input
                    type="checkbox"
                    checked={config.showWeekNumbers}
                    onChange={(e) => patch({ showWeekNumbers: e.target.checked })}
                  />
                  {L.showWeekNumbers}
                </label>
              )}
              {(config.mode === 'date' || config.mode === 'datetime' || config.mode === 'multi') && (
                <label className={`pg-chip${config.showTodayButton ? ' active' : ''}`} title="showTodayButton">
                  <input
                    type="checkbox"
                    checked={config.showTodayButton}
                    onChange={(e) => patch({ showTodayButton: e.target.checked })}
                  />
                  {L.showTodayButton}
                </label>
              )}
              {(config.mode === 'time' || config.mode === 'datetime' || config.mode === 'datetimerange') && (
                <label className={`pg-chip${config.showNowButton ? ' active' : ''}`} title="showNowButton">
                  <input
                    type="checkbox"
                    checked={config.showNowButton}
                    onChange={(e) => patch({ showNowButton: e.target.checked })}
                  />
                  {L.showNowButton}
                </label>
              )}
              <label className={`pg-chip${config.showActionButtons ? ' active' : ''}`} title="showActionButtons">
                <input
                  type="checkbox"
                  checked={config.showActionButtons}
                  onChange={(e) => patch({ showActionButtons: e.target.checked })}
                />
                {L.showActionButtons}
              </label>
              <label className={`pg-chip${config.showClearButton ? ' active' : ''}`} title="showClearButton">
                <input
                  type="checkbox"
                  checked={config.showClearButton}
                  onChange={(e) => patch({ showClearButton: e.target.checked })}
                />
                {L.showClearButton}
              </label>
              {(config.showActionButtons || config.showClearButton) && (
                <label className={`pg-chip${config.iconActionButtons ? ' active' : ''}`} title="iconActionButtons">
                  <input
                    type="checkbox"
                    checked={config.iconActionButtons}
                    onChange={(e) => patch({ iconActionButtons: e.target.checked })}
                  />
                  {L.iconActionButtons}
                </label>
              )}
              <label className={`pg-chip${config.showSelectionPreview ? ' active' : ''}`} title="showSelectionPreview">
                <input
                  type="checkbox"
                  checked={config.showSelectionPreview}
                  onChange={(e) => patch({ showSelectionPreview: e.target.checked })}
                />
                {L.showSelectionPreview}
              </label>
              {(config.mode === 'datetime' || config.mode === 'datetimerange') && (
                <label className={`pg-chip${config.autoTabSwitch ? ' active' : ''}`} title="autoTabSwitch">
                  <input
                    type="checkbox"
                    checked={config.autoTabSwitch}
                    onChange={(e) => patch({ autoTabSwitch: e.target.checked })}
                  />
                  {L.autoTabSwitch}
                </label>
              )}
              {isRangeLike(config.mode) && (
                <label className={`pg-chip${config.showPresets ? ' active' : ''}`} title="showPresets">
                  <input
                    type="checkbox"
                    checked={config.showPresets}
                    onChange={(e) => patch({ showPresets: e.target.checked })}
                  />
                  {L.showPresets}
                </label>
              )}
              {showTimeOptions && (
                <>
                  {!config.is24Hour && (
                    <label className={`pg-chip${config.showAMPM ? ' active' : ''}`} title="showAMPM">
                      <input
                        type="checkbox"
                        checked={config.showAMPM}
                        onChange={(e) => patch({ showAMPM: e.target.checked })}
                      />
                      {L.showAMPM}
                    </label>
                  )}
                  <label className={`pg-chip${config.is24Hour ? ' active' : ''}`} title="is24Hour">
                    <input
                      type="checkbox"
                      checked={config.is24Hour}
                      onChange={(e) => patch({ is24Hour: e.target.checked })}
                    />
                    {L.is24Hour}
                  </label>
                </>
              )}
            </div>

            <div className="pg-behavior-row">
              {showDateOptions && (
                <label className="pg-inline-select" title="weekStartsOn">
                  <span>{L.weekStartsOn}</span>
                  <select
                    value={config.weekStartsOn}
                    onChange={(e) => patch({ weekStartsOn: Number(e.target.value) as 0 | 1 })}
                  >
                    <option value={1}>{L.monday}</option>
                    <option value={0}>{L.sunday}</option>
                  </select>
                </label>
              )}
              {showTimeOptions && (
                <label className="pg-inline-select" title="minuteStep">
                  <span>{L.minuteStep}</span>
                  <select
                    value={config.minuteStep}
                    onChange={(e) => patch({ minuteStep: Number(e.target.value) })}
                  >
                    <option value={1}>1</option>
                    <option value={5}>5</option>
                    <option value={15}>15</option>
                    <option value={30}>30</option>
                  </select>
                </label>
              )}
              {showTimeOptions && (
                <label className="pg-inline-select" title="minTime">
                  <span>{L.minTime}</span>
                  <input
                    type="time"
                    value={config.minTime}
                    onChange={(e) => patch({ minTime: e.target.value })}
                  />
                </label>
              )}
              {showTimeOptions && (
                <label className="pg-inline-select" title="maxTime">
                  <span>{L.maxTime}</span>
                  <input
                    type="time"
                    value={config.maxTime}
                    onChange={(e) => patch({ maxTime: e.target.value })}
                  />
                </label>
              )}
              {isRangeLike(config.mode) && config.showPresets && (
                <label className="pg-inline-select" title="defaultPreset">
                  <span>{L.defaultPreset}</span>
                  <select
                    value={config.defaultPreset}
                    onChange={(e) => patch({ defaultPreset: e.target.value as RangePresetId })}
                  >
                    {DEFAULT_PRESET_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {PRESET_LABELS[locale][opt.labelKey]}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          </div>

          {showDateOptions && (
            <div className="pg-preview-toolbar pg-preview-toolbar--limits" role="toolbar" aria-label={L.limits}>
              <div className="pg-behavior-row">
                <label className="pg-inline-select" title="minDate">
                  <span>{L.minDate}</span>
                  <input
                    type="date"
                    value={config.minDate}
                    onChange={(e) => patch({ minDate: e.target.value })}
                  />
                </label>
                <label className="pg-inline-select" title="maxDate">
                  <span>{L.maxDate}</span>
                  <input
                    type="date"
                    value={config.maxDate}
                    onChange={(e) => patch({ maxDate: e.target.value })}
                  />
                </label>
                <label className={`pg-chip${config.disabledSaturday ? ' active' : ''}`} title="disabledDaysOfWeek includes 6">
                  <input
                    type="checkbox"
                    checked={config.disabledSaturday}
                    onChange={(e) => patch({ disabledSaturday: e.target.checked })}
                  />
                  {L.saturdayOff}
                </label>
                <label className={`pg-chip${config.disabledSunday ? ' active' : ''}`} title="disabledDaysOfWeek includes 0">
                  <input
                    type="checkbox"
                    checked={config.disabledSunday}
                    onChange={(e) => patch({ disabledSunday: e.target.checked })}
                  />
                  {L.sundayOff}
                </label>
              </div>
              <div className="pg-behavior-row pg-behavior-row--dates">
                <label className="pg-inline-select" title="disabledDates">
                  <span>{L.disabledDate}</span>
                  <input
                    type="date"
                    value={disabledDateDraft}
                    onChange={(e) => setDisabledDateDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addDisabledDate();
                      }
                    }}
                  />
                </label>
                <button
                  type="button"
                  className="pg-add-date-btn"
                  onClick={addDisabledDate}
                  disabled={!disabledDateDraft}
                  title="disabledDates"
                >
                  {L.addDisabledDate}
                </button>
                {config.disabledDates.map((iso) => {
                  const d = parseDateInput(iso);
                  const label = d
                    ? d.toLocaleDateString(config.locale, {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : iso;
                  return (
                    <button
                      key={iso}
                      type="button"
                      className="pg-chip pg-chip--tag active"
                      title={locale === 'tr-TR' ? `${iso} — kaldır` : `${iso} — remove`}
                      onClick={() => removeDisabledDate(iso)}
                    >
                      {label}
                      <span className="pg-chip-remove" aria-hidden>×</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {showTimeOptions && (
            <div className="pg-preview-toolbar pg-preview-toolbar--limits" role="toolbar" aria-label={L.limits}>
              <div className="pg-behavior-row pg-behavior-row--dates">
                <label className="pg-inline-select" title="disabledHours">
                  <span>{L.disabledHour}</span>
                  <select
                    value={disabledHourDraft}
                    onChange={(e) => setDisabledHourDraft(e.target.value)}
                  >
                    <option value="">--</option>
                    {Array.from({ length: 24 }, (_, h) => (
                      <option key={h} value={h}>
                        {h.toString().padStart(2, '0')}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  className="pg-add-date-btn"
                  onClick={addDisabledHour}
                  disabled={disabledHourDraft === ''}
                  title="disabledHours"
                >
                  {L.addDisabledHour}
                </button>
                {config.disabledHours.map((hour) => (
                  <button
                    key={hour}
                    type="button"
                    className="pg-chip pg-chip--tag active"
                    title={locale === 'tr-TR' ? `${hour} — kaldir` : `${hour} — remove`}
                    onClick={() => removeDisabledHour(hour)}
                  >
                    {hour.toString().padStart(2, '0')}
                    <span className="pg-chip-remove" aria-hidden>×</span>
                  </button>
                ))}
              </div>
              <div className="pg-behavior-row pg-behavior-row--dates">
                <label className="pg-inline-select" title="disabledTimes">
                  <span>{L.disabledTime}</span>
                  <input
                    type="time"
                    value={disabledTimeDraft}
                    onChange={(e) => setDisabledTimeDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addDisabledTime();
                      }
                    }}
                  />
                </label>
                <button
                  type="button"
                  className="pg-add-date-btn"
                  onClick={addDisabledTime}
                  disabled={!disabledTimeDraft}
                  title="disabledTimes"
                >
                  {L.addDisabledTime}
                </button>
                {config.disabledTimes.map((time) => (
                  <button
                    key={time}
                    type="button"
                    className="pg-chip pg-chip--tag active"
                    title={locale === 'tr-TR' ? `${time} — kaldir` : `${time} — remove`}
                    onClick={() => removeDisabledTime(time)}
                  >
                    {time}
                    <span className="pg-chip-remove" aria-hidden>×</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {showCode ? (
            <div className="playground-preview playground-preview--code">
              <pre className="playground-code playground-code--panel">{codeSnippet}</pre>
            </div>
          ) : (
            <>
              <div className="playground-preview" key={pickerKey}>
                {config.componentType === 'field' ? (
                  <div className="form-demo">
                    <DateTimeField
                      label={config.label}
                      placeholder={config.placeholder}
                      required={config.required}
                      disabled={config.disabled}
                      closeOnSelect={config.closeOnSelect}
                      showActionButtons={showActionButtons}
                      {...sharedProps}
                    />
                  </div>
                ) : (
                  <div className="picker-wrap picker-wrap--inline">
                    <div className={`rdp-field-container${config.theme === 'dark' ? ' rdp-dark' : ''}`}>
                      <label className="rdp-field-label">{config.label}</label>
                      <div className="rdp-input-wrapper">
                        <input
                          type="text"
                          readOnly
                          className={`rdp-input${config.showClearButton && value ? ' rdp-input--clearable' : ''}`}
                          placeholder={config.placeholder}
                          value={formatInputDisplay(value, config.locale, config.mode)}
                          tabIndex={-1}
                          aria-label={config.label}
                        />
                        {config.showClearButton && value && (
                          <button
                            type="button"
                            className="rdp-input-clear"
                            onClick={() => {
                              setValue(null);
                              setInlinePickerNonce((n) => n + 1);
                            }}
                            aria-label={locale === 'tr-TR' ? 'Temizle' : 'Clear'}
                            title={locale === 'tr-TR' ? 'Temizle' : 'Clear'}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                              <path d="M18 6L6 18M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                        <div className="rdp-input-icon" aria-hidden>
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                            <line x1="16" x2="16" y1="2" y2="6" />
                            <line x1="8" x2="8" y1="2" y2="6" />
                            <line x1="3" x2="21" y1="10" y2="10" />
                          </svg>
                        </div>
                      </div>
                    </div>
                    <DateTimePicker
                      key={`${pickerKey}|${inlinePickerNonce}`}
                      showActionButtons={showActionButtons}
                      {...sharedProps}
                    />
                  </div>
                )}
              </div>
              <div className="output">{L.selected} {formatValue(value, config.locale, config.mode)}</div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
