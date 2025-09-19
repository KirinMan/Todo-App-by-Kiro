/**
 * Store error handling wrapper
 * Provides error handling capabilities for the Zustand store
 */

import { 
  AppError, 
  createAppError, 
  reportError, 
  getErrorMessage,
  ErrorCode 
} from './error-utils'
import { storageService } from './storage'

export interface StoreErrorState {
  error: AppError | null
  isRetrying: boolean
  lastOperation: string | null
}

export interface StoreErrorActions {
  setError: (error: AppError | Error | string, operation?: string) => void
  clearError: () => void
  retryLastOperation: () => Promise<void>
  handleStorageError: (error: any, operation: string) => void
}

/**
 * Create error handling wrapper for store operations
 */
export function createStoreErrorHandler() {
  let errorState: StoreErrorState = {
    error: null,
    isRetrying: false,
    lastOperation: null
  }

  let lastOperationFn: (() => Promise<void>) | null = null
  let errorListeners: Array<(error: AppError | null) => void> = []

  const setError = (error: AppError | Error | string, operation?: string) => {
    let appError: AppError

    if (error instanceof Error) {
      appError = createAppError(
        getErrorCodeFromError(error),
        getErrorMessage(error),
        { operation },
        error
      )
    } else if (typeof error === 'string') {
      appError = createAppError(
        'UNKNOWN_ERROR',
        error,
        { operation }
      )
    } else {
      appError = error as AppError
    }

    errorState = {
      ...errorState,
      error: appError,
      lastOperation: operation || null
    }

    // Report error
    reportError(appError, { operation })

    // Notify listeners
    errorListeners.forEach(listener => listener(appError))
  }

  const clearError = () => {
    errorState = {
      ...errorState,
      error: null,
      isRetrying: false
    }

    // Notify listeners
    errorListeners.forEach(listener => listener(null))
  }

  const retryLastOperation = async () => {
    if (!lastOperationFn || errorState.isRetrying) {
      return
    }

    errorState = {
      ...errorState,
      isRetrying: true
    }

    try {
      await lastOperationFn()
      clearError()
    } catch (retryError) {
      setError(
        retryError instanceof Error ? retryError : new Error(String(retryError)),
        'retry_' + (errorState.lastOperation || 'unknown')
      )
    } finally {
      errorState = {
        ...errorState,
        isRetrying: false
      }
    }
  }

  const handleStorageError = (error: any, operation: string) => {
    let errorCode: ErrorCode = 'STORAGE_ERROR'

    if (error?.name === 'QuotaExceededError') {
      errorCode = 'QUOTA_EXCEEDED'
    } else if (error?.code === 'VALIDATION_ERROR') {
      errorCode = 'VALIDATION_ERROR'
    } else if (error?.code === 'DATA_CORRUPTION') {
      errorCode = 'DATA_CORRUPTION'
    }

    setError(
      createAppError(
        errorCode,
        getErrorMessage(error),
        { operation, originalError: error }
      ),
      operation
    )
  }

  const wrapAsyncOperation = <T extends any[], R>(
    operation: string,
    fn: (...args: T) => Promise<R>
  ) => {
    return async (...args: T): Promise<R> => {
      try {
        // Store the operation for retry
        lastOperationFn = () => fn(...args).then(() => {})
        
        const result = await fn(...args)
        
        // Clear any previous errors on success
        if (errorState.error) {
          clearError()
        }
        
        return result
      } catch (error) {
        setError(error instanceof Error ? error : new Error(String(error)), operation)
        throw error
      }
    }
  }

  const wrapSyncOperation = <T extends any[], R>(
    operation: string,
    fn: (...args: T) => R
  ) => {
    return (...args: T): R => {
      try {
        const result = fn(...args)
        
        // Clear any previous errors on success
        if (errorState.error) {
          clearError()
        }
        
        return result
      } catch (error) {
        setError(error instanceof Error ? error : new Error(String(error)), operation)
        throw error
      }
    }
  }

  const addErrorListener = (listener: (error: AppError | null) => void) => {
    errorListeners.push(listener)
    
    // Return unsubscribe function
    return () => {
      errorListeners = errorListeners.filter(l => l !== listener)
    }
  }

  const getErrorState = () => ({ ...errorState })

  return {
    setError,
    clearError,
    retryLastOperation,
    handleStorageError,
    wrapAsyncOperation,
    wrapSyncOperation,
    addErrorListener,
    getErrorState
  }
}

/**
 * Get error code from error object
 */
function getErrorCodeFromError(error: Error): ErrorCode {
  if (error.name === 'QuotaExceededError') {
    return 'QUOTA_EXCEEDED'
  }
  
  if (error.name === 'DataError') {
    return 'DATA_CORRUPTION'
  }
  
  if (error.name === 'NetworkError') {
    return 'NETWORK_ERROR'
  }
  
  if (error.name === 'ValidationError') {
    return 'VALIDATION_ERROR'
  }
  
  if (error.message.includes('storage') || error.message.includes('Storage')) {
    return 'STORAGE_ERROR'
  }
  
  return 'UNKNOWN_ERROR'
}

/**
 * Recovery functions for common store operations
 */
export const storeRecoveryFunctions = {
  async clearStorageAndReload() {
    try {
      await storageService.clearAllData()
      window.location.reload()
    } catch (error) {
      console.error('Failed to clear storage:', error)
      throw error
    }
  },

  async exportDataAndClear() {
    try {
      const exportResult = await storageService.exportData()
      if (exportResult.success && exportResult.data) {
        // Trigger download
        const dataStr = JSON.stringify(exportResult.data, null, 2)
        const dataBlob = new Blob([dataStr], { type: 'application/json' })
        const url = URL.createObjectURL(dataBlob)
        const link = document.createElement('a')
        link.href = url
        link.download = `todo-backup-${new Date().toISOString().split('T')[0]}.json`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
      }
      
      await storageService.clearAllData()
      window.location.reload()
    } catch (error) {
      console.error('Failed to export and clear data:', error)
      throw error
    }
  },

  async restoreFromBackup() {
    try {
      const restoreResult = await storageService.restoreFromBackup()
      if (!restoreResult.success) {
        throw new Error(restoreResult.error?.message || 'Failed to restore from backup')
      }
      window.location.reload()
    } catch (error) {
      console.error('Failed to restore from backup:', error)
      throw error
    }
  },

  async cleanupOldData() {
    try {
      // This would implement cleanup logic for old todos, etc.
      // For now, just clear error state
      console.log('Cleanup old data - not implemented yet')
    } catch (error) {
      console.error('Failed to cleanup old data:', error)
      throw error
    }
  }
}

// Global store error handler instance
export const storeErrorHandler = createStoreErrorHandler()