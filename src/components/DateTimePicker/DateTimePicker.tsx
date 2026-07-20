import React, { useEffect, useRef, useState } from 'react';
import { DatePicker, DatePickerProps } from '../DatePicker/DatePicker';
import { TimePicker, TimePickerProps } from '../TimePicker/TimePicker';
import {
  isMultiMode,
  isRangeMode,
  useDateTime,
  UseDateTimeProps,
  DateTimeValue,
} from '../../hooks/useDateTime';
import {
  DEFAULT_RANGE_PRESETS,
  getRangeForPreset,
  getRangePresetOptions,
  RangePresetId,
} from '../../utils/rangePresets';
import '../../styles/theme.css';

export interface DateTimePickerProps extends Omit<DatePickerProps, 'onChange' | 'value'>, Omit<TimePickerProps, 'onChange' | 'value'>, UseDateTimeProps {
  className?: string;
  locale?: string;
  showSelectionPreview?: boolean;
  autoTabSwitch?: boolean;
  showAMPM?: boolean;
  showWeekNumbers?: boolean;
  disabledDaysOfWeek?: number[];
  showActionButtons?: boolean;
  /** Secimi temizle butonunu goster */
  showClearButton?: boolean;
  /** Tarih modunda takvim altinda Bugun butonu */
  showTodayButton?: boolean;
  /** Saat modunda Simdi butonu */
  showNowButton?: boolean;
  /** Temizle / Iptal / Tamam butonlarini ikon olarak goster */
  iconActionButtons?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
  /** Temizle butonuna basildiginda (onChange(null) sonrasi) */
  onClear?: () => void;
  /** Range modunda yan yana gosterilecek ay sayisi (1 veya 2) */
  numberOfMonths?: 1 | 2;
  /** Range modunda hazir tarih araligi on ayarlarini goster */
  showPresets?: boolean;
  /** Gosterilecek on ayar listesi (varsayilan: goruldeki tam liste) */
  presets?: RangePresetId[];
  /** On ayar etiketlerini override et */
  presetLabels?: Partial<Record<RangePresetId, string>>;
  /** Baslangicta secili on ayar */
  defaultPreset?: RangePresetId;
  /** On ayar degistiginde cagrilir; custom icin range null olur */
  onPresetChange?: (preset: RangePresetId, range: [Date, Date] | null) => void;
  labels?: {
    date?: string;
    time?: string;
    selected?: string;
    confirm?: string;
    cancel?: string;
    clear?: string;
    today?: string;
    now?: string;
    startTime?: string;
    endTime?: string;
  };
  customStyles?: {
    primaryColor?: string;
    primaryHover?: string;
    backgroundColor?: string;
    textColor?: string;
    textMutedColor?: string;
    borderColor?: string;
    hoverBackgroundColor?: string;
    borderRadius?: string;
    fontFamily?: string;
  };
}

