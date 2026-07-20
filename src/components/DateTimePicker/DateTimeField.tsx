import React, { useState, useEffect } from 'react';
import {
  useFloating,
  autoUpdate,
  offset,
  flip,
  shift,
  size,
  useInteractions,
  useClick,
  useDismiss,
  useRole,
  FloatingPortal
} from '@floating-ui/react';
import { DateTimePicker, DateTimePickerProps } from './DateTimePicker';
import { formatDate, formatTime, toISOStringLocal } from '../../utils/formatters';
import { isMultiMode, DateTimeValue } from '../../hooks/useDateTime';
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
  useFloatingUI?: boolean;
  floatingLabel?: boolean;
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
  useFloatingUI = true,
  floatingLabel = false,
  ...props
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [internalValue, setInternalValue] = useState<DateTimeValue>(controlledValue || initialValue || null);

  // Viewport disina tasmayi onle: flip + shift + size
  const { refs, floatingStyles, context, isPositioned } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    middleware: [
      offset(8),
      flip({ padding: 8 }),
      shift({ padding: 8 }),
      size({
        padding: 8,
        apply({ availableWidth, availableHeight, elements }) {
          const maxW = Math.floor(availableWidth);
          const maxH = Math.floor(availableHeight);
          Object.assign(elements.floating.style, {
            maxWidth: maxW > 0 ? `${maxW}px` : undefined,
            maxHeight: maxH > 0 ? `${maxH}px` : undefined,
          });
        },
      }),
    ],
    whileElementsMounted: autoUpdate,
    placement: 'bottom-start',
    strategy: 'fixed',
  });

  const click = useClick(context, { enabled: !disabled });
  const dismiss = useDismiss(context);
  const role = useRole(context);

  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role,
  ]);

  useEffect(() => {
    if (controlledValue !== undefined) {
      setInternalValue(controlledValue);
    }
  }, [controlledValue]);

  const [pickerNonce, setPickerNonce] = useState(0);
  const showClearButton = !!props.showClearButton;

  const handleChange = (val: DateTimeValue) => {
    setInternalValue(val);
    onChange?.(val);

    // Onay butonlari yoksa ve tek degerse secince kapat
    const usingActionButtons = props.showActionButtons ?? (closeOnSelect === false);
    if (usingActionButtons) return;

    if (closeOnSelect !== false && !Array.isArray(val)) {
      if (mode === 'date') setIsOpen(false);
      if (mode === 'time') setIsOpen(false);
    }
  };

  const handleConfirm = () => {
    setIsOpen(false);
  };

  const handleCancel = () => {
    setIsOpen(false);
  };

  const handleInputClear = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setInternalValue(null);
    onChange?.(null);
    props.onClear?.();
    setPickerNonce((n) => n + 1);
  };

  const getDisplayText = () => {
    if (!internalValue) return '';
    if (Array.isArray(internalValue)) {
      if (isMultiMode(mode)) {
        return internalValue.map((d) => formatDate(d, locale)).join(', ');
      }
      if (mode === 'datetimerange' && internalValue.length === 2) {
        return `${formatDate(internalValue[0], locale)} ${formatTime(internalValue[0], locale, props.is24Hour)} - ${formatDate(internalValue[1], locale)} ${formatTime(internalValue[1], locale, props.is24Hour)}`;
      }
      if (internalValue.length >= 2) {
        return `${formatDate(internalValue[0], locale)} - ${formatDate(internalValue[1], locale)}`;
      }
      return internalValue.map((d) => formatDate(d, locale)).join(', ');
    }

    if (props.format) return props.format(internalValue);

    if (mode === 'date') return formatDate(internalValue, locale);
    if (mode === 'time') return formatTime(internalValue, locale, props.is24Hour);

    return `${formatDate(internalValue, locale)} ${formatTime(internalValue, locale, props.is24Hour)}`;
  };

  const portalContent = (
    <div
      ref={useFloatingUI ? refs.setFloating : undefined}
      className="rdp-popover"
      style={{
        ...(useFloatingUI ? floatingStyles : {
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }),
        zIndex: 99999,
        opacity: (useFloatingUI && !isPositioned) ? 0 : 1,
        visibility: (useFloatingUI && !isPositioned) ? 'hidden' : 'visible',
        transition: 'opacity 0.15s ease-out',
      }}
      {...(useFloatingUI ? getFloatingProps() : {})}
    >
      <DateTimePicker
        key={pickerNonce}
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
  );

  const hasValue = !!internalValue;
  const isFloated = floatingLabel && (isOpen || hasValue);

  return (
    <div className={`rdp-field-container ${theme === 'dark' ? 'rdp-dark' : ''}`}>
      {label && !floatingLabel && <label htmlFor={id} className="rdp-field-label">{label}</label>}

      <div
        className={`rdp-input-wrapper ${floatingLabel ? 'rdp-input-wrapper--floating' : ''}`}
        ref={useFloatingUI ? refs.setReference : undefined}
        {...(useFloatingUI ? getReferenceProps() : {
          onClick: () => setIsOpen(!isOpen)
        })}
      >
        <input
          id={id}
          name={name}
          type="text"
          readOnly
          className={`rdp-input ${disabled ? 'rdp-input-disabled' : ''} ${floatingLabel ? 'rdp-input--floating' : ''} ${showClearButton && hasValue ? 'rdp-input--clearable' : ''}`}
          placeholder={floatingLabel ? ' ' : placeholder}
          value={getDisplayText()}
          required={required}
          disabled={disabled}
        />
        {label && floatingLabel && (
          <label
            htmlFor={id}
            className={`rdp-floating-label ${isFloated ? 'rdp-floating-label--active' : ''} ${isOpen ? 'rdp-floating-label--focused' : ''}`}
          >
            {label}{required && ' *'}
          </label>
        )}
        {showClearButton && hasValue && !disabled && (
          <button
            type="button"
            className="rdp-input-clear"
            onClick={handleInputClear}
            aria-label={locale.startsWith('tr') ? 'Temizle' : 'Clear'}
            title={locale.startsWith('tr') ? 'Temizle' : 'Clear'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        )}
        <div className="rdp-input-icon" aria-hidden>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" x2="16" y1="2" y2="6" /><line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" />
          </svg>
        </div>
      </div>

      {isOpen && (
        useFloatingUI ? (
          <FloatingPortal>{portalContent}</FloatingPortal>
        ) : (
          typeof document !== 'undefined' && require('react-dom').createPortal(portalContent, document.body)
        )
      )}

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
