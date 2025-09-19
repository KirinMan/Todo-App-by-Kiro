import React, { useState, useRef, useEffect } from 'react'
import { clsx } from 'clsx'

export interface DropdownOption {
  value: string
  label: string
  disabled?: boolean
}

export interface DropdownProps {
  options: DropdownOption[]
  value?: string
  placeholder?: string
  onSelect: (value: string) => void
  disabled?: boolean
  className?: string
  label?: string
  error?: string
}

export const Dropdown: React.FC<DropdownProps> = ({
  options,
  value,
  placeholder = 'Select an option',
  onSelect,
  disabled = false,
  className,
  label,
  error
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [focusedIndex, setFocusedIndex] = useState(-1)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const selectedOption = options.find(option => option.value === value)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setFocusedIndex(-1)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleKeyDown = (event: React.KeyboardEvent) => {
    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (!isOpen) {
          setIsOpen(true)
          setFocusedIndex(0)
        } else if (focusedIndex >= 0) {
          const option = options[focusedIndex]
          if (!option.disabled) {
            onSelect(option.value)
            setIsOpen(false)
            setFocusedIndex(-1)
            buttonRef.current?.focus()
          }
        }
        break
      case 'Escape':
        setIsOpen(false)
        setFocusedIndex(-1)
        buttonRef.current?.focus()
        break
      case 'ArrowDown':
        event.preventDefault()
        if (!isOpen) {
          setIsOpen(true)
          setFocusedIndex(0)
        } else {
          const nextIndex = Math.min(focusedIndex + 1, options.length - 1)
          setFocusedIndex(nextIndex)
        }
        break
      case 'ArrowUp':
        event.preventDefault()
        if (isOpen) {
          const prevIndex = Math.max(focusedIndex - 1, 0)
          setFocusedIndex(prevIndex)
        }
        break
    }
  }

  const handleOptionClick = (option: DropdownOption) => {
    if (!option.disabled) {
      onSelect(option.value)
      setIsOpen(false)
      setFocusedIndex(-1)
      buttonRef.current?.focus()
    }
  }

  const dropdownId = `dropdown-${Math.random().toString(36).substr(2, 9)}`
  const errorId = error ? `${dropdownId}-error` : undefined

  return (
    <div className={clsx('relative w-full', className)} ref={dropdownRef}>
      {label && (
        <label
          htmlFor={dropdownId}
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
        >
          {label}
        </label>
      )}
      
      <button
        ref={buttonRef}
        id={dropdownId}
        type="button"
        className={clsx(
          'flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100',
          error && 'border-red-500 focus:ring-red-500 dark:border-red-400'
        )}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={errorId}
      >
        <span className={clsx(
          selectedOption ? 'text-gray-900 dark:text-gray-100' : 'text-gray-400 dark:text-gray-500'
        )}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <svg
          className={clsx(
            'h-4 w-4 transition-transform text-gray-400',
            isOpen && 'rotate-180'
          )}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <ul
          ref={listRef}
          className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto dark:bg-gray-800 dark:border-gray-600"
          role="listbox"
          aria-labelledby={dropdownId}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              className={clsx(
                'px-3 py-2 text-sm cursor-pointer select-none',
                option.disabled
                  ? 'text-gray-400 cursor-not-allowed dark:text-gray-500'
                  : 'text-gray-900 hover:bg-gray-100 dark:text-gray-100 dark:hover:bg-gray-700',
                index === focusedIndex && !option.disabled && 'bg-blue-100 dark:bg-blue-900',
                value === option.value && 'bg-blue-50 text-blue-900 dark:bg-blue-800 dark:text-blue-100'
              )}
              onClick={() => handleOptionClick(option)}
              role="option"
              aria-selected={value === option.value}
            >
              {option.label}
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p id={errorId} className="mt-1 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

Dropdown.displayName = 'Dropdown'