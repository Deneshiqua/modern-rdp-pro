import React, { useRef, useEffect, MouseEvent as ReactMouseEvent, TouchEvent as ReactTouchEvent, useCallback } from 'react';
import { useTime, UseTimeProps, TimeMode } from '../../hooks/useTime';
import '../../styles/theme.css';

export interface TimePickerProps extends UseTimeProps {
  className?: string;
  theme?: 'light' | 'dark';
  locale?: string;
  showAMPM?: boolean;
}

export const TimePicker: React.FC<TimePickerProps> = ({
  className = '',
  theme,
  is24Hour = false,
  locale = 'en-US',
  showAMPM = true,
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
    switchMode
  } = useTime({ is24Hour, ...timeProps });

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
    const angle = calculateAngle(clientX, clientY);
    if (mode === 'hours') {
      let selectedHour = Math.round(angle / 30);
      if (selectedHour === 0) selectedHour = 12;
      
      // Basic inner mapping logic for 24h mode can be added here if click is near center
      
      setHours(selectedHour);
    } else {
      let selectedMin = Math.round(angle / 6);
      if (selectedMin === 60) selectedMin = 0;
      setMinutes(selectedMin);
    }
  }, [mode, calculateAngle, setHours, setMinutes]);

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
     const steps = mode === 'hours' ? 12 : 12; // Rendering 12 labels always
     const multiplier = mode === 'hours' ? 1 : 5;
     
     for (let i = 1; i <= steps; i++) {
        let displayNum = i * multiplier;
        if (mode === 'hours' && is24Hour) {
          // simplified layout, true Android draws 2 rings
          displayNum = i; 
        } else if (mode === 'minutes' && displayNum === 60) {
          displayNum = 0;
        }

        const angle = i * 30;
        const rad = (angle - 90) * (Math.PI / 180);
        const radius = 90; // placement radius

        const x = Math.cos(rad) * radius;
        const y = Math.sin(rad) * radius;

        nums.push(
          <div 
            key={i} 
            className="rdp-clock-number"
            style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))` }}
          >
            {displayNum.toString().padStart(2, '0')}
          </div>
        );
     }
     return nums;
  };

  // Compute hand rotation angle
  let handAngle = 0;
  if (mode === 'hours') {
     handAngle = (hours % 12) * 30; // 360 / 12 = 30
  } else {
     handAngle = minutes * 6; // 360 / 60 = 6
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
              onClick={() => toggleAMPM(true)}
            >AM</button>
            <button 
              type="button"
              className="rdp-ampm-btn" 
              data-active={!isAM}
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
             height: '90px', 
             transform: `rotate(${handAngle}deg)` 
          }}
        >
          <div className="rdp-clock-hand-dot">
             {mode === 'hours' ? hours : minutes}
          </div>
        </div>
        
        {renderNumbers()}
      </div>

    </div>
  );
};
