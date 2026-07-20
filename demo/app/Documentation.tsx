'use client';

import { docsCopy, getFieldPropRows, getPickerPropRows, type Locale } from './i18n';

function CodeBlock({ children }: { children: string }) {
  return <pre className="docs-code">{children}</pre>;
}

function PropTable({
  headers,
  rows,
}: {
  headers: { prop: string; type: string; default: string; desc: string };
  rows: { name: string; type: string; default?: string; desc: string }[];
}) {
  return (
    <div className="docs-table-wrap">
      <table className="docs-table">
        <thead>
          <tr>
            <th>{headers.prop}</th>
            <th>{headers.type}</th>
            <th>{headers.default}</th>
            <th>{headers.desc}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <td><code>{row.name}</code></td>
              <td><code>{row.type}</code></td>
              <td>{row.default ?? '—'}</td>
              <td>{row.desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Documentation({ locale }: { locale: Locale }) {
  const t = docsCopy[locale];
  const codeLocale = locale;

  return (
    <article className="docs">
      <nav className="docs-toc">
        <a href="#kurulum">{t.tocInstall}</a>
        <a href="#bilesenler">{t.tocComponents}</a>
        <a href="#modlar">{t.tocModes}</a>
        <a href="#props">{t.tocProps}</a>
        <a href="#tema">{t.tocTheme}</a>
        <a href="#form">{t.tocForm}</a>
        <a href="#range">{t.tocRange}</a>
        <a href="#css">{t.tocCss}</a>
      </nav>

      <section id="kurulum" className="docs-section card">
        <h2>{t.installTitle}</h2>
        <p>{t.installAdd}</p>
        <CodeBlock>{`npm install modern-rdp-pro`}</CodeBlock>
        <p>{t.installReq}</p>

        <h3>{t.installCssTitle}</h3>
        <p>{t.installCssDesc}</p>
        <CodeBlock>{`import 'modern-rdp-pro/theme.css';`}</CodeBlock>
      </section>

      <section id="bilesenler" className="docs-section card">
        <h2>{t.componentsTitle}</h2>

        <h3>DateTimePicker</h3>
        <p>{t.pickerDesc}</p>
        <CodeBlock>{`import { DateTimePicker } from 'modern-rdp-pro';

<DateTimePicker
  mode="datetime"
  locale="${codeLocale}"
  theme="light"
  showWeekNumbers
  onChange={(value) => console.log(value)}
/>`}</CodeBlock>

        <h3>DateTimeField</h3>
        <p>{t.fieldDesc}</p>
        <CodeBlock>{`import { DateTimeField } from 'modern-rdp-pro';

<DateTimeField
  label="${locale === 'tr-TR' ? 'Randevu Tarihi' : 'Appointment date'}"
  name="appointment"
  mode="datetime"
  locale="${codeLocale}"
  required
  closeOnSelect={false}
  showActionButtons
  showClearButton
  iconActionButtons
  onChange={(value) => console.log(value)}
/>`}</CodeBlock>
      </section>

      <section id="modlar" className="docs-section card">
        <h2>{t.modesTitle}</h2>
        <p>{t.modesIntro}</p>
        <ul className="docs-list">
          <li><code>date</code> — {t.modeDate}</li>
          <li><code>time</code> — {t.modeTime}</li>
          <li><code>datetime</code> — {t.modeDatetime}</li>
          <li><code>multi</code> — {t.modeMulti}</li>
          <li><code>range</code> — {t.modeRange}</li>
          <li><code>datetimerange</code> — {t.modeDatetimerange}</li>
        </ul>
        <p>{t.modesRangeNote}</p>
        <CodeBlock>{`<DateTimePicker
  mode="multi"
  locale="${codeLocale}"
  showClearButton
  onChange={(value) => console.log(value)}
/>`}</CodeBlock>
      </section>

      <section id="props" className="docs-section card">
        <h2>{t.propsTitle}</h2>
        <PropTable
          headers={{ prop: t.thProp, type: t.thType, default: t.thDefault, desc: t.thDesc }}
          rows={getPickerPropRows(locale)}
        />

        <h3>{t.fieldPropsTitle}</h3>
        <PropTable
          headers={{ prop: t.thProp, type: t.thType, default: t.thDefault, desc: t.thDesc }}
          rows={getFieldPropRows(locale)}
        />
      </section>

      <section id="tema" className="docs-section card">
        <h2>{t.themeTitle}</h2>

        <h3>{t.themeProp}</h3>
        <CodeBlock>{`<DateTimePicker theme="dark" locale="${codeLocale}" />`}</CodeBlock>

        <h3>{t.customStylesTitle}</h3>
        <CodeBlock>{`<DateTimePicker
  customStyles={{
    primaryColor: '#6200ee',
    primaryHover: '#3700b3',
    backgroundColor: '#ffffff',
    textColor: '#1a1a1a',
    textMutedColor: '#888888',
    borderColor: '#e0e0e0',
    hoverBackgroundColor: '#f5f5f5',
    borderRadius: '12px',
    fontFamily: 'system-ui, sans-serif',
  }}
/>`}</CodeBlock>

        <h3>{t.customLabelsTitle}</h3>
        <CodeBlock>{locale === 'tr-TR'
          ? `<DateTimePicker
  locale="tr-TR"
  labels={{
    date: 'Tarih',
    time: 'Saat',
    confirm: 'Tamam',
    cancel: 'İptal',
  }}
/>`
          : `<DateTimePicker
  locale="en-US"
  labels={{
    date: 'Date',
    time: 'Time',
    confirm: 'OK',
    cancel: 'Cancel',
  }}
/>`}</CodeBlock>
      </section>

      <section id="form" className="docs-section card">
        <h2>{t.formTitle}</h2>
        <p>{t.formDesc}</p>
        <CodeBlock>{locale === 'tr-TR'
          ? `<form onSubmit={handleSubmit}>
  <DateTimeField
    label="Başlangıç Tarihi"
    name="startDate"
    mode="datetime"
    locale="tr-TR"
    closeOnSelect={false}
    showActionButtons
    required
  />
  <button type="submit">Kaydet</button>
</form>`
          : `<form onSubmit={handleSubmit}>
  <DateTimeField
    label="Start date"
    name="startDate"
    mode="datetime"
    locale="en-US"
    closeOnSelect={false}
    showActionButtons
    required
  />
  <button type="submit">Save</button>
</form>`}</CodeBlock>
        <p>{t.formNote}</p>
      </section>

      <section id="range" className="docs-section card">
        <h2>{t.rangeTitle}</h2>
        <CodeBlock>{locale === 'tr-TR'
          ? `<DateTimePicker
  mode="range"
  locale="tr-TR"
  showWeekNumbers
  showSelectionPreview
  onChange={(value) => {
    if (Array.isArray(value)) {
      const [start, end] = value;
      console.log(start, end);
    }
  }}
/>

<DateTimeField
  label="Tarih Aralığı"
  name="dateRange"
  mode="range"
  placeholder="Başlangıç - Bitiş"
  closeOnSelect={false}
  showActionButtons
/>`
          : `<DateTimePicker
  mode="range"
  locale="en-US"
  showWeekNumbers
  showSelectionPreview
  onChange={(value) => {
    if (Array.isArray(value)) {
      const [start, end] = value;
      console.log(start, end);
    }
  }}
/>

<DateTimeField
  label="Date range"
  name="dateRange"
  mode="range"
  placeholder="Start - End"
  closeOnSelect={false}
  showActionButtons
/>`}</CodeBlock>

        <h3>{t.presetsTitle}</h3>
        <p>{t.presetsDesc}</p>
        <CodeBlock>{`<DateTimePicker
  mode="range"
  locale="${codeLocale}"
  showPresets
  numberOfMonths={2}
  defaultPreset="today"
  onPresetChange={(preset, range) => console.log(preset, range)}
  onChange={(value) => console.log(value)}
/>

<DateTimePicker
  mode="range"
  showPresets
  presets={['today', 'yesterday', 'thisWeek', 'thisMonth', 'custom']}
/>`}</CodeBlock>
      </section>

      <section id="css" className="docs-section card">
        <h2>{t.cssTitle}</h2>
        <p>{t.cssDesc}</p>
        <CodeBlock>{`:root {
  --rdp-primary-color: #007aff;
  --rdp-primary-hover: #0060cc;
  --rdp-bg: #ffffff;
  --rdp-text-main: #333333;
  --rdp-text-muted: #888888;
  --rdp-border: #e0e0e0;
  --rdp-hover-bg: #f5f5f5;
  --rdp-radius: 12px;
  --rdp-width: 380px;
  --rdp-font: system-ui, sans-serif;
}

[data-theme="dark"], .rdp-dark {
  --rdp-bg: #1c1c1e;
  --rdp-text-main: #ffffff;
  --rdp-border: #38383a;
}`}</CodeBlock>
      </section>
    </article>
  );
}
