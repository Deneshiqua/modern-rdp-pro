import { useState, useCallback } from 'react';

export type PickerMode = 'date' | 'time' | 'datetime' | 'range';

export interface UseDateTimeProps {
  value?: Date | [Date, Date] | null;
  initialValue?: Date | [Date, Date] | null;
  mode?: PickerMode;
  onChange?: (value: Date | [Date, Date] | null) => void;
}

export const useDateTime = ({
  initialValue = null,
  mode = 'date',
  onChange
}: UseDateTimeProps) => {
  const [value, setValue] = useState<Date | [Date, Date] | null>(initialValue);

  const handleDateSelect = useCallback(
    (newDate: Date | Date[]) => {
      // If array is passed directly (from Calendar with range), use it
      if (Array.isArray(newDate)) {
        if (newDate.length === 2) {
          setValue([newDate[0], newDate[1]]);
          onChange?.([newDate[0], newDate[1]]);
        }
        return;
      }

      if (mode === 'date' || mode === 'datetime' || mode === 'time') {
        let finalDate = newDate;

        // Preserve time if mode is datetime
        if (mode === 'datetime' && !Array.isArray(value) && value) {
          finalDate.setHours(value.getHours(), value.getMinutes(), value.getSeconds());
        }

        setValue(finalDate);
        onChange?.(finalDate);
      }
    },
    [mode, value, onChange]
  );

  const handleTimeSelect = useCallback(
    (newTime: Date) => {
      if (mode === 'time' || mode === 'datetime') {
        let finalDate;
        if (mode === 'datetime' && !Array.isArray(value) && value) {
          finalDate = new Date(value);
        } else {
          finalDate = new Date(); // fallback if no date selected yet
        }

        finalDate.setHours(newTime.getHours(), newTime.getMinutes(), newTime.getSeconds());
        setValue(finalDate);
        onChange?.(finalDate);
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
