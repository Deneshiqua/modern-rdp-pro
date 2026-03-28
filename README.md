# Modern React DateTimePicker Pro 🚀

A modern, production-ready, and highly customizable DateTime Picker component library for React and Next.js projects. It natively mimics iOS and Android datetime picker UX with zero external date-library dependencies.

## 🎮 [Live Demo &rarr;](https://yourusername.github.io/datetimepicker/)

> **Note**: GitHub Pages deploy için [GITHUB_PAGES.md](./GITHUB_PAGES.md) dosyasına bakın.

## 🧱 Features

- **Native Feel**: Calendar interface for date selection and a smooth Android-style radial clock for time selection.
- **Form Ready**: Includes `DateTimeField` for seamless integration into HTML forms with a clickable popover interface.
- **Localization**: Full support for multiple locales (e.g. `en-US`, `tr-TR`). Tab labels and calendar names auto-adjust.
- **Customizable Styling**: Fully driven by CSS variables. Supports Light and Dark themes.
- **Zero Dependencies**: Core logic functions completely native to the browser (using `Intl` and `Date`).
- **Professional Layout**: Optimized width (380px) for week numbers and Month/Year quick-selection.

## 📦 Installation

```bash
npm install modern-rdp-pro
# or
yarn add modern-rdp-pro
```

## 🚀 Usage

### 1. Global Setup (Next.js 15 / Tailwind 4)

In Next.js 15+ or projects using standard CSS imports, import the theme in your root `layout.tsx` or `_app.tsx`:

```tsx
import 'modern-rdp-pro/theme.css';
```

### 2. DateTimeField (Popover Field - Recommended)

Perfect for forms. It handles the input, popover, and formatting automatically.

```tsx
import { DateTimeField } from 'modern-rdp-pro';

const MyForm = () => {
  return (
    <form>
      <DateTimeField 
        label="Appointment Date"
        name="appointment"
        mode="datetime"
        locale="tr-TR" 
        showWeekNumbers={true}
        closeOnSelect={false} // Forces "Confirm/Cancel" button logic
        required
      />
      <button type="submit">Submit</button>
    </form>
  );
};
```

### 3. Inline Picker

```tsx
import { DateTimePicker } from 'modern-rdp-pro';

<DateTimePicker 
  mode="datetime"
  theme="dark"
  onChange={(val) => console.log('Selected:', val)}
  onConfirm={(val) => console.log('Confirmed:', val)}
  onCancel={() => console.log('Cancelled')}
/>
```

## 🎨 Theming

The library is fully customizable via CSS variables. You can wrap the component in a div or target `:root`.

```css
:root {
  --rdp-primary-color: #007aff; 
  --rdp-radius: 12px;
  --rdp-width: 380px; /* Customizable popover width */
}

/* Dark Mode Activation */
[data-theme="dark"], .rdp-dark {
  --rdp-bg: #1c1c1e;
}
```

## 🧩 Props Configuration

### `DateTimeField` (Field Wrapper)
Supports all `DateTimePicker` props plus:
- `label` (string): Field label.
- `name` (string): Input name (used for form submission).
- `placeholder` (string): Input placeholder.
- `required` / `disabled` (boolean): Standard attributes.

### `DateTimePicker`
- `mode` (`'date' | 'time' | 'datetime'`): default `'datetime'`.
- `locale` (string): e.g. `tr-TR`, `en-US`.
- `theme` (`'light' | 'dark'`): Built-in theme switch.
- `initialValue` (Date): The start date/time.
- `showWeekNumbers` (boolean): Toggles the `#` week numbers column.
- `disabledDaysOfWeek` (number[]): Array of days to disable (0=Sun, 6=Sat).
- `customStyles` (object): Custom color/style overrides.

### Custom Styling Example

You can easily customize the appearance using the `customStyles` prop:

```jsx
<DateTimePicker
  mode="datetime"
  customStyles={{
    primaryColor: '#6200ee',
    primaryHover: '#3700b3',
    backgroundColor: '#f5f5f5',
    textColor: '#1a1a1a',
    borderRadius: '8px',
    fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif'
  }}
/>
```

Available `customStyles` properties:
- `primaryColor`: Main interaction color
- `primaryHover`: Hover state for primary buttons/elements
- `backgroundColor`: Main background of the popover
- `textColor`: Primary text color
- `textMutedColor`: Secondary/muted text color
- `borderColor`: Border and separator color
- `hoverBackgroundColor`: Background for hovered items
- `borderRadius`: Corner radius for the container and elements
- `fontFamily`: Custom font family
- `showAMPM` (boolean): Force AM/PM visibility for 12h mode.
- `autoTabSwitch` (boolean): Switches to time after date selection.
- `closeOnSelect` (boolean): Closes popover immediately on selection (defaults to `false` if action buttons are present).
- `showActionButtons` (boolean): Toggles "Confirm" and "Cancel" buttons.
- `onConfirm` / `onCancel`: Callbacks for action buttons.

### `DatePicker`
- `minDate` / `maxDate` (Date): Restriction boundaries.
- `disabledDates` (Date[]): Specific days to disable.

### `TimePicker`
- `is24Hour` (boolean): Toggles military time layout.
- `minuteStep` (number): e.g. `1`, `5`, `15`.

## 📄 License
MIT
