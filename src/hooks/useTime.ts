import { useState, useCallback, useMemo } from 'react';

export interface UseTimeProps {
  initialTime?: Date;
  selectedTime?: Date | null;
  is24Hour?: boolean;
  minuteStep?: number;
  onTimeChange?: (time: Date) => void;
}

export type TimeMode = 'hours' | 'minutes';

export const useTime = ({
  initialTime = new Date(),
  selectedTime,
  is24Hour = false,
  minuteStep = 1,
  onTimeChange
}: UseTimeProps) => {
  const [internalTime, setInternalTime] = useState<Date>(selectedTime || initialTime);
  const [mode, setMode] = useState<TimeMode>('hours');
  const [isAM, setIsAM] = useState<boolean>(
    (selectedTime || initialTime).getHours() < 12
  );

  const hours = internalTime.getHours();
  const minutes = internalTime.getMinutes();

  // Helper mapping 12/24 hour format.
  const displayHours = useMemo(() => {
    if (is24Hour) return hours;
    if (hours === 0) return 12;
    if (hours > 12) return hours - 12;
    return hours;
  }, [hours, is24Hour]);

  const setHours = useCallback(
    (newHour: number) => {
      let finalHour = newHour;
      if (!is24Hour) {
        if (isAM && finalHour === 12) finalHour = 0;
        else if (!isAM && finalHour < 12) finalHour += 12;
      }
      
      const newD = new Date(internalTime);
      newD.setHours(finalHour);
      setInternalTime(newD);
      onTimeChange?.(newD);
    },
    [internalTime, isAM, is24Hour, onTimeChange]
  );

  const setMinutes = useCallback(
    (newMinute: number) => {
      // Round down to closest minute step
      const stepMinute = Math.round(newMinute / minuteStep) * minuteStep;
      const finalMinute = Math.min(Math.max(stepMinute, 0), 59);

      const newD = new Date(internalTime);
      newD.setMinutes(finalMinute);
      setInternalTime(newD);
      onTimeChange?.(newD);
    },
    [internalTime, minuteStep, onTimeChange]
  );

  const toggleAMPM = useCallback((am: boolean) => {
    setIsAM(am);
    let h = internalTime.getHours();
    if (am && h >= 12) {
       h -= 12;
    } else if (!am && h < 12) {
       h += 12;
    }
    const newD = new Date(internalTime);
    newD.setHours(h);
    setInternalTime(newD);
    onTimeChange?.(newD);
  }, [internalTime, onTimeChange]);

  const switchMode = useCallback((newMode: TimeMode) => {
    setMode(newMode);
  }, []);

  const setFromDate = useCallback(
    (date: Date) => {
      const next = new Date(date);
      const stepMinute = Math.round(next.getMinutes() / minuteStep) * minuteStep;
      next.setMinutes(Math.min(Math.max(stepMinute, 0), 59), 0, 0);
      setInternalTime(next);
      setIsAM(next.getHours() < 12);
      onTimeChange?.(next);
    },
    [minuteStep, onTimeChange]
  );

  return {
    hours: displayHours,
    minutes,
    isAM,
    mode,
    setHours,
    setMinutes,
    toggleAMPM,
    switchMode,
    setFromDate,
  };
};
