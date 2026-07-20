import {
  getDaysInMonth,
  getFirstDayOfMonth,
  isSameDay,
  isDateDisabled,
} from './dateHelpers';

export type CalendarSelectionMode = 'single' | 'range' | 'multi';

export interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isDisabled: boolean;
  isToday: boolean;
  isSelected: boolean;
  isInRange?: boolean;
  isRangeStart?: boolean;
  isRangeEnd?: boolean;
}

export interface BuildCalendarGridOptions {
  month: Date;
  selectedDate?: Date | Date[] | null;
  selectionMode?: CalendarSelectionMode;
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[];
  disabledDaysOfWeek?: number[];
  weekStartsOn?: 0 | 1;
  today?: Date;
}

const isInDateRange = (date: Date, rangeStart?: Date | null, rangeEnd?: Date | null): boolean => {
  if (!rangeStart || !rangeEnd) return false;
  const dateTime = date.getTime();
  return dateTime >= rangeStart.getTime() && dateTime <= rangeEnd.getTime();
};

const resolveSelectionMode = (
  selectionMode: CalendarSelectionMode | undefined,
  selectedDate: Date | Date[] | null | undefined,
): CalendarSelectionMode => {
  if (selectionMode) return selectionMode;
  if (Array.isArray(selectedDate)) return 'range';
  return 'single';
};

/** Verilen ay icin 6x7 takvim grid'ini uretir */
export const buildCalendarGrid = ({
  month,
  selectedDate,
  selectionMode: selectionModeProp,
  minDate,
  maxDate,
  disabledDates,
  disabledDaysOfWeek,
  weekStartsOn = 1,
  today = new Date(),
}: BuildCalendarGridOptions): CalendarDay[][] => {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const selectionMode = resolveSelectionMode(selectionModeProp, selectedDate);

  const daysInMonth = getDaysInMonth(year, monthIndex);
  const startOffset = getFirstDayOfMonth(year, monthIndex, weekStartsOn);
  const prevMonthDays = getDaysInMonth(year, monthIndex - 1);
  const grid: CalendarDay[] = [];

  const isRange =
    selectionMode === 'range' && Array.isArray(selectedDate) && selectedDate.length === 2;
  const rangeStart = isRange ? selectedDate[0] : null;
  const rangeEnd = isRange ? selectedDate[1] : null;
  const multiDates =
    selectionMode === 'multi' && Array.isArray(selectedDate) ? selectedDate : null;
  const singleDate =
    selectionMode === 'single' && !Array.isArray(selectedDate) ? selectedDate : null;

  const pushDay = (date: Date, isCurrentMonth: boolean) => {
    const isRangeStart = rangeStart ? isSameDay(date, rangeStart) : false;
    const isRangeEnd = rangeEnd ? isSameDay(date, rangeEnd) : false;
    let isSelected = false;
    if (multiDates) {
      isSelected = multiDates.some((d) => isSameDay(date, d));
    } else if (singleDate) {
      isSelected = isSameDay(date, singleDate);
    } else {
      isSelected = isRangeStart || isRangeEnd;
    }
    const inRange = rangeStart && rangeEnd ? isInDateRange(date, rangeStart, rangeEnd) : false;
    grid.push({
      date,
      isCurrentMonth,
      isDisabled: isDateDisabled(date, minDate, maxDate, disabledDates, disabledDaysOfWeek),
      isToday: isSameDay(date, today),
      isSelected,
      isInRange: inRange,
      isRangeStart,
      isRangeEnd,
    });
  };

  for (let i = startOffset - 1; i >= 0; i--) {
    pushDay(new Date(year, monthIndex - 1, prevMonthDays - i), false);
  }

  for (let i = 1; i <= daysInMonth; i++) {
    pushDay(new Date(year, monthIndex, i), true);
  }

  const totalCells = Math.ceil(grid.length / 7) * 7;
  const remainingSlots = totalCells - grid.length;
  for (let i = 1; i <= remainingSlots; i++) {
    pushDay(new Date(year, monthIndex + 1, i), false);
  }

  const rows: CalendarDay[][] = [];
  for (let i = 0; i < grid.length; i += 7) {
    rows.push(grid.slice(i, i + 7));
  }
  return rows;
};
