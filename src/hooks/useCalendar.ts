import { useState, useMemo, useCallback } from 'react';
import { getDaysInMonth, getFirstDayOfMonth, addMonths, isSameDay, isSameMonth, isDateDisabled } from '../utils/dateHelpers';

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

export interface UseCalendarProps {
  initialDate?: Date;
  selectedDate?: Date | Date[] | null;
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[];
  disabledDaysOfWeek?: number[]; // [0, 6] for weekends
  weekStartsOn?: 0 | 1; // 0 = Sunday, 1 = Monday
  onDateChange?: (date: Date | Date[]) => void;
}

export const useCalendar = ({
  initialDate = new Date(),
  selectedDate,
  minDate,
  maxDate,
  disabledDates,
  disabledDaysOfWeek,
  weekStartsOn = 1,
  onDateChange
}: UseCalendarProps) => {
  // Extract first date from range or use single date
  const referenceDate = Array.isArray(selectedDate) ? selectedDate[0] : selectedDate;

  const [currentMonth, setCurrentMonth] = useState<Date>(
    new Date(referenceDate?.getFullYear() || initialDate.getFullYear(), referenceDate?.getMonth() || initialDate.getMonth(), 1)
  );

  const [view, setView] = useState<'days' | 'months' | 'years'>('days');

  const goToNextMonth = useCallback(() => setCurrentMonth(prev => addMonths(prev, 1)), []);
  const goToPreviousMonth = useCallback(() => setCurrentMonth(prev => addMonths(prev, -1)), []);
  const goToMonth = useCallback((monthIndex: number, year: number) => {
    setCurrentMonth(new Date(year, monthIndex, 1));
    setView('days');
  }, []);

  const selectDate = useCallback(
    (date: Date) => {
      if (isDateDisabled(date, minDate, maxDate, disabledDates, disabledDaysOfWeek)) return;

      // Range selection logic
      if (Array.isArray(selectedDate) && selectedDate.length > 0) {
        const [startDate, endDate] = selectedDate;

        // If we have a complete range (both dates are set and different), start new range
        if (endDate && startDate.getTime() !== endDate.getTime()) {
          onDateChange?.([date, date]);
        } else {
          // Complete the range
          const start = startDate < date ? startDate : date;
          const end = startDate < date ? date : startDate;
          onDateChange?.([start, end]);
        }
      } else {
        // Single date selection
        onDateChange?.(date);
      }
    },
    [minDate, maxDate, disabledDates, disabledDaysOfWeek, onDateChange, selectedDate]
  );

  const today = new Date();

  // Helper to check if a date is in range
  const isInDateRange = useCallback((date: Date, rangeStart?: Date, rangeEnd?: Date): boolean => {
    if (!rangeStart || !rangeEnd) return false;
    const dateTime = date.getTime();
    const startTime = rangeStart.getTime();
    const endTime = rangeEnd.getTime();
    return dateTime >= startTime && dateTime <= endTime;
  }, []);

  // Generate a flat array of days representing a monthly calendar view including bleed from previous/next months usually 42 cells grid (6 rows)
  const calendarGrid = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const daysInMonth = getDaysInMonth(year, month);
    const startOffset = getFirstDayOfMonth(year, month, weekStartsOn);

    const prevMonthDays = getDaysInMonth(year, month - 1);
    const grid: CalendarDay[] = [];

    // Range support
    const isRangeMode = Array.isArray(selectedDate) && selectedDate.length === 2;
    const rangeStart = isRangeMode ? selectedDate[0] : null;
    const rangeEnd = isRangeMode ? selectedDate[1] : null;
    const singleDate = !Array.isArray(selectedDate) ? selectedDate : null;

    // Previous month filler days
    for (let i = startOffset - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthDays - i);
      const isSelected = singleDate ? isSameDay(date, singleDate) : false;
      const inRange = rangeStart && rangeEnd ? isInDateRange(date, rangeStart, rangeEnd) : false;
      grid.push({
        date,
        isCurrentMonth: false,
        isDisabled: isDateDisabled(date, minDate, maxDate, disabledDates, disabledDaysOfWeek),
        isToday: isSameDay(date, today),
        isSelected,
        isInRange: inRange,
        isRangeStart: rangeStart ? isSameDay(date, rangeStart) : false,
        isRangeEnd: rangeEnd ? isSameDay(date, rangeEnd) : false,
      });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      const isSelected = singleDate ? isSameDay(date, singleDate) : false;
      const inRange = rangeStart && rangeEnd ? isInDateRange(date, rangeStart, rangeEnd) : false;
      grid.push({
        date,
        isCurrentMonth: true,
        isDisabled: isDateDisabled(date, minDate, maxDate, disabledDates, disabledDaysOfWeek),
        isToday: isSameDay(date, today),
        isSelected,
        isInRange: inRange,
        isRangeStart: rangeStart ? isSameDay(date, rangeStart) : false,
        isRangeEnd: rangeEnd ? isSameDay(date, rangeEnd) : false,
      });
    }

    // Remaining slots to round up to 42 cells (6x7 grid)
    const totalCells = Math.ceil(grid.length / 7) * 7;
    const remainingSlots = totalCells - grid.length;
    for (let i = 1; i <= remainingSlots; i++) {
      const date = new Date(year, month + 1, i);
      const isSelected = singleDate ? isSameDay(date, singleDate) : false;
      const inRange = rangeStart && rangeEnd ? isInDateRange(date, rangeStart, rangeEnd) : false;
      grid.push({
        date,
        isCurrentMonth: false,
        isDisabled: isDateDisabled(date, minDate, maxDate, disabledDates, disabledDaysOfWeek),
        isToday: isSameDay(date, today),
        isSelected,
        isInRange: inRange,
        isRangeStart: rangeStart ? isSameDay(date, rangeStart) : false,
        isRangeEnd: rangeEnd ? isSameDay(date, rangeEnd) : false,
      });
    }

    // Map into rows of 7
    const rows: CalendarDay[][] = [];
    for (let i = 0; i < grid.length; i += 7) {
      rows.push(grid.slice(i, i + 7));
    }

    return rows;
  }, [currentMonth, selectedDate, minDate, maxDate, disabledDates, disabledDaysOfWeek, weekStartsOn, isInDateRange]);

  const yearsRange = useMemo(() => {
    const currentYear = currentMonth.getFullYear();
    const startYear = Math.floor(currentYear / 12) * 12;
    return Array.from({ length: 12 }, (_, i) => startYear + i);
  }, [currentMonth]);

  return {
    currentMonth,
    calendarGrid,
    view,
    setView,
    yearsRange,
    goToNextMonth,
    goToPreviousMonth,
    goToMonth,
    selectDate
  };
};
