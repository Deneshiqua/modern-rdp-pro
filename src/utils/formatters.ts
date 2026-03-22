/**
 * Formats a given date to a string based on the provided locale and options.
 */
export const formatDate = (
  date: Date,
  locale: string = 'en-US',
  options?: Intl.DateTimeFormatOptions
): string => {
  return new Intl.DateTimeFormat(locale, options).format(date);
};

/**
 * Gets the localized name of the month.
 */
export const getMonthName = (date: Date, locale: string = 'en-US', format: 'long' | 'short' | 'narrow' = 'long'): string => {
  return formatDate(date, locale, { month: format });
};

/**
 * Returns an array of localized weekday names based on the starting day.
 */
export const getWeekdaysInfo = (locale: string = 'en-US', format: 'long' | 'short' | 'narrow' = 'short', weekStartsOn: 0 | 1 = 0): string[] => {
  const days: string[] = [];
  // Sunday (0) to Saturday (6)
  for (let i = 0; i < 7; i++) {
    // January 4, 1970 was a Sunday.
    const date = new Date(1970, 0, 4 + i);
    days.push(formatDate(date, locale, { weekday: format }));
  }

  // Adjust starting day
  if (weekStartsOn === 1) {
    const sunday = days.shift();
    if (sunday) days.push(sunday);
  }

  return days;
};

/**
 * Returns an array of localized month names.
 */
export const getMonthsInfo = (locale: string, format: 'long' | 'short' = 'long'): string[] => {
  return Array.from({ length: 12 }, (_, i) => {
    const date = new Date(2023, i, 1);
    return new Intl.DateTimeFormat(locale, { month: format }).format(date);
  });
};

/**
 * Returns an ISO-like string in local time (e.g. 2023-10-25T14:30:00)
 */
export const toISOStringLocal = (date: Date): string => {
  const pad = (num: number) => num.toString().padStart(2, '0');
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const h = pad(date.getHours());
  const min = pad(date.getMinutes());
  const s = pad(date.getSeconds());
  return `${y}-${m}-${d}T${h}:${min}:${s}`;
};

/**
 * Formats the time portion of a date.
 */
export const formatTime = (
  date: Date,
  locale: string = 'en-US',
  is24Hour: boolean = false,
  showSeconds: boolean = false
): string => {
  return formatDate(date, locale, {
    hour: 'numeric',
    minute: '2-digit',
    second: showSeconds ? '2-digit' : undefined,
    hour12: !is24Hour
  });
};
