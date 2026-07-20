'use client';

import { useState } from 'react';
import { DateTimePicker, DateTimeField } from 'modern-rdp-pro';
import { examplesCopy, type Locale } from './i18n';

type PageTheme = 'light' | 'dark';

function formatValue(val: Date | Date[] | null, locale: string): string {
  if (!val) return '—';
  if (Array.isArray(val)) {
    const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };
    if (val.length === 2) {
      return `${val[0].toLocaleDateString(locale, opts)} → ${val[1].toLocaleDateString(locale, opts)}`;
    }
    return val.map((d) => d.toLocaleDateString(locale, opts)).join(', ');
  }
  return val.toLocaleString(locale);
}

interface ExamplesProps {
  pageTheme: PageTheme;
  locale: Locale;
}

export function Examples({ pageTheme, locale }: ExamplesProps) {
  const [inlineValue, setInlineValue] = useState<Date | Date[] | null>(null);
  const [fieldValue, setFieldValue] = useState<Date | Date[] | null>(null);
  const [dateValue, setDateValue] = useState<Date | Date[] | null>(null);
  const [rangeValue, setRangeValue] = useState<Date | Date[] | null>(null);
  const [presetRangeValue, setPresetRangeValue] = useState<Date | Date[] | null>(null);
  const [rangeFieldValue, setRangeFieldValue] = useState<Date | Date[] | null>(null);
  const [timeValue, setTimeValue] = useState<Date | Date[] | null>(null);

  const t = examplesCopy[locale];
  const pickerTheme = pageTheme;

  return (
    <div className="sections">
      <section className="card">
        <h2>{t.inlineTitle}</h2>
        <p className="desc">{t.inlineDesc}</p>
        <div className="picker-wrap">
          <DateTimePicker
            mode="datetime"
            theme={pickerTheme}
            locale={locale}
            showWeekNumbers
            showActionButtons
            onChange={setInlineValue}
            onConfirm={() => console.log('Confirmed:', inlineValue)}
            onCancel={() => console.log('Cancelled')}
          />
        </div>
        <div className="output">{t.selected} {formatValue(inlineValue, locale)}</div>
      </section>

      <section className="card">
        <h2>{t.fieldTitle}</h2>
        <p className="desc">{t.fieldDesc}</p>
        <div className="form-demo">
          <DateTimeField
            label={t.appointmentLabel}
            name="appointment"
            mode="datetime"
            theme={pickerTheme}
            locale={locale}
            showWeekNumbers
            closeOnSelect={false}
            showActionButtons
            required
            onChange={setFieldValue}
          />
        </div>
        <div className="output">{t.selected} {formatValue(fieldValue, locale)}</div>
      </section>

      <section className="card">
        <h2>{t.dateOnlyTitle}</h2>
        <p className="desc">{t.dateOnlyDesc}</p>
        <div className="picker-wrap">
          <DateTimePicker
            mode="date"
            theme={pickerTheme}
            locale={locale}
            showWeekNumbers
            onChange={setDateValue}
          />
        </div>
        <div className="output">{t.selected} {formatValue(dateValue, locale)}</div>
      </section>

      <section className="card">
        <h2>{t.rangeTitle}</h2>
        <p className="desc">{t.rangeDesc}</p>
        <div className="picker-wrap">
          <DateTimePicker
            mode="range"
            theme={pickerTheme}
            locale={locale}
            showWeekNumbers
            showSelectionPreview
            onChange={setRangeValue}
          />
        </div>
        <div className="output">{t.selected} {formatValue(rangeValue, locale)}</div>
      </section>

      <section className="card">
        <h2>{t.presetsTitle}</h2>
        <p className="desc">{t.presetsDesc}</p>
        <div className="picker-wrap">
          <DateTimePicker
            mode="range"
            theme={pickerTheme}
            locale={locale}
            showPresets
            numberOfMonths={2}
            showSelectionPreview
            onChange={setPresetRangeValue}
          />
        </div>
        <div className="output">{t.selected} {formatValue(presetRangeValue, locale)}</div>
      </section>

      <section className="card">
        <h2>{t.rangeFieldTitle}</h2>
        <p className="desc">{t.rangeFieldDesc}</p>
        <div className="form-demo">
          <DateTimeField
            label={t.rangeLabel}
            name="dateRange"
            mode="range"
            theme={pickerTheme}
            locale={locale}
            showPresets
            showWeekNumbers
            closeOnSelect={false}
            showActionButtons
            placeholder={t.rangePlaceholder}
            onChange={setRangeFieldValue}
          />
        </div>
        <div className="output">{t.selected} {formatValue(rangeFieldValue, locale)}</div>
      </section>

      <section className="card">
        <h2>{t.timeTitle}</h2>
        <p className="desc">{t.timeDesc}</p>
        <div className="picker-wrap">
          <DateTimePicker
            mode="time"
            theme={pickerTheme}
            locale={locale}
            onChange={setTimeValue}
          />
        </div>
        <div className="output">{t.selected} {formatValue(timeValue, locale)}</div>
      </section>

      <section className="card">
        <h2>{t.styleTitle}</h2>
        <p className="desc">{t.styleDesc}</p>
        <div className="picker-wrap">
          <DateTimePicker
            mode="datetime"
            locale={locale}
            showActionButtons
            customStyles={{
              primaryColor: '#6200ee',
              primaryHover: '#3700b3',
              backgroundColor: pageTheme === 'dark' ? '#1a1028' : '#f5f0ff',
              textColor: pageTheme === 'dark' ? '#e8e0f5' : '#1a1a1a',
              borderRadius: '16px',
              fontFamily: '"Segoe UI", Tahoma, sans-serif',
            }}
          />
        </div>
      </section>
    </div>
  );
}
