import { useState, useCallback } from 'react';
import { isSameDay, startOfDay } from '../utils/dateHelpers';

export type PickerMode = 'date' | 'time' | 'datetime' | 'range' | 'datetimerange' | 'multi';

/** Tek tarih, aralik [baslangic, bitis] veya coklu tarih listesi */
export type DateTimeValue = Date | Date[] | null;

export interface UseDateTimeProps {
  value?: DateTimeValue;
  initialValue?: DateTimeValue;
  mode?: PickerMode;
  onChange?: (value: DateTimeValue) => void;
}

export const isRangeMode = (mode: PickerMode): boolean =>
  mode === 'range' || mode === 'datetimerange';

export const isMultiMode = (mode: PickerMode): boolean => mode === 'multi';

const copyTime = (target: Date, source: Date): Date => {
  const next = new Date(target);
  next.setHours(source.getHours(), source.getMinutes(), source.getSeconds(), source.getMilliseconds());
  return next;
};

/** Coklu secimde gun bazinda tekrarsiz, sirali liste */
export const normalizeMultiDates = (dates: Date[]): Date[] => {
  const seen = new Set<string>();
  const result: Date[] = [];
  for (const d of dates) {
    const day = startOfDay(d);
    const key = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(day);
  }
  return result.sort((a, b) => a.getTime() - b.getTime());
};

export const useDateTime = ({
  initialValue = null,
  mode = 'date',
  onChange
}: UseDateTimeProps) => {
  const [value, setValue] = useState<DateTimeValue>(initialValue);

  const handleDateSelect = useCallback(
    (newDate: Date | Date[]) => {
      if (mode === 'multi') {
        const list = Array.isArray(newDate) ? newDate : [newDate];
        const next = normalizeMultiDates(list);
        const result: DateTimeValue = next.length > 0 ? next : null;
        setValue(result);
        onChange?.(result);
        return;
      }

      // Takvimden dogrudan aralik gelirse
      if (Array.isArray(newDate)) {
        if (newDate.length === 2) {
          let start = new Date(newDate[0]);
          let end = new Date(newDate[1]);

          if (mode === 'datetimerange' && Array.isArray(value) && value.length === 2) {
            if (isSameDay(start, end)) {
              // Yeni aralik baslangici: her iki uca ayni (baslangic) saatini yaz
              const withTime = copyTime(start, value[0]);
              start = withTime;
              end = new Date(withTime);
            } else {
              // Aralik tamamlandi: ilgili uclarin saatlerini koru
              start = copyTime(start, value[0]);
              end = copyTime(end, value[1]);
            }
          } else if (mode === 'range') {
            start = startOfDay(start);
            end = startOfDay(end);
          }

          setValue([start, end]);
          onChange?.([start, end]);
        }
        return;
      }

      if (isRangeMode(mode)) {
        const day = mode === 'range' ? startOfDay(newDate) : new Date(newDate);
        if (mode === 'datetimerange' && Array.isArray(value) && value.length === 2) {
          const withTime = copyTime(day, value[0]);
          const next: [Date, Date] = [withTime, new Date(withTime)];
          setValue(next);
          onChange?.(next);
        } else {
          const clone = new Date(day);
          setValue([day, clone]);
          onChange?.([day, clone]);
        }
        return;
      }

      if (mode === 'date' || mode === 'datetime' || mode === 'time') {
        let finalDate = new Date(newDate);

        // Tarih modunda saat her zaman 00:00:00
        if (mode === 'date') {
          finalDate = startOfDay(finalDate);
        }

        // Datetime: mevcut saati koru
        if (mode === 'datetime' && value instanceof Date) {
          finalDate.setHours(value.getHours(), value.getMinutes(), value.getSeconds());
        }

        setValue(finalDate);
        onChange?.(finalDate);
      }
    },
    [mode, value, onChange]
  );

  const handleTimeSelect = useCallback(
    (newTime: Date, endpoint: 'start' | 'end' = 'start') => {
      if (mode === 'time' || mode === 'datetime') {
        let finalDate;
        if (mode === 'datetime' && value instanceof Date) {
          finalDate = new Date(value);
        } else {
          finalDate = new Date();
        }

        finalDate.setHours(newTime.getHours(), newTime.getMinutes(), newTime.getSeconds());
        setValue(finalDate);
        onChange?.(finalDate);
        return;
      }

      if (mode === 'datetimerange') {
        const base =
          Array.isArray(value) && value.length === 2
            ? (value as [Date, Date])
            : ([new Date(), new Date()] as [Date, Date]);
        const start = new Date(base[0]);
        const end = new Date(base[1]);
        const updated = endpoint === 'start' ? start : end;
        updated.setHours(newTime.getHours(), newTime.getMinutes(), newTime.getSeconds());

        const next: [Date, Date] = endpoint === 'start' ? [updated, end] : [start, updated];
        setValue(next);
        onChange?.(next);
      }
    },
    [mode, value, onChange]
  );

  return {
    value,
    mode,
    setValue,
    handleDateSelect,
    handleTimeSelect
  };
};
