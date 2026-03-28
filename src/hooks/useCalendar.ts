import { useState, useMemo, useCallback } from 'react';
import { getDaysInMonth, getFirstDayOfMonth, addMonths, isSameDay, isSameMonth, isDateDisabled } from '../utils/dateHelpers';

export interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isDisabled: boolean;
  isToday: boolean;
  isSelected: boolean;
}

export interface UseCalendarProps {
  initialDate?: Date;
  selectedDate?: Date | null;
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[];
  disabledDaysOfWeek?: number[]; // [0, 6] for weekends
  weekStartsOn?: 0 | 1; // 0 = Sunday, 1 = Monday
  onDateChange?: (date: Date) => void;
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
  const [currentMonth, setCurrentMonth] = useState<Date>(
    new Date(selectedDate?.getFullYear() || initialDate.getFullYear(), selectedDate?.getMonth() || initialDate.getMonth(), 1)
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
      onDateChange?.(date);
    },
    [minDate, maxDate, disabledDates, disabledDaysOfWeek, onDateChange]
  );
  
  const today = new Date();

  // Generate a flat array of days representing a monthly calendar view including bleed from previous/next months usually 42 cells grid (6 rows)
  const calendarGrid = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const daysInMonth = getDaysInMonth(year, month);
    const startOffset = getFirstDayOfMonth(year, month, weekStartsOn);

    const prevMonthDays = getDaysInMonth(year, month - 1);
    const grid: CalendarDay[] = [];

    // Previous month filler days
    for (let i = startOffset - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthDays - i);
      grid.push({
        date,
        isCurrentMonth: false,
        isDisabled: isDateDisabled(date, minDate, maxDate, disabledDates, disabledDaysOfWeek),
        isToday: isSameDay(date, today),
        isSelected: isSameDay(date, selectedDate || null)
      });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      grid.push({
        date,
        isCurrentMonth: true,
        isDisabled: isDateDisabled(date, minDate, maxDate, disabledDates, disabledDaysOfWeek),
        isToday: isSameDay(date, today),
        isSelected: isSameDay(date, selectedDate || null)
      });
    }

    // Remaining slots to round up to 42 cells (6x7 grid)
    const totalCells = Math.ceil(grid.length / 7) * 7;
    const remainingSlots = totalCells - grid.length;
    for (let i = 1; i <= remainingSlots; i++) {
      const date = new Date(year, month + 1, i);
      grid.push({
        date,
        isCurrentMonth: false,
        isDisabled: isDateDisabled(date, minDate, maxDate, disabledDates, disabledDaysOfWeek),
        isToday: isSameDay(date, today),
        isSelected: isSameDay(date, selectedDate || null)
      });
    }

    // Map into rows of 7
    const rows: CalendarDay[][] = [];
    for (let i = 0; i < grid.length; i += 7) {
      rows.push(grid.slice(i, i + 7));
    }

    return rows;
  }, [currentMonth, selectedDate, minDate, maxDate, disabledDates, disabledDaysOfWeek, weekStartsOn]);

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
