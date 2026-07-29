import { useState, useCallback, useMemo } from 'react';

export interface UseTimeProps {
  initialTime?: Date;
  selectedTime?: Date | null;
  is24Hour?: boolean;
  minuteStep?: number;
  minTime?: Date;
  maxTime?: Date;
  /** Tamamen kapali saatler (0-23); dakika onemsiz */
  disabledHours?: number[];
  /** Belirli HH:mm kapatmalari */
  disabledTimes?: Date[];
  onTimeChange?: (time: Date) => void;
}

export type TimeMode = 'hours' | 'minutes';

const MINUTES_PER_DAY = 24 * 60;

const toMinuteOfDay = (date: Date): number => date.getHours() * 60 + date.getMinutes();

const clampMinuteOfDay = (minute: number): number => {
  if (minute < 0) return 0;
  if (minute > MINUTES_PER_DAY - 1) return MINUTES_PER_DAY - 1;
  return minute;
};

const minuteToHourMinute = (minuteOfDay: number): { hour: number; minute: number } => ({
  hour: Math.floor(minuteOfDay / 60),
  minute: minuteOfDay % 60,
});

const pickNearestAllowedMinute = (
  targetMinute: number,
  isMinuteAllowed: (minuteOfDay: number) => boolean,
  preferredHour?: number,
): number | null => {
  const safeTarget = clampMinuteOfDay(targetMinute);

  if (preferredHour !== undefined) {
    const hourStart = preferredHour * 60;
    const hourEnd = hourStart + 59;
    let nearestInHour: number | null = null;
    let nearestInHourDiff = Number.POSITIVE_INFINITY;

    for (let candidate = hourStart; candidate <= hourEnd; candidate += 1) {
      if (!isMinuteAllowed(candidate)) continue;
      const diff = Math.abs(candidate - safeTarget);
      if (diff < nearestInHourDiff) {
        nearestInHour = candidate;
        nearestInHourDiff = diff;
      }
    }

    if (nearestInHour !== null) return nearestInHour;
  }

  let nearest: number | null = null;
  let nearestDiff = Number.POSITIVE_INFINITY;
  for (let candidate = 0; candidate < MINUTES_PER_DAY; candidate += 1) {
    if (!isMinuteAllowed(candidate)) continue;
    const diff = Math.abs(candidate - safeTarget);
    if (diff < nearestDiff) {
      nearest = candidate;
      nearestDiff = diff;
    }
  }
  return nearest;
};

