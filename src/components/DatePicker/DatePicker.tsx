import React, { useState } from 'react';
import { useCalendar, UseCalendarProps } from '../../hooks/useCalendar';
import { getMonthName, getWeekdaysInfo, getMonthsInfo } from '../../utils/formatters';
import { getWeekNumber } from '../../utils/dateHelpers';
import '../../styles/theme.css';

export interface DatePickerProps extends Omit<UseCalendarProps, 'selectedDate'> {
  className?: string;
  locale?: string;
  theme?: 'light' | 'dark';
  showWeekNumbers?: boolean;
  renderDay?: (date: Date, isSelected: boolean) => React.ReactNode;
  selectedDate?: Date | Date[] | null;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  className = '',
  locale = 'en-US',
  theme,
  showWeekNumbers = false,
  renderDay,
  ...calendarProps
}) => {
  const {
    currentMonth,
    calendarGrid,
    view,
    setView,
    yearsRange,
    goToNextMonth,
    goToPreviousMonth,
    goToMonth,
    selectDate
  } = useCalendar(calendarProps);

  const weekdays = getWeekdaysInfo(locale, 'short', calendarProps.weekStartsOn);
  const monthNames = getMonthsInfo(locale, 'short');

  const handleMonthClick = (idx: number) => {
    goToMonth(idx, currentMonth.getFullYear());
  };

  const handleYearClick = (year: number) => {
    goToMonth(currentMonth.getMonth(), year);
  };

  return (
    <div className={`rdp-container ${theme === 'dark' ? 'rdp-dark' : ''} ${className}`}>
      <div className="rdp-header">
        <button
          className="rdp-button"
          onClick={goToPreviousMonth}
          aria-label="Previous"
          type="button"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
        </button>

        <div className="rdp-header-selectors">
          <button
            type="button"
            className="rdp-header-btn"
            onClick={() => setView(view === 'months' ? 'days' : 'months')}
          >
            {getMonthName(currentMonth, locale, 'long')}
          </button>
          <button
            type="button"
            className="rdp-header-btn"
            onClick={() => setView(view === 'years' ? 'days' : 'years')}
          >
            {currentMonth.getFullYear()}
          </button>
        </div>

        <button
          className="rdp-button"
          onClick={goToNextMonth}
          aria-label="Next"
          type="button"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
        </button>
      </div>

      <div className="rdp-body">
        {view === 'days' && (
          <div className={`rdp-grid ${showWeekNumbers ? 'rdp-show-weeks' : ''}`}>
            {showWeekNumbers && (
              <div className="rdp-day-header rdp-week-header" aria-hidden="true">
                #
              </div>
            )}
            {weekdays.map((day) => (
              <div key={day} className="rdp-day-header" aria-hidden="true">
                {day}
              </div>
            ))}

            {calendarGrid.map((row: any[], rowIndex: number) => (
              <React.Fragment key={rowIndex}>
                {showWeekNumbers && (
                  <div className="rdp-week-number" aria-hidden="true">
                    {getWeekNumber(row[0].date)}
                  </div>
                )}
                {row.map((dayData: any, colIndex: number) => (
                  <button
                    key={`${rowIndex}-${colIndex}`}
                    className="rdp-day"
                    disabled={dayData.isDisabled}
                    data-selected={dayData.isSelected}
                    data-today={dayData.isToday}
                    data-current-month={dayData.isCurrentMonth}
                    data-in-range={dayData.isInRange || false}
                    data-range-start={dayData.isRangeStart || false}
                    data-range-end={dayData.isRangeEnd || false}
                    onClick={() => selectDate(dayData.date)}
                    type="button"
                    aria-label={dayData.date.toDateString()}
                    aria-selected={dayData.isSelected}
                  >
                    {renderDay ? renderDay(dayData.date, dayData.isSelected) : dayData.date.getDate()}
                  </button>
                ))}
              </React.Fragment>
            ))}
          </div>
        )}

        {view === 'months' && (
          <div className="rdp-month-grid">
            {monthNames.map((name: string, idx: number) => (
              <button
                key={name}
                type="button"
                className="rdp-month-btn"
                data-active={currentMonth.getMonth() === idx}
                onClick={() => handleMonthClick(idx)}
              >
                {name}
              </button>
            ))}
          </div>
        )}

        {view === 'years' && (
          <div className="rdp-year-grid">
            {yearsRange.map((yr: number) => (
              <button
                key={yr}
                type="button"
                className="rdp-year-btn"
                data-active={currentMonth.getFullYear() === yr}
                onClick={() => handleYearClick(yr)}
              >
                {yr}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
