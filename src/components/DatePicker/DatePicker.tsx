import React from 'react';
import { useCalendar, UseCalendarProps, CalendarDay, SelectDateOptions } from '../../hooks/useCalendar';
import { getMonthName, getWeekdaysInfo, getMonthsInfo } from '../../utils/formatters';
import { getWeekNumber, startOfDay } from '../../utils/dateHelpers';
import '../../styles/theme.css';

export interface DatePickerProps extends Omit<UseCalendarProps, 'selectedDate'> {
  className?: string;
  locale?: string;
  theme?: 'light' | 'dark';
  showWeekNumbers?: boolean;
  /** Takvim altinda Bugun butonu */
  showTodayButton?: boolean;
  /** Range seciminde yan yana gosterilecek ay sayisi */
  numberOfMonths?: 1 | 2;
  renderDay?: (date: Date, isSelected: boolean) => React.ReactNode;
  selectedDate?: Date | Date[] | null;
  /** Bugun butonu metni */
  todayLabel?: string;
}

interface MonthPanelProps {
  month: Date;
  grid: CalendarDay[][];
  locale: string;
  showWeekNumbers: boolean;
  weekdays: string[];
  showPrev: boolean;
  showNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onOpenMonths: () => void;
  onOpenYears: () => void;
  onSelectDate: (date: Date, options?: SelectDateOptions) => void;
  renderDay?: (date: Date, isSelected: boolean) => React.ReactNode;
}

const MonthPanel: React.FC<MonthPanelProps> = ({
  month,
  grid,
  locale,
  showWeekNumbers,
  weekdays,
  showPrev,
  showNext,
  onPrev,
  onNext,
  onOpenMonths,
  onOpenYears,
  onSelectDate,
  renderDay,
}) => (
  <div className="rdp-month">
    <div className="rdp-header">
      {showPrev ? (
        <button
          className="rdp-button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onPrev();
          }}
          aria-label="Previous"
          type="button"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
        </button>
      ) : (
        <span className="rdp-header-spacer" aria-hidden="true" />
      )}

      <div className="rdp-header-selectors">
        <button type="button" className="rdp-header-btn" onClick={onOpenMonths}>
          {getMonthName(month, locale, 'long')}
        </button>
        <button type="button" className="rdp-header-btn" onClick={onOpenYears}>
          {month.getFullYear()}
        </button>
      </div>

      {showNext ? (
        <button
          className="rdp-button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onNext();
          }}
          aria-label="Next"
          type="button"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
        </button>
      ) : (
        <span className="rdp-header-spacer" aria-hidden="true" />
      )}
    </div>

    <div className="rdp-body">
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

        {grid.map((row, rowIndex) => (
          <React.Fragment key={rowIndex}>
            {showWeekNumbers && (
              <div className="rdp-week-number" aria-hidden="true">
                {getWeekNumber(row[0].date)}
              </div>
            )}
            {row.map((dayData, colIndex) => (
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
                onClick={(e) =>
                  onSelectDate(dayData.date, { additive: e.ctrlKey || e.metaKey })
                }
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
    </div>
  </div>
);

export const DatePicker: React.FC<DatePickerProps> = ({
  className = '',
  locale = 'en-US',
  theme,
  showWeekNumbers = false,
  showTodayButton = false,
  numberOfMonths = 1,
  renderDay,
  todayLabel,
  ...calendarProps
}) => {
  const {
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
  } = useCalendar(calendarProps);

  const weekdays = getWeekdaysInfo(locale, 'short', calendarProps.weekStartsOn);
  const monthNames = getMonthsInfo(locale, 'short');
  const isDual = numberOfMonths === 2;
  const resolvedTodayLabel = todayLabel || (locale.startsWith('tr') ? 'Bugün' : 'Today');

  const handleMonthClick = (idx: number) => {
    goToMonth(idx, currentMonth.getFullYear());
  };

  const handleYearClick = (year: number) => {
    goToMonth(currentMonth.getMonth(), year);
  };

  const handleToday = () => {
    const today = startOfDay(new Date());
    goToMonth(today.getMonth(), today.getFullYear());
    setView('days');
    selectDate(today);
  };

  return (
    <div
      className={`rdp-container ${theme === 'dark' ? 'rdp-dark' : ''} ${isDual ? 'rdp-dual' : ''} ${className}`}
    >
      {view === 'days' ? (
        <div className={`rdp-months${isDual ? ' rdp-months--dual' : ''}`}>
          <MonthPanel
            month={currentMonth}
            grid={calendarGrid}
            locale={locale}
            showWeekNumbers={showWeekNumbers}
            weekdays={weekdays}
            showPrev
            showNext={!isDual}
            onPrev={goToPreviousMonth}
            onNext={goToNextMonth}
            onOpenMonths={() => setView('months')}
            onOpenYears={() => setView('years')}
            onSelectDate={selectDate}
            renderDay={renderDay}
          />
          {isDual && (
            <MonthPanel
              month={nextMonth}
              grid={nextMonthGrid}
              locale={locale}
              showWeekNumbers={showWeekNumbers}
              weekdays={weekdays}
              showPrev={false}
              showNext
              onPrev={goToPreviousMonth}
              onNext={goToNextMonth}
              onOpenMonths={() => setView('months')}
              onOpenYears={() => setView('years')}
              onSelectDate={selectDate}
              renderDay={renderDay}
            />
          )}
        </div>
      ) : (
        <>
          <div className="rdp-header">
            <button className="rdp-button" onClick={goToPreviousMonth} aria-label="Previous" type="button">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <div className="rdp-header-selectors">
              <button type="button" className="rdp-header-btn" onClick={() => setView(view === 'months' ? 'days' : 'months')}>
                {getMonthName(currentMonth, locale, 'long')}
              </button>
              <button type="button" className="rdp-header-btn" onClick={() => setView(view === 'years' ? 'days' : 'years')}>
                {currentMonth.getFullYear()}
              </button>
            </div>
            <button className="rdp-button" onClick={goToNextMonth} aria-label="Next" type="button">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
            </button>
          </div>
          <div className="rdp-body">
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
        </>
      )}

      {showTodayButton && view === 'days' && (
        <div className="rdp-today-bar">
          <button type="button" className="rdp-today-btn" onClick={handleToday}>
            {resolvedTodayLabel}
          </button>
        </div>
      )}
    </div>
  );
};
