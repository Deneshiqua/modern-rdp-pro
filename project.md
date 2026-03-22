# 🚀 React / Next.js Gelişmiş DateTime Picker – Proje Promptu

## 🎯 Amaç

React ve Next.js projelerinde kullanılabilecek, modern, production-ready ve yüksek derecede özelleştirilebilir bir **DateTime Picker component kütüphanesi** geliştir.

Component, **iOS ve Android native datetime picker UX’ini taklit etmelidir**:

* Tarih seçimi → **takvim arayüzü**
* Saat seçimi → **radial clock (yuvarlak saat seçici)**

Bu kütüphane **npm/yarn üzerinden yayınlanabilir** olmalıdır.

---

## 🧱 Teknoloji Gereksinimleri

* React (son sürüm)
* TypeScript (strict mode)
* Next.js ile uyumlu (SSR safe)
* `window` bağımlılığı olmamalı
* Tree-shakable yapı (ESM + CJS)

---

## 🧩 Component Mimarisi

Modüler bir yapı oluştur:

* `DatePicker`
* `TimePicker`
* `DateTimePicker` (wrapper)
* `RangePicker` (opsiyonel ama önerilir)

Core logic hook’lara ayrılmalı:

* `useDateTime`
* `useCalendar`
* `useTime`

---

## ⚙️ Temel Özellikler

### 1. Modlar

* `date`
* `time`
* `datetime`
* `range`

---

### 2. Saat Seçici (Time Picker)

* Android tarzı **radial clock UI**
* Destekler:

  * 12h / 24h format
  * Saat / dakika seçimi
  * Opsiyonel saniye (`showSeconds`)
* Smooth animasyon ve snap hissi

---

### 3. Tarih Seçici (Date Picker)

* Takvim görünümü
* Ay / yıl navigasyonu
* Haftanın başlangıç günü ayarlanabilir
* Range seçim (hover preview + drag opsiyonel)

---

### 4. Controlled & Uncontrolled Kullanım

```tsx
value={value}
onChange={(val) => setValue(val)}
```

veya

```tsx
defaultValue={...}
```

---

### 5. Özelleştirme (KRİTİK)

Props yapısı aşağıdakileri desteklemeli:

* `mode`
* `value`
* `defaultValue`
* `onChange`
* `format`
* `locale`
* `timezone`
* `minDate`
* `maxDate`
* `disabledDates`
* `disabledHours`
* `minuteStep`
* `hourStep`
* `theme` (light/dark)
* `primaryColor`
* `variant` (ios / android / custom)
* `display` (modal / inline / popover)

---

### 6. Localization & Format

* Çoklu dil desteği (`tr`, `en`)
* Format özelleştirme
* Timezone desteği (tercihen)

---

### 7. Mobile / Desktop Davranışı

* Mobile → fullscreen modal
* Desktop → popover / inline

---

### 8. Accessibility (A11y)

* Klavye ile kullanım:

  * Arrow keys
  * Enter / Escape
* ARIA label desteği
* Screen reader uyumluluğu

---

### 9. Tema & Stil

* Dark / Light mode
* Custom theme desteği
* 2 mod:

  * Styled (hazır tasarım)
  * Headless (sadece logic)

---

### 10. Custom Render Destekleri

```tsx
renderDay={(day) => <CustomDay />}
renderHour={(hour) => <CustomHour />}
```

---

### 11. Hazır Seçimler (Bonus)

* Bugün
* Yarın
* Şimdi
* +1 saat

---

### 12. Validation Sistemi

```tsx
onError={(error) => {}}
```

---

## 🎨 UX Gereksinimleri

* Smooth animasyonlar
* Native hissiyat
* Saat seçiminde snap efekti
* Minimal ve temiz tasarım

---

## 📦 Paketleme Gereksinimleri

* npm publish’e hazır
* Component’ler ayrı export edilebilir
* TypeScript tipleri dahil
* Minimum dependency

---

## 📁 Önerilen Klasör Yapısı

```
/components
  /DatePicker
  /TimePicker
  /DateTimePicker
  /RangePicker

/hooks
  useDateTime.ts
  useCalendar.ts
  useTime.ts

/utils
  dateHelpers.ts
  formatters.ts

/styles
  theme.ts
```

---

## 🧪 Test

* Unit test (Jest / Vitest)
* Edge case:

  * min/max
  * timezone
  * range

---

## 📚 Dokümantasyon

* Kullanım örnekleri
* Props açıklamaları
* Storybook (tercih edilir)

---

## 🚀 Hedef

Web ortamında native mobil deneyime en yakın, modern ve esnek bir DateTime Picker kütüphanesi oluşturmak.

---
