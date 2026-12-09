/* eslint-disable @typescript-eslint/no-unused-vars */

import React, { useState, useRef, useEffect, useCallback } from 'react';

interface DateInputProps {
  dateInput: { month: string; day: string; year: string };
  onDateChange: (field: 'month' | 'day' | 'year', value: string) => void;
  required?: boolean;
}

const months = [
  { value: '1', label: 'January' },
  { value: '2', label: 'February' },
  { value: '3', label: 'March' },
  { value: '4', label: 'April' },
  { value: '5', label: 'May' },
  { value: '6', label: 'June' },
  { value: '7', label: 'July' },
  { value: '8', label: 'August' },
  { value: '9', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' }
];

export const DateInput: React.FC<DateInputProps> = ({ 
  dateInput, 
  onDateChange,
  required = false 
}) => {
  const [showMonthDropdown, setShowMonthDropdown] = useState(false);
  const monthDropdownRef = useRef<HTMLDivElement>(null);

  const getMonthLabel = useCallback((value: string) => {
    if (!value) return 'Month';
    const month = months.find(m => m.value === value);
    return month ? month.label : 'Month';
  }, []);

  const handleMonthSelect = useCallback((value: string) => {
    onDateChange('month', value);
    setShowMonthDropdown(false);
  }, [onDateChange]);

  // Close month dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (monthDropdownRef.current && !monthDropdownRef.current.contains(event.target as Node)) {
        setShowMonthDropdown(false);
      }
    };

    if (showMonthDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showMonthDropdown]);

  return (
    <div className="p-4 border-b border-separator-border relative z-50"
      style={{ 
        zIndex: 1200,
        isolation: 'isolate',
        transform: 'translateZ(0)'
      }}
    >
      <label className="synapsas-label mb-3 block">
        Date of Birth {required && <span className="text-text-error-primary">*</span>}
      </label>
      <div className="grid grid-cols-5 gap-3">
        <div className="col-span-2 relative z-60" ref={monthDropdownRef}
          style={{ 
            zIndex: 1201,
            isolation: 'isolate',
            transform: 'translateZ(0)'
          }}
        >
          <label className="block text-xs font-medium text-text-secondary mb-1">Month</label>
          <div className="synapsas-date-field">
            <button
              type="button"
              onClick={() => setShowMonthDropdown(!showMonthDropdown)}
              className="synapsas-date-select"
            >
              <span className={dateInput.month ? 'text-text-primary' : 'text-text-tertiary'}>
                {getMonthLabel(dateInput.month)}
              </span>
              <svg className="w-4 h-4 text-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {showMonthDropdown && (
              <div className="synapsas-month-dropdown">
                {months.map((month) => (
                  <button
                    key={month.value}
                    type="button"
                    onClick={() => handleMonthSelect(month.value)}
                    className={`synapsas-month-option ${dateInput.month === month.value ? 'selected' : ''}`}
                  >
                    {month.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div
          style={{ 
            zIndex: 1100,
            isolation: 'isolate',
            transform: 'translateZ(0)'
          }}
        >
          <label className="block text-xs font-medium text-text-secondary mb-1">Day</label>
          <div className="synapsas-date-field">
            <input
              type="number"
              min="1"
              max="31"
              value={dateInput.day}
              onChange={(e) => onDateChange('day', e.target.value)}
              placeholder="Day"
              className="synapsas-date-input"
              required={required}
            />
          </div>
        </div>
        <div className="col-span-2"
          style={{ 
            zIndex: 1099,
            isolation: 'isolate',
            transform: 'translateZ(0)'
          }}
        >
          <label className="block text-xs font-medium text-text-secondary mb-1">Year</label>
          <div className="synapsas-date-field">
            <input
              type="number"
              min="1900"
              max="2030"
              value={dateInput.year}
              onChange={(e) => onDateChange('year', e.target.value)}
              placeholder="Year"
              className="synapsas-date-input"
              required={required}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DateInput;