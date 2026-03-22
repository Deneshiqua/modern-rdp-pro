import React, { useState, useRef, useEffect, useCallback } from 'react';
import { DateTimePicker, DateTimePickerProps } from './DateTimePicker';
import { formatDate, formatTime, toISOStringLocal } from '../../utils/formatters';
import '../../styles/theme.css';

export interface DateTimeFieldProps extends DateTimePickerProps {
  label?: string;
  name?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  format?: (date: Date) => string;
  closeOnSelect?: boolean;
}

export const DateTimeField: React.FC<DateTimeFieldProps> = ({
  label,
  name,
  placeholder = 'Select date & time',
  required,
  disabled,
  id,
  value: controlledValue,
  initialValue,
  onChange,
  mode = 'datetime',
  locale = 'en-US',
  theme,
  closeOnSelect = true,
  ...props
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [internalValue, setInternalValue] = useState<Date | [Date, Date] | null>(controlledValue || initialValue || null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (controlledValue !== undefined) {
      setInternalValue(controlledValue);
    }
  }, [controlledValue]);

  const toggleOpen = () => {
    if (!disabled) setIsOpen(!isOpen);
  };

  const handleOutsideClick = useCallback((e: MouseEvent) => {
    if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
      setIsOpen(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    } else {
      document.removeEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen, handleOutsideClick]);

  const handleChange = (val: Date | [Date, Date] | null) => {
    setInternalValue(val);
    onChange?.(val);
    
    if (closeOnSelect !== false && !Array.isArray(val)) {
        if (mode === 'date') setIsOpen(false);
        if (mode === 'time') setIsOpen(false);
        // For datetime, we usually wait for time selection or confirm button
    }
  };

  const handleConfirm = () => {
    setIsOpen(false);
  };

  const handleCancel = () => {
    setIsOpen(false);
    // Optionally revert to original value? 
    // For now just close.
  };

  const getDisplayText = () => {
    if (!internalValue) return '';
    if (Array.isArray(internalValue)) {
      return `${formatDate(internalValue[0], locale)} - ${formatDate(internalValue[1], locale)}`;
    }

    if (props.format) return props.format(internalValue);
    
    if (mode === 'date') return formatDate(internalValue, locale);
    if (mode === 'time') return formatTime(internalValue, locale, props.is24Hour);
    
    return `${formatDate(internalValue, locale)} ${formatTime(internalValue, locale, props.is24Hour)}`;
  };

  return (
    <div className={`rdp-field-container ${theme === 'dark' ? 'rdp-dark' : ''}`} ref={containerRef}>
      {label && <label htmlFor={id} className="rdp-field-label">{label}</label>}
      
      <div className="rdp-input-wrapper">
        <input
          id={id}
          name={name}
          type="text"
          readOnly
          className={`rdp-input ${disabled ? 'rdp-input-disabled' : ''}`}
          placeholder={placeholder}
          value={getDisplayText()}
          onClick={toggleOpen}
          required={required}
          disabled={disabled}
        />
        <div className="rdp-input-icon" onClick={toggleOpen}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>
          </svg>
        </div>
      </div>

      {isOpen && (
        <div className="rdp-popover">
          <DateTimePicker
            {...props}
            mode={mode}
            locale={locale}
            theme={theme}
            value={internalValue}
            initialValue={internalValue}
            onChange={handleChange}
            onConfirm={handleConfirm}
            onCancel={handleCancel}
            showActionButtons={props.showActionButtons ?? (closeOnSelect === false)}
          />
        </div>
      )}

      {/* Hidden input for real form submission if date object is needed as string */}
      {name && (
          <input 
            type="hidden" 
            name={name} 
            value={internalValue ? (Array.isArray(internalValue) ? JSON.stringify(internalValue.map(v => toISOStringLocal(v))) : toISOStringLocal(internalValue)) : ''} 
          />
      )}
    </div>
  );
};