export const useTime = ({
  initialTime = new Date(),
  selectedTime,
  is24Hour = false,
  minuteStep = 1,
  minTime,
  maxTime,
  disabledHours,
  disabledTimes,
  onTimeChange
}: UseTimeProps) => {
  const [internalTime, setInternalTime] = useState<Date>(selectedTime || initialTime);
  const [mode, setMode] = useState<TimeMode>('hours');
  const [isAM, setIsAM] = useState<boolean>(
    (selectedTime || initialTime).getHours() < 12
  );

  const hours = internalTime.getHours();
  const minutes = internalTime.getMinutes();

  const minMinute = useMemo(
    () => (minTime ? toMinuteOfDay(minTime) : null),
    [minTime]
  );
  const maxMinute = useMemo(
    () => (maxTime ? toMinuteOfDay(maxTime) : null),
    [maxTime]
  );
  const disabledHourSet = useMemo(() => {
    const entries = disabledHours ?? [];
    return new Set(
      entries
        .map((h) => Math.trunc(h))
        .filter((h) => h >= 0 && h <= 23)
    );
  }, [disabledHours]);
  const disabledMinuteSet = useMemo(() => {
    const entries = disabledTimes ?? [];
    return new Set(entries.map(toMinuteOfDay));
  }, [disabledTimes]);

  const isMinuteAllowed = useCallback(
    (minuteOfDay: number) => {
      const hour = Math.floor(minuteOfDay / 60);
      if (disabledHourSet.has(hour)) return false;
      if (minMinute !== null && minuteOfDay < minMinute) return false;
      if (maxMinute !== null && minuteOfDay > maxMinute) return false;
      if (disabledMinuteSet.has(minuteOfDay)) return false;
      return true;
    },
    [minMinute, maxMinute, disabledHourSet, disabledMinuteSet]
  );

  const applyConstrainedTime = useCallback(
    (targetHour: number, targetMinute: number, preferredHour?: number): Date | null => {
      const targetMinuteOfDay = clampMinuteOfDay(targetHour * 60 + targetMinute);
      const nearest = pickNearestAllowedMinute(targetMinuteOfDay, isMinuteAllowed, preferredHour);
      if (nearest === null) return null;
      const hm = minuteToHourMinute(nearest);
      const next = new Date(internalTime);
      next.setHours(hm.hour, hm.minute, 0, 0);
      return next;
    },
    [internalTime, isMinuteAllowed]
  );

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
      
      const next = applyConstrainedTime(finalHour, internalTime.getMinutes(), finalHour);
      if (!next) return;
      const newD = next;
      setInternalTime(newD);
      onTimeChange?.(newD);
    },
    [internalTime, isAM, is24Hour, onTimeChange, applyConstrainedTime]
  );

  const setMinutes = useCallback(
    (newMinute: number) => {
      // Round down to closest minute step
      const stepMinute = Math.round(newMinute / minuteStep) * minuteStep;
      const finalMinute = Math.min(Math.max(stepMinute, 0), 59);
      const next = applyConstrainedTime(internalTime.getHours(), finalMinute, internalTime.getHours());
      if (!next) return;
      const newD = next;
      setInternalTime(newD);
      onTimeChange?.(newD);
    },
    [internalTime, minuteStep, onTimeChange, applyConstrainedTime]
  );

  const toggleAMPM = useCallback((am: boolean) => {
    setIsAM(am);
    let h = internalTime.getHours();
    if (am && h >= 12) {
       h -= 12;
    } else if (!am && h < 12) {
       h += 12;
    }
    const next = applyConstrainedTime(h, internalTime.getMinutes(), h);
    if (!next) return;
    const newD = next;
    setInternalTime(newD);
    onTimeChange?.(newD);
  }, [internalTime, onTimeChange, applyConstrainedTime]);

  const switchMode = useCallback((newMode: TimeMode) => {
    setMode(newMode);
  }, []);

  const setFromDate = useCallback(
    (date: Date) => {
      const next = new Date(date);
      const stepMinute = Math.round(next.getMinutes() / minuteStep) * minuteStep;
      next.setMinutes(Math.min(Math.max(stepMinute, 0), 59), 0, 0);
      const constrained = applyConstrainedTime(next.getHours(), next.getMinutes(), next.getHours());
      if (!constrained) return;
      setInternalTime(constrained);
      setIsAM(constrained.getHours() < 12);
      onTimeChange?.(constrained);
    },
    [minuteStep, onTimeChange, applyConstrainedTime]
  );

  const isHourSelectable = useCallback(
    (hour24: number) => {
      for (let minute = 0; minute < 60; minute += 1) {
        if (isMinuteAllowed(hour24 * 60 + minute)) return true;
      }
      return false;
    },
    [isMinuteAllowed]
  );

  const isMinuteSelectable = useCallback(
    (minuteValue: number) => isMinuteAllowed(internalTime.getHours() * 60 + minuteValue),
    [isMinuteAllowed, internalTime]
  );

  const hasAllowedTime = useMemo(() => {
    for (let minute = 0; minute < MINUTES_PER_DAY; minute += 1) {
      if (isMinuteAllowed(minute)) return true;
    }
    return false;
  }, [isMinuteAllowed]);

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
    isHourSelectable,
    isMinuteSelectable,
    hasAllowedTime,
  };
};
