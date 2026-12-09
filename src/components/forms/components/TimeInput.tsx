/* eslint-disable @typescript-eslint/no-unused-vars */

import React, { useState, useRef, useEffect, useCallback } from 'react';

interface TimeInputProps {
  timeInput: { hours: string; minutes: string; period: 'AM' | 'PM' };
  onTimeChange: (field: 'hours' | 'minutes' | 'period', value: string) => void;
  required?: boolean;
}

const minutesOptions = Array.from({ length: 60 }, (_, i) => 
  i.toString().padStart(2, '0')
);

export const TimeInput: React.FC<TimeInputProps> = ({ 
  timeInput, 
  onTimeChange,
  required = false 
}) => {
  const [showMinutesPicker, setShowMinutesPicker] = useState(false);
  const minutesInputRef = useRef<HTMLInputElement>(null);
  const minutesDropdownRef = useRef<HTMLDivElement>(null);

  const handleMinuteSelect = useCallback((minute: string) => {
    onTimeChange('minutes', minute);
    setShowMinutesPicker(false);
    minutesInputRef.current?.blur();
  }, [onTimeChange]);

  // Close minutes picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        minutesDropdownRef.current &&
        !minutesDropdownRef.current.contains(event.target as Node) &&
        minutesInputRef.current &&
        !minutesInputRef.current.contains(event.target as Node)
      ) {
        setShowMinutesPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="p-4 border-b border-separator-border relative z-40"
      style={{ 
        zIndex: 1000,
        isolation: 'isolate',
        transform: 'translateZ(0)'
      }}
    >
      <label className="synapsas-label mb-3 block">
        Time of Birth {required && <span className="text-text-error-primary">*</span>}
      </label>
      <div className="flex items-center space-x-3">
        <input
          type="number"
          min="1"
          max="12"
          value={timeInput.hours}
          onChange={(e) => onTimeChange('hours', e.target.value)}
          placeholder="12"
          className="synapsas-time-input w-16 text-center"
          required={required}
        />
        <span className="text-xl font-bold text-text-tertiary">:</span>
        <div 
          className="relative" 
          style={{ 
            zIndex: 10000,
            isolation: 'isolate',
            transform: 'translateZ(0)'
          }}
        >
          <input
            ref={minutesInputRef}
            type="text"
            value={timeInput.minutes}
            onChange={(e) => {
              const value = e.target.value;
              // Allow empty string, or 1-2 digits with valid minute values (00-59)
              if (value === '' || (/^\d{1,2}$/.test(value) && parseInt(value) <= 59)) {
                onTimeChange('minutes', value);
              }
            }}
            onFocus={() => setShowMinutesPicker(true)}
            onBlur={(e) => {
              // Small delay to allow clicking on dropdown options
              setTimeout(() => {
                if (!minutesDropdownRef.current?.contains(document.activeElement)) {
                  const value = e.target.value;
                  if (value.length === 1 && /^\d$/.test(value)) {
                    onTimeChange('minutes', value.padStart(2, '0'));
                  }
                }
              }, 150);
            }}
            placeholder="00"
            className="synapsas-time-input w-16 text-center"
            maxLength={2}
            required={required}
          />
          
          {/* Minutes Picker Dropdown */}
          {showMinutesPicker && (
            <div
              ref={minutesDropdownRef}
              className="absolute bg-background-primary-default border max-h-48 overflow-y-auto"
              style={{ 
                top: '100%',
                left: '0',
                width: '240px',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                borderRadius: '0',
                zIndex: 9999,
                transform: 'translateZ(0)',
                isolation: 'isolate',
                position: 'absolute'
              }}
            >
              <div className="grid grid-cols-6 gap-0">
                {minutesOptions.map((minute) => (
                  <button
                    key={minute}
                    type="button"
                    onClick={() => handleMinuteSelect(minute)}
                    className={`
                      w-full h-10 text-sm font-medium border-b border-r border-separator-border transition-all duration-200 ease-in-out
                      ${timeInput.minutes === minute 
                        ? 'bg-gray-900 text-text-white font-semibold' 
                        : 'text-text-primary bg-transparent hover:bg-background-secondary-hover'
                      }
                    `}
                    style={{ borderRadius: '0' }}
                  >
                    {minute}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="flex bg-background-primary-default">
          <button
            type="button"
            onClick={() => onTimeChange('period', 'AM')}
            className={`group relative px-3 py-3 text-sm font-semibold border border-separator-border transition-all duration-300 overflow-hidden ${
              timeInput.period === 'AM' 
                ? 'bg-text-primary text-text-white' 
                : 'bg-background-primary-default text-text-primary hover:bg-accent-600 hover:text-text-white'
            }`}
            style={{ height: '56px' }}
          >
            {/* Animated background gradient for inactive state */}
            {timeInput.period !== 'AM' && (
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-200/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            )}
            <span className="relative">AM</span>
          </button>
          <button
            type="button"
            onClick={() => onTimeChange('period', 'PM')}
            className={`group relative px-3 py-3 text-sm font-semibold border-t border-r border-b border-separator-border transition-all duration-300 overflow-hidden ${
              timeInput.period === 'PM' 
                ? 'bg-text-primary text-text-white' 
                : 'bg-background-primary-default text-text-primary hover:bg-accent-600 hover:text-text-white'
            }`}
            style={{ height: '56px' }}
          >
            {/* Animated background gradient for inactive state */}
            {timeInput.period !== 'PM' && (
              <div className="absolute inset-0 bg-gradient-to-l from-transparent via-purple-200/20 to-transparent translate-x-[100%] group-hover:translate-x-[-100%] transition-transform duration-700"></div>
            )}
            <span className="relative">PM</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TimeInput;