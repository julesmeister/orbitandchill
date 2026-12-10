/* eslint-disable @typescript-eslint/no-unused-vars */

import { RiDeleteBinLine, RiEditLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Person } from '@/types/people';

interface PersonDropdownProps {
  person: Person;
  isDefault: boolean;
  isDeleting: boolean;
  onSetDefault: (personId: string) => void;
  onEdit: (person: Person) => void;
  onDelete: (person: Person) => void;
}

const PersonDropdown: React.FC<PersonDropdownProps> = ({
  person,
  isDefault,
  isDeleting,
  onSetDefault,
  onEdit,
  onDelete
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Update menu position when opening
  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setMenuPosition({
        top: rect.bottom + 8,
        left: rect.right - 192 // 192px = w-48 (48 * 4)
      });
    }
  }, [isOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node) &&
          buttonRef.current && !buttonRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const menuContent = isOpen ? (
    <div
      ref={dropdownRef}
      className="w-48 rounded-md bg-background-primary-default shadow-xl ring-1 ring-black ring-opacity-5 focus:outline-none"
      style={{
        position: 'fixed',
        top: `${menuPosition.top}px`,
        left: `${menuPosition.left}px`,
        zIndex: 99999
      }}
    >
      <div className="py-1">
        {!isDefault && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSetDefault(person.id);
              setIsOpen(false);
            }}
            className="group flex items-center w-full px-4 py-2 text-sm text-text-secondary hover:bg-background-secondary-hover"
          >
            <svg className="mr-3 h-4 w-4 text-text-tertiary group-hover:text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
            Set as Default
          </button>
        )}

        <Button
          variant="ghost"
          size="small"
          leadingIcon={RiEditLine}
          className="w-full"
          onClick={(e) => {
            e.stopPropagation();
            onEdit(person);
            setIsOpen(false);
          }}
        >
          Edit
        </Button>

        <Button
          variant="ghost"
          size="small"
          leadingIcon={RiDeleteBinLine}
          className="w-full"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(person);
            setIsOpen(false);
          }}
          disabled={isDeleting}
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </Button>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="p-1 rounded-full hover:bg-background-secondary-hover transition-colors duration-200"
      >
        <svg className="w-4 h-4 text-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
        </svg>
      </button>

      {typeof document !== 'undefined' && menuContent && createPortal(menuContent, document.body)}
    </>
  );
};

export default PersonDropdown;