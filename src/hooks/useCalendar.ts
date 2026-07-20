import { useState, useMemo, useCallback } from 'react';
import { addMonths, isDateDisabled, isSameDay, startOfDay } from '../utils/dateHelpers';
import { buildCalendarGrid, CalendarDay, CalendarSelectionMode } from '../utils/calendarGrid';

export type { CalendarDay };
export type { CalendarSelectionMode };

export interface SelectDateOptions {
  /** CTRL / Cmd ile ekleme veya cikarma */
  additive?: boolean;
}

export interface UseCalendarProps {
  initialDate?: Date;
  selectedDate?: Date | Date[] | null;
  /** Secim davranisi (varsayilan: selectedDate tipine gore) */
  selectionMode?: CalendarSelectionMode;
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[];
  disabledDaysOfWeek?: number[];
  weekStartsOn?: 0 | 1;
  onDateChange?: (date: Date | Date[]) => void;
}

const resolveSelectionMode = (
  selectionMode: CalendarSelectionMode | undefined,
  selectedDate: Date | Date[] | null | undefined,
): CalendarSelectionMode => {
  if (selectionMode) return selectionMode;
  if (Array.isArray(selectedDate)) return 'range';
  return 'single';
};

export const useCalendar = ({
  initialDate = new Date(),
  selectedDate,
  selectionMode: selectionModeProp,
  minDate,
  maxDate,
  disabledDates,
  disabledDaysOfWeek,
  weekStartsOn = 1,
  onDateChange
}: UseCalendarProps) => {
  const selectionMode = resolveSelectionMode(selectionModeProp, selectedDate);
  const referenceDate = Array.isArray(selectedDate) ? selectedDate[0] : selectedDate;

  const [currentMonth, setCurrentMonth] = useState<Date>(
    new Date(
      referenceDate?.getFullYear() || initialDate.getFullYear(),
      referenceDate?.getMonth() || initialDate.getMonth(),
      1
    )
  );

  const [view, setView] = useState<'days' | 'months' | 'years'>('days');

  const goToNextMonth = useCallback(() => setCurrentMonth((prev) => addMonths(prev, 1)), []);
  const goToPreviousMonth = useCallback(() => setCurrentMonth((prev) => addMonths(prev, -1)), []);
  const goToMonth = useCallback((monthIndex: number, year: number) => {
    setCurrentMonth(new Date(year, monthIndex, 1));
    setView('days');
  }, []);

  const selectDate = useCallback(
    (date: Date, options?: SelectDateOptions) => {
      if (isDateDisabled(date, minDate, maxDate, disabledDates, disabledDaysOfWeek)) return;

      if (selectionMode === 'multi') {
        const day = startOfDay(date);
        const current = Array.isArray(selectedDate) ? selectedDate : [];

        if (options?.additive) {
          const exists = current.some((d) => isSameDay(d, day));
          if (exists) {
            onDateChange?.(current.filter((d) => !isSameDay(d, day)));
          } else {
            onDateChange?.([...current, day]);
          }
        } else {
          // Normal tiklama: secimi bu gunle degistir
          onDateChange?.([day]);
        }
        return;
      }

      if (selectionMode === 'range' && Array.isArray(selectedDate) && selectedDate.length > 0) {
        const [startDate, endDate] = selectedDate;

        // Takvim gunune gore bak (saat farki datetimerange'de yanlis "tamamlandi" sayilmasin)
        if (endDate && !isSameDay(startDate, endDate)) {
          onDateChange?.([date, date]);
        } else {
          const start = startDate < date ? startDate : date;
          const end = startDate < date ? date : startDate;
          onDateChange?.([start, end]);
        }
        return;
      }

      onDateChange?.(date);
    },
    [minDate, maxDate, disabledDates, disabledDaysOfWeek, onDateChange, selectedDate, selectionMode]
  );

  const gridOptions = {
    selectedDate,
    selectionMode,
    minDate,
    maxDate,
    disabledDates,
    disabledDaysOfWeek,
    weekStartsOn,
  };

  const calendarGrid = useMemo(
    () => buildCalendarGrid({ month: currentMonth, ...gridOptions }),
    [currentMonth, selectedDate, selectionMode, minDate, maxDate, disabledDates, disabledDaysOfWeek, weekStartsOn]
  );

  const nextMonth = useMemo(() => addMonths(currentMonth, 1), [currentMonth]);

  const nextMonthGrid = useMemo(
    () => buildCalendarGrid({ month: nextMonth, ...gridOptions }),
    [nextMonth, selectedDate, selectionMode, minDate, maxDate, disabledDates, disabledDaysOfWeek, weekStartsOn]
  );

  const yearsRange = useMemo(() => {
    const currentYear = currentMonth.getFullYear();
    const startYear = Math.floor(currentYear / 12) * 12;
    return Array.from({ length: 12 }, (_, i) => startYear + i);
  }, [currentMonth]);

  return {
    currentMonth,
    nextMonth,
    calendarGrid,
    nextMonthGrid,
    view,
    setView,
    yearsRange,
    goToNextMonth,
    goToPreviousMonth,
    goToMonth,
    selectDate,
  };
};
