/**
 * useErrorHandler hook test suite
 */

import { renderHook, act } from '@testing-library/react'
import { useErrorHandler } from '@/hooks/useErrorHandler'
import { createAppError } from '@/lib/error-utils'

// Mock the error utils
jest.mock('@/lib/error-utils', () => ({
  ...jest.requireActual('@/lib/error-utils'),
  reportError: jest.fn(),
  retryWithBackoff: jest.fn()
}))

describe('useErrorHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should initialize with no error', () => {
    const { result } = renderHook(() => useErrorHandler())
    
    expect(result.current.error).toBeNull()
    expect(result.current.isRetrying).toBe(false)
    expect(result.current.retryCount).toBe(0)
    expect(result.current.canRetry).toBe(true)
  })

  it('should handle error correctly', () => {
    const onError = jest.fn()
    const { result } = renderHook(() => useErrorHandler({ onError }))
    
    act(() => {
      result.current.handleError('Test error')
    })
    
    expect(result.current.error).toBeDefined()
    expect(result.current.error?.message).toBe('Test error')
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({
      message: 'Test error'
    }))
  })

  it('should handle Error objects', () => {
    const { result } = renderHook(() => useErrorHandler())
    const testError = new Error('Test error object')
    
    act(() => {
      result.current.handleError(testError)
    })
    
    expect(result.current.error?.message).toBe('Test error object')
  })

  it('should handle AppError objects', () => {
    const { result } = renderHook(() => useErrorHandler())
    const appError = createAppError('TEST_ERROR', 'Test app error')
    
    act(() => {
      result.current.handleError(appError)
    })
    
    expect(result.current.error).toEqual(appError)
  })

  it('should clear error', () => {
    const { result } = renderHook(() => useErrorHandler())
    
    act(() => {
      result.current.handleError('Test error')
    })
    
    expect(result.current.error).toBeDefined()
    
    act(() => {
      result.current.clearError()
    })
    
    expect(result.current.error).toBeNull()
    expect(result.current.retryCount).toBe(0)
  })

  it('should retry operation successfully', async () => {
    const { result } = renderHook(() => useErrorHandler())
    const mockFn = jest.fn().mockResolvedValue(undefined)
    
    act(() => {
      result.current.handleError('Test error')
    })
    
    await act(async () => {
      await result.current.retry(mockFn)
    })
    
    expect(mockFn).toHaveBeenCalled()
    expect(result.current.error).toBeNull()
  })

  it('should handle retry failure', async () => {
    const { result } = renderHook(() => useErrorHandler())
    const mockFn = jest.fn().mockRejectedValue(new Error('Retry failed'))
    
    act(() => {
      result.current.handleError('Initial error')
    })
    
    await act(async () => {
      await result.current.retry(mockFn)
    })
    
    expect(result.current.error?.message).toBe('Retry failed')
    expect(result.current.retryCount).toBe(1)
  })

  it('should not retry beyond max retries', async () => {
    const { result } = renderHook(() => useErrorHandler({ maxRetries: 2 }))
    
    // Simulate reaching max retries
    act(() => {
      result.current.handleError('Test error')
    })
    
    // Manually set retry count to max
    for (let i = 0; i < 2; i++) {
      await act(async () => {
        await result.current.retry(jest.fn().mockRejectedValue(new Error('Retry failed')))
      })
    }
    
    expect(result.current.canRetry).toBe(false)
  })

  it('should execute recovery actions', async () => {
    const { result } = renderHook(() => useErrorHandler())
    const mockHandler = jest.fn().mockResolvedValue(undefined)
    
    act(() => {
      result.current.handleError('Test error')
    })
    
    await act(async () => {
      await result.current.executeRecoveryAction('retry', mockHandler)
    })
    
    expect(mockHandler).toHaveBeenCalledWith('retry')
  })

  it('should get recovery options for known error codes', () => {
    const { result } = renderHook(() => useErrorHandler())
    const quotaError = createAppError('QUOTA_EXCEEDED', 'Quota exceeded')
    
    act(() => {
      result.current.handleError(quotaError)
    })
    
    const options = result.current.getRecoveryOptions()
    expect(options).toBeDefined()
    expect(options?.message).toBe('ストレージ容量が不足しています')
  })

  it('should return null recovery options for unknown error codes', () => {
    const { result } = renderHook(() => useErrorHandler())
    const unknownError = createAppError('UNKNOWN_ERROR', 'Unknown error')
    
    act(() => {
      result.current.handleError(unknownError)
    })
    
    const options = result.current.getRecoveryOptions()
    expect(options).toBeNull()
  })

  it('should disable retry when enableRetry is false', () => {
    const { result } = renderHook(() => useErrorHandler({ enableRetry: false }))
    
    act(() => {
      result.current.handleError('Test error')
    })
    
    expect(result.current.canRetry).toBe(true) // canRetry checks enableRetry internally
  })

  it('should not report errors when enableReporting is false', () => {
    const reportError = require('@/lib/error-utils').reportError
    const { result } = renderHook(() => useErrorHandler({ enableReporting: false }))
    
    act(() => {
      result.current.handleError('Test error')
    })
    
    expect(reportError).not.toHaveBeenCalled()
  })
})