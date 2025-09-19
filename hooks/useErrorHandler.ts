'use client'

import { useCallback, useState } from 'react'
import { 
  AppError, 
  createAppError, 
  getErrorMessage, 
  reportError, 
  retryWithBackoff,
  RecoveryAction,
  recoveryStrategies,
  ErrorCode
} from '@/lib/error-utils'

interface UseErrorHandlerOptions {
  onError?: (error: AppError) => void
  enableRetry?: boolean
  maxRetries?: number
  enableReporting?: boolean
}

interface ErrorState {
  error: AppError | null
  isRetrying: boolean
  retryCount: number
}

export function useErrorHandler(options: UseErrorHandlerOptions = {}) {
  const {
    onError,
    enableRetry = true,
    maxRetries = 3,
    enableReporting = true
  } = options

  const [errorState, setErrorState] = useState<ErrorState>({
    error: null,
    isRetrying: false,
    retryCount: 0
  })

  const handleError = useCallback((
    error: Error | AppError | string,
    code?: ErrorCode,
    context?: any
  ) => {
    let appError: AppError

    if (error instanceof Error) {
      appError = createAppError(
        code || 'UNKNOWN_ERROR',
        getErrorMessage(error),
        context,
        error
      )
    } else if (typeof error === 'string') {
      appError = createAppError(
        code || 'UNKNOWN_ERROR',
        error,
        context
      )
    } else {
      appError = error as AppError
    }

    setErrorState(prev => ({
      error: appError,
      isRetrying: false,
      retryCount: prev.retryCount
    }))

    // Report error if enabled
    if (enableReporting) {
      reportError(appError, context)
    }

    // Call custom error handler
    if (onError) {
      onError(appError)
    }
  }, [onError, enableReporting])

  const retry = useCallback(async (fn?: () => Promise<void> | void) => {
    if (!errorState.error || errorState.retryCount >= maxRetries) {
      return
    }

    setErrorState(prev => ({
      ...prev,
      isRetrying: true,
      retryCount: prev.retryCount + 1
    }))

    try {
      if (fn) {
        if (enableRetry) {
          await retryWithBackoff(async () => {
            await fn()
          }, 1) // Single retry with backoff
        } else {
          await fn()
        }
      }

      // Clear error on successful retry
      clearError()
    } catch (retryError) {
      handleError(
        retryError instanceof Error ? retryError : new Error(String(retryError)),
        'UNKNOWN_ERROR',
        { isRetry: true, originalError: errorState.error }
      )
    } finally {
      setErrorState(prev => ({
        ...prev,
        isRetrying: false
      }))
    }
  }, [errorState.error, errorState.retryCount, maxRetries, enableRetry, handleError])

  const clearError = useCallback(() => {
    setErrorState({
      error: null,
      isRetrying: false,
      retryCount: 0
    })
  }, [])

  const executeRecoveryAction = useCallback(async (
    action: RecoveryAction,
    customHandler?: (action: RecoveryAction) => Promise<void> | void
  ) => {
    try {
      if (customHandler) {
        await customHandler(action)
      } else {
        // Default recovery actions
        switch (action) {
          case 'retry':
            await retry()
            break
          case 'clearData':
            if (typeof localStorage !== 'undefined') {
              localStorage.clear()
            }
            clearError()
            break
          case 'export':
            // This would typically trigger a data export
            console.log('Export action triggered')
            break
          case 'reset':
            if (typeof localStorage !== 'undefined') {
              localStorage.clear()
            }
            window.location.reload()
            break
          default:
            console.log(`Recovery action not implemented: ${action}`)
        }
      }
    } catch (recoveryError) {
      handleError(
        recoveryError instanceof Error ? recoveryError : new Error(String(recoveryError)),
        'UNKNOWN_ERROR',
        { recoveryAction: action }
      )
    }
  }, [retry, clearError, handleError])

  const getRecoveryOptions = useCallback(() => {
    if (!errorState.error) return null

    const strategy = recoveryStrategies[errorState.error.code as keyof typeof recoveryStrategies]
    return strategy || null
  }, [errorState.error])

  const canRetry = enableRetry && errorState.retryCount < maxRetries && !errorState.isRetrying

  const hasError = errorState.error !== null

  return {
    error: errorState.error,
    hasError,
    isRetrying: errorState.isRetrying,
    retryCount: errorState.retryCount,
    canRetry,
    handleError,
    retry,
    clearError,
    executeRecoveryAction,
    getRecoveryOptions
  }
}

export default useErrorHandler