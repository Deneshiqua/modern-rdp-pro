/**
 * Returns the number of days in a given month and year.
 */
export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

/**
 * Returns the day of the week (0-6) for the first day of the month.
 * Adjusted based on the weekStartsOn parameter (0 = Sunday, 1 = Monday).
 */
export const getFirstDayOfMonth = (year: number, month: number, weekStartsOn: 0 | 1 = 0): number => {
  const day = new Date(year, month, 1).getDay();
  if (weekStartsOn === 1) {
    return day === 0 ? 6 : day - 1;
  }
  return day;
};

/**
 * Checks if two dates are the same day.
 */
export const isSameDay = (date1: Date | null, date2: Date | null): boolean => {
  if (!date1 || !date2) return false;
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

/**
 * Checks if two dates are in the same month and year.
 */
export const isSameMonth = (date1: Date, date2: Date): boolean => {
  return date1.getFullYear() === date2.getFullYear() && date1.getMonth() === date2.getMonth();
};

/**
 * Returns a new Date object representing the start of the given date (00:00:00).
 */
export const startOfDay = (date: Date): Date => {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
};

/**
 * Adds or subtracts months from a date.
 */
export const addMonths = (date: Date, amount: number): Date => {
  const newDate = new Date(date);
  newDate.setMonth(newDate.getMonth() + amount);
  return newDate;
};

/**
 * Adds or subtracts days from a date.
 */
export const addDays = (date: Date, amount: number): Date => {
  const newDate = new Date(date);
  newDate.setDate(newDate.getDate() + amount);
  return newDate;
};

/**
 * Clamps a date between a min and max date.
 */
export const clampDate = (date: Date, min?: Date, max?: Date): Date => {
  let clamped = new Date(date);
  if (min && clamped < min) clamped = new Date(min);
  if (max && clamped > max) clamped = new Date(max);
  return clamped;
};

/**
 * Checks if a date is disabled based on min, max, specific dates, or days of the week.
 */
export const isDateDisabled = (
  date: Date, 
  min?: Date, 
  max?: Date, 
  disabledDates?: Date[],
  disabledDaysOfWeek?: number[]
): boolean => {
  const start = startOfDay(date).getTime();
  if (min && start < startOfDay(min).getTime()) return true;
  if (max && start > startOfDay(max).getTime()) return true;
  
  if (disabledDates && disabledDates.some(d => isSameDay(date, d))) {
    return true;
  }

  if (disabledDaysOfWeek && disabledDaysOfWeek.includes(date.getDay())) {
    return true;
  }

  return false;
};

/**
 * Returns the week number of the year for a given date.
 */
export const getWeekNumber = (date: Date): number => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
};
