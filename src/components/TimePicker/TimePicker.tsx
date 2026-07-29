import React, { useRef, useCallback, MouseEvent as ReactMouseEvent, TouchEvent as ReactTouchEvent } from 'react';
import { useTime, UseTimeProps } from '../../hooks/useTime';
import '../../styles/theme.css';

/** SSR/client hydration uyumu icin saat koordinatlarini sabit formatta yazar */
function toClockAxisOffset(value: number): string {
  const rounded = Math.round(value * 1000) / 1000;
  if (rounded >= 0) return `+ ${rounded}px`;
  return `- ${Math.abs(rounded)}px`;
}

function clockNumberTransform(x: number, y: number): string {
  return `translate(calc(-50% ${toClockAxisOffset(x)}), calc(-50% ${toClockAxisOffset(y)}))`;
}

export interface TimePickerProps extends UseTimeProps {
  className?: string;
  theme?: 'light' | 'dark';
  locale?: string;
  showAMPM?: boolean;
  /** Saat altinda Simdi butonu */
  showNowButton?: boolean;
  /** Simdi butonu metni */
  nowLabel?: string;
}

export const TimePicker: React.FC<TimePickerProps> = ({
  className = '',
  theme,
  is24Hour = false,
  locale = 'en-US',
  showAMPM = true,
  showNowButton = false,
  nowLabel,
  ...timeProps
}) => {
  const {
    hours,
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
  } = useTime({ is24Hour, ...timeProps });

  const resolvedNowLabel = nowLabel || (locale.startsWith('tr') ? 'Şimdi' : 'Now');

  const circleRef = useRef<HTMLDivElement>(null);

  // Helper function to calculate angle from center
  const calculateAngle = useCallback((clientX: number, clientY: number) => {
    if (!circleRef.current) return 0;
    
    const rect = circleRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = clientX - centerX;
    const dy = centerY - clientY; // inverted mapping because Y grows downwards

    let angle = Math.atan2(dx, dy) * (180 / Math.PI);
    if (angle < 0) {
      angle += 360;
    }
    return angle;
  }, []);

  const handlePointerInteraction = useCallback((clientX: number, clientY: number) => {
    if (!circleRef.current) return;
    const rect = circleRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = clientX - centerX;
    const dy = clientY - centerY; // React standard Y grows down
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    // We use the same dy/dx logic as calculateAngle but inline or adjusted
    const angle = calculateAngle(clientX, clientY);

    if (mode === 'hours') {
      let selectedHour = Math.round(angle / 30);
      if (selectedHour === 0) selectedHour = 12;
      
      if (is24Hour) {
        // threshold 75px for 220px/110px radius clock
        if (dist < 75) {
          // Ic halka: 1-12
          // selectedHour 1-12 olarak kalir
        } else {
          // Dis halka: 13-24 (tepe 24 -> 0)
          if (selectedHour === 12) selectedHour = 0;
          else selectedHour += 12;
        }
      }
      
      setHours(selectedHour);
    } else {
      let selectedMin = Math.round(angle / 6);
      if (selectedMin === 60) selectedMin = 0;
      setMinutes(selectedMin);
    }
  }, [mode, calculateAngle, setHours, setMinutes, is24Hour]);

  const handleMouseDown = (e: ReactMouseEvent) => {
    handlePointerInteraction(e.clientX, e.clientY);
    const handleMouseMove = (ev: MouseEvent) => {
      ev.preventDefault();
      handlePointerInteraction(ev.clientX, ev.clientY);
    };
    const handleMouseUp = () => {
       document.removeEventListener('mousemove', handleMouseMove);
       document.removeEventListener('mouseup', handleMouseUp);
       if (mode === 'hours') switchMode('minutes');
    };
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleTouchStart = (e: ReactTouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    handlePointerInteraction(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: ReactTouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    handlePointerInteraction(touch.clientX, touch.clientY);
  };

  const handleTouchEnd = () => {
     if (mode === 'hours') switchMode('minutes');
  };

  // Generate numbers payload to render
  const renderNumbers = () => {
      const nums = [];
      
      if (mode === 'hours' && is24Hour) {
        // Dis halka: 13-24 (tepe 24) — Radius 90
        for (let i = 1; i <= 12; i++) {
          const angle = i * 30;
          const rad = (angle - 90) * (Math.PI / 180);
          const radius = 90;
          const x = Math.cos(rad) * radius;
          const y = Math.sin(rad) * radius;
          const hour24 = i === 12 ? 0 : i + 12;
          const outerLabel = i === 12 ? 24 : i + 12;
          const disabled = !isHourSelectable(hour24);
          nums.push(
            <div
              key={`outer-${i}`}
              className="rdp-clock-number"
              data-disabled={disabled}
              style={{ transform: clockNumberTransform(x, y) }}
            >
              {outerLabel.toString().padStart(2, '0')}
            </div>
          );
        }
        // Ic halka: 1-12 (tepe 12) — Radius 60
        for (let i = 1; i <= 12; i++) {
          const angle = i * 30;
          const rad = (angle - 90) * (Math.PI / 180);
          const radius = 60;
          const x = Math.cos(rad) * radius;
          const y = Math.sin(rad) * radius;
          const disabled = !isHourSelectable(i);
          nums.push(
            <div
              key={`inner-${i}`}
              className="rdp-clock-number"
              data-disabled={disabled}
              style={{
                transform: clockNumberTransform(x, y),
                fontSize: '11px',
                opacity: 0.8,
              }}
            >
              {i.toString().padStart(2, '0')}
            </div>
          );
        }
      } else {
        // Default 12 steps (hours or minutes)
        const steps = 12; 
        const multiplier = mode === 'hours' ? 1 : 5;
        for (let i = 1; i <= steps; i++) {
           let displayNum = i * multiplier;
           if (mode === 'minutes' && displayNum === 60) displayNum = 0;

           const angle = i * 30;
           const rad = (angle - 90) * (Math.PI / 180);
           const radius = 90;
           const x = Math.cos(rad) * radius;
           const y = Math.sin(rad) * radius;
          const hour24 = !is24Hour
            ? (() => {
                if (displayNum === 12) return isAM ? 0 : 12;
                return isAM ? displayNum : displayNum + 12;
              })()
            : displayNum % 24;
          const disabled = mode === 'hours'
            ? !isHourSelectable(hour24)
            : !isMinuteSelectable(displayNum);

           nums.push(
            <div
              key={i}
              className="rdp-clock-number"
              data-disabled={disabled}
              style={{ transform: clockNumberTransform(x, y) }}
            >
               {displayNum.toString().padStart(2, '0')}
             </div>
           );
        }
      }
      return nums;
  };

  // Compute hand rotation angle and height
  let handAngle = 0;
  let handHeight = 90;
  if (mode === 'hours') {
     handAngle = (hours % 12) * 30;
     // 24 saat: 1-12 ic halka (kisa), 13-23 ve 00 dis halka (uzun)
     if (is24Hour && hours >= 1 && hours <= 12) {
        handHeight = 60;
     }
  } else {
     handAngle = minutes * 6;
  }

  return (
    <div className={`rdp-container rdp-time-container ${theme === 'dark' ? 'rdp-dark' : ''} ${className}`}>
      
      <div className="rdp-time-display">
        <span 
          className="rdp-time-segment"
          data-active={mode === 'hours'}
          onClick={() => switchMode('hours')}
        >
          {hours.toString().padStart(2, '0')}
        </span>
        :
        <span 
          className="rdp-time-segment"
          data-active={mode === 'minutes'}
          onClick={() => switchMode('minutes')}
        >
          {minutes.toString().padStart(2, '0')}
        </span>
        
        {!is24Hour && showAMPM && (
          <div className="rdp-ampm-toggle">
            <button 
              type="button"
              className="rdp-ampm-btn" 
              data-active={isAM}
              disabled={!hasAllowedTime}
              onClick={() => toggleAMPM(true)}
            >AM</button>
            <button 
              type="button"
              className="rdp-ampm-btn" 
              data-active={!isAM}
              disabled={!hasAllowedTime}
              onClick={() => toggleAMPM(false)}
            >PM</button>
          </div>
        )}
      </div>

      <div 
        className="rdp-clock-circle" 
        ref={circleRef}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="rdp-clock-center"></div>
        <div 
          className="rdp-clock-hand" 
          style={{ 
             height: `${handHeight}px`, 
             transform: `rotate(${handAngle}deg)` 
          }}
        >
          <div
            className="rdp-clock-hand-dot"
            style={{ transform: `rotate(${-handAngle}deg)` }}
          >
             {mode === 'hours' ? hours.toString().padStart(2, '0') : minutes.toString().padStart(2, '0')}
          </div>
        </div>
        
        {renderNumbers()}
      </div>

      {showNowButton && (
        <div className="rdp-today-bar">
          <button
            type="button"
            className="rdp-today-btn"
            disabled={!hasAllowedTime}
            onClick={() => setFromDate(new Date())}
          >
            {resolvedNowLabel}
          </button>
        </div>
      )}

    </div>
  );
};
