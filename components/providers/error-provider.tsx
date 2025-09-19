'use client'

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { AppError, RecoveryAction } from '@/lib/error-utils'
import { storeErrorHandler, storeRecoveryFunctions } from '@/lib/store-error-handler'
import { ErrorRecoveryDialog } from '@/components/ui/error-recovery-dialog'
import { useErrorHandler } from '@/hooks/useErrorHandler'

interface ErrorContextValue {
  error: AppError | null
  isRetrying: boolean
  showError: (error: AppError | Error | string, operation?: string) => void
  clearError: () => void
  retry: (fn?: () => Promise<void> | void) => Promise<void>
  executeRecoveryAction: (action: RecoveryAction) => Promise<void>
}

const ErrorContext = createContext<ErrorContextValue | null>(null)

interface ErrorProviderProps {
  children: React.ReactNode
}

export const ErrorProvider: React.FC<ErrorProviderProps> = ({ children }) => {
  const [showRecoveryDialog, setShowRecoveryDialog] = useState(false)
  const [isExecutingRecovery, setIsExecutingRecovery] = useState(false)

  const {
    error,
    isRetrying,
    handleError,
    clearError: clearErrorState,
    retry,
    executeRecoveryAction: executeRecovery
  } = useErrorHandler({
    enableRetry: true,
    maxRetries: 3,
    enableReporting: true,
    onError: (error) => {
      // Show recovery dialog for critical errors
      if (error.code === 'QUOTA_EXCEEDED' || 
          error.code === 'DATA_CORRUPTION' || 
          error.code === 'STORAGE_ERROR') {
        setShowRecoveryDialog(true)
      }
    }
  })

  // Listen to store errors
  useEffect(() => {
    const unsubscribe = storeErrorHandler.addErrorListener((storeError) => {
      if (storeError) {
        handleError(storeError)
      }
    })

    return unsubscribe
  }, [handleError])

  const showError = useCallback((
    errorInput: AppError | Error | string, 
    operation?: string
  ) => {
    handleError(errorInput, undefined, { operation })
  }, [handleError])

  const clearError = useCallback(() => {
    clearErrorState()
    setShowRecoveryDialog(false)
    storeErrorHandler.clearError()
  }, [clearErrorState])

  const executeRecoveryAction = useCallback(async (action: RecoveryAction) => {
    setIsExecutingRecovery(true)
    
    try {
      await executeRecovery(action, async (recoveryAction) => {
        switch (recoveryAction) {
          case 'clearData':
            await storeRecoveryFunctions.clearStorageAndReload()
            break
          case 'export':
            await storeRecoveryFunctions.exportDataAndClear()
            break
          case 'restore':
            await storeRecoveryFunctions.restoreFromBackup()
            break
          case 'cleanup':
            await storeRecoveryFunctions.cleanupOldData()
            break
          case 'reset':
            await storeRecoveryFunctions.clearStorageAndReload()
            break
          case 'retry':
            await storeErrorHandler.retryLastOperation()
            break
          default:
            console.log(`Recovery action not implemented: ${recoveryAction}`)
        }
      })
      
      // Close dialog on successful recovery
      setShowRecoveryDialog(false)
    } catch (recoveryError) {
      console.error('Recovery action failed:', recoveryError)
      // Keep dialog open and show the new error
      handleError(
        recoveryError instanceof Error ? recoveryError : new Error(String(recoveryError)),
        'UNKNOWN_ERROR',
        { recoveryAction: action }
      )
    } finally {
      setIsExecutingRecovery(false)
    }
  }, [executeRecovery, handleError])

  const contextValue: ErrorContextValue = {
    error,
    isRetrying: isRetrying || isExecutingRecovery,
    showError,
    clearError,
    retry,
    executeRecoveryAction
  }

  return (
    <ErrorContext.Provider value={contextValue}>
      {children}
      
      {/* Error Recovery Dialog */}
      <ErrorRecoveryDialog
        isOpen={showRecoveryDialog}
        error={error}
        onClose={() => setShowRecoveryDialog(false)}
        onRecoveryAction={executeRecoveryAction}
        isExecuting={isExecutingRecovery}
      />
    </ErrorContext.Provider>
  )
}

export const useError = (): ErrorContextValue => {
  const context = useContext(ErrorContext)
  if (!context) {
    throw new Error('useError must be used within an ErrorProvider')
  }
  return context
}

export default ErrorProvider