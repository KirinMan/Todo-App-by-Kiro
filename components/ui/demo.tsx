'use client'

import React, { useState } from 'react'
import { Button } from './button'
import { Input } from './input'
import { Modal } from './modal'
import { Dropdown, DropdownOption } from './dropdown'
import { Badge } from './badge'
import { LoadingSpinner } from './loading-spinner'
import { Toast, ToastContainer, ToastProps } from './toast'

export const UIDemo: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [selectedValue, setSelectedValue] = useState('')
  const [toasts, setToasts] = useState<ToastProps[]>([])

  const dropdownOptions: DropdownOption[] = [
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
    { value: 'option3', label: 'Option 3', disabled: true },
  ]

  const addToast = (type: 'success' | 'error' | 'warning' | 'info') => {
    const id = Math.random().toString(36).substr(2, 9)
    const newToast: ToastProps = {
      id,
      type,
      title: `${type.charAt(0).toUpperCase() + type.slice(1)} Toast`,
      message: `This is a ${type} toast message`,
      onClose: (id: string) => {
        setToasts(prev => prev.filter(toast => toast.id !== id))
      }
    }
    setToasts(prev => [...prev, newToast])
  }

  return (
    <div className="p-8 space-y-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">UI Components Demo</h1>
      
      {/* Buttons */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200">Buttons</h2>
        <div className="flex flex-wrap gap-4">
          <Button variant="primary">Primary Button</Button>
          <Button variant="secondary">Secondary Button</Button>
          <Button variant="danger">Danger Button</Button>
          <Button variant="ghost">Ghost Button</Button>
          <Button loading>Loading Button</Button>
          <Button disabled>Disabled Button</Button>
        </div>
        <div className="flex flex-wrap gap-4">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </section>

      {/* Inputs */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200">Inputs</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Basic Input"
            placeholder="Enter some text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <Input
            label="Input with Error"
            error="This field is required"
            placeholder="Enter some text"
          />
          <Input
            label="Input with Helper Text"
            helperText="This is some helpful information"
            placeholder="Enter some text"
          />
          <Input
            label="Disabled Input"
            disabled
            placeholder="This is disabled"
          />
        </div>
      </section>

      {/* Dropdown */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200">Dropdown</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Dropdown
            label="Select an option"
            options={dropdownOptions}
            value={selectedValue}
            onSelect={setSelectedValue}
            placeholder="Choose an option"
          />
          <Dropdown
            label="Dropdown with Error"
            options={dropdownOptions}
            value=""
            onSelect={() => {}}
            error="Please select an option"
          />
        </div>
      </section>

      {/* Badges */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200">Badges</h2>
        <div className="flex flex-wrap gap-4">
          <Badge variant="default">Default</Badge>
          <Badge variant="primary">Primary</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="danger">Danger</Badge>
        </div>
        <div className="flex flex-wrap gap-4">
          <Badge size="sm">Small</Badge>
          <Badge size="md">Medium</Badge>
          <Badge size="lg">Large</Badge>
        </div>
      </section>

      {/* Loading Spinner */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200">Loading Spinner</h2>
        <div className="flex flex-wrap gap-8 items-center">
          <LoadingSpinner size="sm" />
          <LoadingSpinner size="md" />
          <LoadingSpinner size="lg" />
          <LoadingSpinner size="xl" />
        </div>
      </section>

      {/* Modal */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200">Modal</h2>
        <Button onClick={() => setIsModalOpen(true)}>Open Modal</Button>
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Demo Modal"
          size="md"
        >
          <div className="space-y-4">
            <p className="text-gray-600 dark:text-gray-400">
              This is a demo modal. You can put any content here.
            </p>
            <div className="flex gap-2">
              <Button variant="primary" onClick={() => setIsModalOpen(false)}>
                Confirm
              </Button>
              <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </Modal>
      </section>

      {/* Toasts */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200">Toasts</h2>
        <div className="flex flex-wrap gap-4">
          <Button onClick={() => addToast('success')}>Success Toast</Button>
          <Button onClick={() => addToast('error')}>Error Toast</Button>
          <Button onClick={() => addToast('warning')}>Warning Toast</Button>
          <Button onClick={() => addToast('info')}>Info Toast</Button>
        </div>
      </section>

      {/* Toast Container */}
      <ToastContainer toasts={toasts} position="top-right" />
    </div>
  )
}