export const DateTimePicker: React.FC<DateTimePickerProps> = ({
  className = '',
  mode = 'datetime',
  initialValue,
  onChange,
  theme,
  locale = 'en-US',
  labels,
  showSelectionPreview = true,
  autoTabSwitch = true,
  showWeekNumbers = false,
  showAMPM = true,
  showActionButtons = false,
  showClearButton = false,
  showTodayButton = false,
  showNowButton = false,
  iconActionButtons = false,
  onConfirm,
  onCancel,
  onClear,
  disabledDaysOfWeek,
  customStyles,
  showPresets = false,
  numberOfMonths = 1,
  presets = DEFAULT_RANGE_PRESETS,
  presetLabels,
  defaultPreset = 'today',
  onPresetChange,
  weekStartsOn = 1,
  ...props
}) => {
  // Onay butonlari aciksa secim taslak kalir; Tamam ile onChange'e yazilir
  const commitOnConfirm = showActionButtons;
  const committedRef = useRef<DateTimeValue>(initialValue ?? null);

  const { value, handleDateSelect, handleTimeSelect, setValue } = useDateTime({
    mode,
    initialValue,
    onChange: commitOnConfirm ? undefined : onChange,
  });
  const [activeTab, setActiveTab] = useState<'date' | 'time'>('date');
  const [timeEndpoint, setTimeEndpoint] = useState<'start' | 'end'>('start');
  const rangeLike = isRangeMode(mode);
  const multiLike = isMultiMode(mode);
  const [activePreset, setActivePreset] = useState<RangePresetId>(() => {
    if (!(showPresets && rangeLike)) return 'custom';
    // Onay modunda otomatik bugun/preset uygulama; takvim acik baslasin
    if (commitOnConfirm) return 'custom';
    return defaultPreset;
  });

  const selectedSingleDate = Array.isArray(value) ? value[0] : value;
  const presetsEnabled = showPresets && rangeLike;
  const dualMonths = rangeLike && numberOfMonths === 2;
  const calendarSelectionMode = multiLike ? 'multi' : rangeLike ? 'range' : 'single';
  // Ozel Tarih: araliklar + takvim birlikte; diger on ayarlarda yalnizca liste
  const showCalendar = !presetsEnabled || activePreset === 'custom';
  const presetOptions = getRangePresetOptions(presets, locale, presetLabels);
  const showDateTimeTabs = mode === 'datetime' || mode === 'datetimerange';

  // showPresets yeni acildiginda default preset'i uygula (kullanici secimini ezme)
  const wasPresetsEnabled = useRef(presetsEnabled);
  useEffect(() => {
    const justEnabled = presetsEnabled && !wasPresetsEnabled.current;
    wasPresetsEnabled.current = presetsEnabled;
    if (justEnabled) {
      setActivePreset(commitOnConfirm ? 'custom' : defaultPreset);
    }
  }, [presetsEnabled, defaultPreset, commitOnConfirm]);

  const defaultLabels = locale.startsWith('tr')
    ? {
        date: 'Tarih',
        time: 'Saat',
        selected: 'Seçilen:',
        today: 'Bugün',
        now: 'Şimdi',
        startTime: 'Başlangıç',
        endTime: 'Bitiş',
      }
    : {
        date: 'Date',
        time: 'Time',
        selected: 'Selected:',
        today: 'Today',
        now: 'Now',
        startTime: 'Start',
        endTime: 'End',
      };

  const mergedLabels = { ...defaultLabels, ...labels };

  const emitChange = (next: DateTimeValue) => {
    if (!commitOnConfirm) onChange?.(next);
  };

  const applyPreset = (preset: RangePresetId) => {
    setActivePreset(preset);

    if (preset === 'custom') {
      onPresetChange?.(preset, null);
      return;
    }

    const range = getRangeForPreset(preset, { weekStartsOn });
    if (range) {
      let next: [Date, Date] = range;
      if (mode === 'datetimerange') {
        const start = new Date(range[0]);
        const end = new Date(range[1]);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 0, 0);
        next = [start, end];
      }
      setValue(next);
      emitChange(next);
      onPresetChange?.(preset, next);
    }
  };

  // Ilk acilista default preset'i uygula (custom / onay modu degilse)
  const didInitPreset = useRef(false);
  useEffect(() => {
    if (didInitPreset.current) return;
    didInitPreset.current = true;
    if (!presetsEnabled || defaultPreset === 'custom' || initialValue || commitOnConfirm) return;
    const range = getRangeForPreset(defaultPreset, { weekStartsOn });
    if (range) {
      let next: [Date, Date] = range;
      if (mode === 'datetimerange') {
        const start = new Date(range[0]);
        const end = new Date(range[1]);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 0, 0);
        next = [start, end];
      }
      setValue(next);
      onChange?.(next);
    }
  }, [presetsEnabled, defaultPreset, initialValue, weekStartsOn, setValue, onChange, mode, commitOnConfirm]);

  const hasValue = multiLike
    ? Array.isArray(value) && value.length > 0
    : rangeLike
      ? Array.isArray(value)
      : !!value;

  const handleClear = () => {
    setValue(null);
    committedRef.current = null;
    // Temizle her zaman degeri hemen sifirlar (onay beklemez)
    onChange?.(null);
    if (presetsEnabled) setActivePreset('custom');
    onClear?.();
  };

  const handleConfirmClick = () => {
    committedRef.current = value;
    onChange?.(value);
    onConfirm?.();
  };

  const handleCancelClick = () => {
    setValue(committedRef.current);
    onCancel?.();
  };

  const clearLabel = mergedLabels.clear || (locale.startsWith('tr') ? 'Temizle' : 'Clear');
  const cancelLabel = mergedLabels.cancel || (locale.startsWith('tr') ? 'İptal' : 'Cancel');
  const confirmLabel = mergedLabels.confirm || (locale.startsWith('tr') ? 'Tamam' : 'OK');
  const iconBtnClass = iconActionButtons ? ' rdp-action-btn--icon' : '';

  const IconClear = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
  const IconCancel = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
  const IconConfirm = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );

  const formatPreview = () => {
    if (mode === 'multi' && Array.isArray(value) && value.length > 0) {
      return value.map((d) => d.toLocaleDateString(locale)).join(', ');
    }
    if (mode === 'datetimerange' && Array.isArray(value) && value.length === 2) {
      return {
        start: value[0].toLocaleString(locale),
        end: value[1].toLocaleString(locale),
      };
    }
    if (mode === 'range' && Array.isArray(value) && value.length === 2) {
      return {
        start: value[0].toLocaleDateString(locale),
        end: value[1].toLocaleDateString(locale),
      };
    }
    if (mode === 'time' && selectedSingleDate) {
      return selectedSingleDate.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
    }
    if (selectedSingleDate) {
      return selectedSingleDate.toLocaleString(locale);
    }
    return '';
  };

  const showPreviewValue =
    showSelectionPreview &&
    (multiLike
      ? Array.isArray(value) && value.length > 0
      : rangeLike
        ? Array.isArray(value)
        : !!selectedSingleDate);

  const previewHasButtons = showActionButtons || showClearButton;
  const previewStacked = rangeLike && previewHasButtons && Array.isArray(value);
  const previewContent = formatPreview();

  const inlineStyles: React.CSSProperties = {};
  if (customStyles) {
    const styleMap: Record<string, keyof NonNullable<DateTimePickerProps['customStyles']>> = {
      '--rdp-primary-color': 'primaryColor',
      '--rdp-primary-hover': 'primaryHover',
      '--rdp-bg': 'backgroundColor',
      '--rdp-text-main': 'textColor',
      '--rdp-text-muted': 'textMutedColor',
      '--rdp-border': 'borderColor',
      '--rdp-hover-bg': 'hoverBackgroundColor',
      '--rdp-radius': 'borderRadius',
      '--rdp-font': 'fontFamily',
    };

    Object.entries(styleMap).forEach(([varName, styleKey]) => {
      const styleValue = customStyles[styleKey];
      if (styleValue) {
        (inlineStyles as React.CSSProperties & Record<string, string>)[varName] = styleValue;
      }
    });
  }

  const handleRangeDateChange = (d: Date | Date[]) => {
    handleDateSelect(d);

    if (mode === 'datetime' && autoTabSwitch) {
      setActiveTab('time');
      return;
    }

    // Datetime range: iki farkli gun secilince saat sekmesine gec
    if (
      mode === 'datetimerange'
      && autoTabSwitch
      && Array.isArray(d)
      && d.length === 2
      && d[0].getTime() !== d[1].getTime()
    ) {
      setActiveTab('time');
      setTimeEndpoint('start');
    }
  };

  const activeTimeValue =
    Array.isArray(value) && value.length === 2
      ? (timeEndpoint === 'start' ? value[0] : value[1])
      : selectedSingleDate;

  const datePicker = (
    <DatePicker
      {...props}
      className="rdp-nested-calendar"
      locale={locale}
      weekStartsOn={weekStartsOn}
      showWeekNumbers={showWeekNumbers}
      showTodayButton={
        showTodayButton && (mode === 'date' || mode === 'datetime' || mode === 'multi')
      }
      todayLabel={mergedLabels.today}
      numberOfMonths={dualMonths ? 2 : 1}
      disabledDaysOfWeek={disabledDaysOfWeek}
      selectionMode={calendarSelectionMode}
      selectedDate={rangeLike || multiLike ? value : selectedSingleDate}
      onDateChange={(d) => {
        if (presetsEnabled) setActivePreset('custom');
        handleRangeDateChange(d);
      }}
    />
  );

  return (
    <div
      className={`rdp-container ${theme === 'dark' ? 'rdp-dark' : ''} ${dualMonths ? 'rdp-dual' : ''} ${className}`}
      style={inlineStyles}
    >
      {showDateTimeTabs && (
        <div className="rdp-tabs">
          <button
            type="button"
            className="rdp-tab"
            data-active={activeTab === 'date'}
            onClick={() => setActiveTab('date')}
          >
            {mergedLabels.date}
          </button>
          <button
            type="button"
            className="rdp-tab"
            data-active={activeTab === 'time'}
            onClick={() => setActiveTab('time')}
          >
            {mergedLabels.time}
          </button>
        </div>
      )}

      {presetsEnabled && showCalendar && activeTab === 'date' ? (
        <div className="rdp-presets-layout">
          <div className="rdp-presets rdp-presets--side" role="listbox" aria-label="Date range presets">
            {presetOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                role="option"
                className="rdp-preset-btn"
                aria-selected={activePreset === option.id}
                data-active={activePreset === option.id}
                onClick={() => applyPreset(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
          {datePicker}
        </div>
      ) : (
        <>
          {presetsEnabled && activeTab === 'date' && (
            <div className="rdp-presets" role="listbox" aria-label="Date range presets">
              {presetOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  role="option"
                  className="rdp-preset-btn"
                  aria-selected={activePreset === option.id}
                  data-active={activePreset === option.id}
                  onClick={() => applyPreset(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}

          {showCalendar
            && (mode === 'date' || rangeLike || multiLike || mode === 'datetime')
            && (!showDateTimeTabs || activeTab === 'date')
            && datePicker}
        </>
      )}

      {(mode === 'time' || (showDateTimeTabs && activeTab === 'time')) && (
        <>
          {mode === 'datetimerange' && (
            <div className="rdp-tabs rdp-tabs--sub" role="tablist" aria-label={mergedLabels.time}>
              <button
                type="button"
                role="tab"
                className="rdp-tab"
                aria-selected={timeEndpoint === 'start'}
                data-active={timeEndpoint === 'start'}
                onClick={() => setTimeEndpoint('start')}
              >
                {mergedLabels.startTime}
              </button>
              <button
                type="button"
                role="tab"
                className="rdp-tab"
                aria-selected={timeEndpoint === 'end'}
                data-active={timeEndpoint === 'end'}
                onClick={() => setTimeEndpoint('end')}
              >
                {mergedLabels.endTime}
              </button>
            </div>
          )}
          <TimePicker
            key={mode === 'datetimerange' ? timeEndpoint : 'time'}
            {...props}
            locale={locale}
            showAMPM={showAMPM}
            showNowButton={
              showNowButton
              && (mode === 'time' || mode === 'datetime' || mode === 'datetimerange')
            }
            nowLabel={mergedLabels.now}
            selectedTime={activeTimeValue}
            onTimeChange={(t) => handleTimeSelect(t, timeEndpoint)}
          />
        </>
      )}

      {(showSelectionPreview || showActionButtons || showClearButton) && (
        <div className="rdp-actions">
          {showPreviewValue && (
            <span
              className={`rdp-footer-value${previewStacked ? ' rdp-footer-value--stacked' : ''}`}
            >
              {previewStacked && typeof previewContent === 'object' ? (
                <>
                  <span>{previewContent.start}</span>
                  <span>{previewContent.end}</span>
                </>
              ) : (
                typeof previewContent === 'object'
                  ? `${previewContent.start} - ${previewContent.end}`
                  : previewContent
              )}
            </span>
          )}
          {!showPreviewValue && <span style={{ marginRight: 'auto' }} aria-hidden />}
          {showClearButton && (
            <button
              type="button"
              className={`rdp-action-btn rdp-action-btn-secondary${iconBtnClass}`}
              onClick={handleClear}
              disabled={!hasValue}
              title={clearLabel}
              aria-label={clearLabel}
            >
              {iconActionButtons ? IconClear : clearLabel}
            </button>
          )}
          {showActionButtons && (
            <>
              <button
                type="button"
                className={`rdp-action-btn rdp-action-btn-secondary${iconBtnClass}`}
                onClick={handleCancelClick}
                title={cancelLabel}
                aria-label={cancelLabel}
              >
                {iconActionButtons ? IconCancel : cancelLabel}
              </button>
              <button
                type="button"
                className={`rdp-action-btn rdp-action-btn-primary${iconBtnClass}`}
                onClick={handleConfirmClick}
                title={confirmLabel}
                aria-label={confirmLabel}
              >
                {iconActionButtons ? IconConfirm : confirmLabel}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
