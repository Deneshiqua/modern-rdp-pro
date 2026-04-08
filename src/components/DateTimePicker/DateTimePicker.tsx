import React, { useState } from 'react';
import { DatePicker, DatePickerProps } from '../DatePicker/DatePicker';
import { TimePicker, TimePickerProps } from '../TimePicker/TimePicker';
import { useDateTime, UseDateTimeProps } from '../../hooks/useDateTime';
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
  onConfirm?: () => void;
  onCancel?: () => void;
  labels?: {
    date?: string;
    time?: string;
    selected?: string;
    confirm?: string;
    cancel?: string;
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
  onConfirm,
  onCancel,
  disabledDaysOfWeek,
  customStyles,
  ...props
}) => {
  const { value, handleDateSelect, handleTimeSelect } = useDateTime({ mode, initialValue, onChange });
  const [activeTab, setActiveTab] = useState<'date' | 'time'>('date');

  const selectedSingleDate = Array.isArray(value) ? value[0] : value;

  const defaultLabels = locale.startsWith('tr')
    ? { date: 'Tarih', time: 'Saat', selected: 'Seçilen:' }
    : { date: 'Date', time: 'Time', selected: 'Selected:' };

  const mergedLabels = { ...defaultLabels, ...labels };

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
      const value = customStyles[styleKey];
      if (value) {
        (inlineStyles as any)[varName] = value;
      }
    });
  }

  return (
    <div
      className={`rdp-container ${theme === 'dark' ? 'rdp-dark' : ''} ${className}`}
      style={inlineStyles}
    >
      {mode === 'datetime' && (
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

      {(mode === 'date' || mode === 'range' || (mode === 'datetime' && activeTab === 'date')) && (
        <DatePicker
          {...props}
          locale={locale}
          showWeekNumbers={showWeekNumbers}
          disabledDaysOfWeek={disabledDaysOfWeek}
          selectedDate={mode === 'range' ? value : selectedSingleDate}
          onDateChange={(d) => {
            handleDateSelect(d);
            if (mode === 'datetime' && autoTabSwitch) setActiveTab('time');
          }}
        />
      )}

      {(mode === 'time' || (mode === 'datetime' && activeTab === 'time')) && (
        <TimePicker
          {...props}
          locale={locale}
          showAMPM={showAMPM}
          selectedTime={selectedSingleDate}
          onTimeChange={handleTimeSelect}
        />
      )}

      {(showSelectionPreview || showActionButtons) && (
        <div className="rdp-actions">
          {showSelectionPreview && selectedSingleDate && (
            <span className="rdp-footer-value" style={{ marginRight: 'auto', fontSize: '12px', opacity: 0.8 }}>
              {mode === 'time'
                ? selectedSingleDate.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
                : selectedSingleDate.toLocaleString(locale)}
            </span>
          )}
          {showActionButtons && (
            <>
              <button
                type="button"
                className="rdp-action-btn rdp-action-btn-secondary"
                onClick={onCancel}
              >
                {mergedLabels.cancel || (locale.startsWith('tr') ? 'İptal' : 'Cancel')}
              </button>
              <button
                type="button"
                className="rdp-action-btn rdp-action-btn-primary"
                onClick={onConfirm}
              >
                {mergedLabels.confirm || (locale.startsWith('tr') ? 'Tamam' : 'OK')}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
