/**
 * Error utilities test suite
 */

import {
  createAppError,
  isStorageError,
  getErrorMessage,
  retryWithBackoff,
  safeAsync,
  reportError,
  getStoredErrors,
  clearStoredErrors
} from '@/lib/error-utils'

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn()
}

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage
})

describe('Error Utils', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockLocalStorage.getItem.mockReturnValue('[]')
  })

  describe('createAppError', () => {
    it('should create an app error with all properties', () => {
      const error = createAppError('STORAGE_ERROR', 'Test error', { test: true })
      
      expect(error.code).toBe('STORAGE_ERROR')
      expect(error.message).toBe('Test error')
      expect(error.details).toEqual({ test: true })
      expect(error.timestamp).toBeInstanceOf(Date)
    })

    it('should include stack trace from original error', () => {
      const originalError = new Error('Original error')
      const error = createAppError('UNKNOWN_ERROR', 'Test error', null, originalError)
      
      expect(error.stack).toBe(originalError.stack)
    })
  })

  describe('isStorageError', () => {
    it('should identify QuotaExceededError', () => {
      const error = new DOMException('Quota exceeded', 'QuotaExceededError')
      expect(isStorageError(error)).toBe(true)
    })

    it('should identify DataError', () => {
      const error = new DOMException('Data error', 'DataError')
      expect(isStorageError(error)).toBe(true)
    })

    it('should not identify regular errors', () => {
      const error = new Error('Regular error')
      expect(isStorageError(error)).toBe(false)
    })
  })

  describe('getErrorMessage', () => {
    it('should return Japanese message for QuotaExceededError', () => {
      const error = new Error('Quota exceeded')
      error.name = 'QuotaExceededError'
      
      const message = getErrorMessage(error)
      expect(message).toBe('ストレージの容量が不足しています。不要なデータを削除してください。')
    })

    it('should return Japanese message for DataError', () => {
      const error = new Error('Data error')
      error.name = 'DataError'
      
      const message = getErrorMessage(error)
      expect(message).toBe('データが破損している可能性があります。アプリを再起動してください。')
    })

    it('should return error message for regular errors', () => {
      const error = new Error('Test error')
      
      const message = getErrorMessage(error)
      expect(message).toBe('Test error')
    })

    it('should return string as is', () => {
      const message = getErrorMessage('Test string error')
      expect(message).toBe('Test string error')
    })

    it('should return default message for unknown errors', () => {
      const message = getErrorMessage({})
      expect(message).toBe('予期しないエラーが発生しました。')
    })
  })

  describe('retryWithBackoff', () => {
    it('should succeed on first try', async () => {
      const mockFn = jest.fn().mockResolvedValue('success')
      
      const result = await retryWithBackoff(mockFn, 3, 100)
      
      expect(result).toBe('success')
      expect(mockFn).toHaveBeenCalledTimes(1)
    })

    it('should retry on failure and eventually succeed', async () => {
      const mockFn = jest.fn()
        .mockRejectedValueOnce(new Error('First failure'))
        .mockRejectedValueOnce(new Error('Second failure'))
        .mockResolvedValue('success')
      
      const result = await retryWithBackoff(mockFn, 3, 10)
      
      expect(result).toBe('success')
      expect(mockFn).toHaveBeenCalledTimes(3)
    })

    it('should throw last error after max retries', async () => {
      const mockFn = jest.fn().mockRejectedValue(new Error('Persistent failure'))
      
      await expect(retryWithBackoff(mockFn, 2, 10)).rejects.toThrow('Persistent failure')
      expect(mockFn).toHaveBeenCalledTimes(3) // Initial + 2 retries
    })
  })

  describe('safeAsync', () => {
    it('should return data on success', async () => {
      const mockFn = jest.fn().mockResolvedValue('success')
      const safeFn = safeAsync(mockFn)
      
      const result = await safeFn('arg1', 'arg2')
      
      expect(result.data).toBe('success')
      expect(result.error).toBeUndefined()
      expect(mockFn).toHaveBeenCalledWith('arg1', 'arg2')
    })

    it('should return error on failure', async () => {
      const mockFn = jest.fn().mockRejectedValue(new Error('Test error'))
      const safeFn = safeAsync(mockFn)
      
      const result = await safeFn()
      
      expect(result.data).toBeUndefined()
      expect(result.error).toBeDefined()
      expect(result.error?.message).toBe('Test error')
    })
  })

  describe('reportError', () => {
    it('should store error in localStorage', () => {
      const error = createAppError('TEST_ERROR', 'Test error')
      
      reportError(error)
      
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        'app_errors',
        expect.stringContaining('TEST_ERROR')
      )
    })

    it('should handle localStorage errors gracefully', () => {
      mockLocalStorage.setItem.mockImplementation(() => {
        throw new Error('Storage error')
      })
      
      const error = createAppError('TEST_ERROR', 'Test error')
      
      expect(() => reportError(error)).not.toThrow()
    })
  })

  describe('getStoredErrors', () => {
    it('should return stored errors', () => {
      const storedErrors = [
        createAppError('TEST_ERROR', 'Test error 1'),
        createAppError('TEST_ERROR', 'Test error 2')
      ]
      
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(storedErrors))
      
      const errors = getStoredErrors()
      
      expect(errors).toHaveLength(2)
      expect(errors[0].message).toBe('Test error 1')
    })

    it('should return empty array on localStorage error', () => {
      mockLocalStorage.getItem.mockImplementation(() => {
        throw new Error('Storage error')
      })
      
      const errors = getStoredErrors()
      
      expect(errors).toEqual([])
    })
  })

  describe('clearStoredErrors', () => {
    it('should remove errors from localStorage', () => {
      clearStoredErrors()
      
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('app_errors')
    })

    it('should handle localStorage errors gracefully', () => {
      mockLocalStorage.removeItem.mockImplementation(() => {
        throw new Error('Storage error')
      })
      
      expect(() => clearStoredErrors()).not.toThrow()
    })
  })
})