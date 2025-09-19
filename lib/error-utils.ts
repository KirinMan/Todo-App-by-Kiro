/**
 * Error handling utilities for the Todo application
 */

export interface AppError {
  code: string
  message: string
  details?: any
  timestamp: Date
  stack?: string
}

export type ErrorCode = 
  | 'STORAGE_ERROR'
  | 'VALIDATION_ERROR'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR'
  | 'QUOTA_EXCEEDED'
  | 'DATA_CORRUPTION'
  | 'PERMISSION_DENIED'

/**
 * Create a standardized application error
 */
export function createAppError(
  code: ErrorCode,
  message: string,
  details?: any,
  originalError?: Error
): AppError {
  return {
    code,
    message,
    details,
    timestamp: new Date(),
    stack: originalError?.stack
  }
}

/**
 * Check if an error is a storage-related error
 */
export function isStorageError(error: any): boolean {
  if (error instanceof DOMException) {
    return error.name === 'QuotaExceededError' || 
           error.name === 'DataError' ||
           error.name === 'InvalidStateError'
  }
  return false
}

/**
 * Get user-friendly error message in Japanese
 */
export function getErrorMessage(error: any): string {
  if (error instanceof Error) {
    // Handle specific error types
    if (error.name === 'QuotaExceededError') {
      return 'ストレージの容量が不足しています。不要なデータを削除してください。'
    }
    
    if (error.name === 'DataError') {
      return 'データが破損している可能性があります。アプリを再起動してください。'
    }
    
    if (error.name === 'NetworkError') {
      return 'ネットワーク接続に問題があります。接続を確認してください。'
    }
    
    if (error.name === 'ValidationError') {
      return '入力データが正しくありません。内容を確認してください。'
    }
    
    return error.message || '予期しないエラーが発生しました。'
  }
  
  if (typeof error === 'string') {
    return error
  }
  
  return '予期しないエラーが発生しました。'
}

/**
 * Retry function with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
      
      if (attempt === maxRetries) {
        throw lastError
      }
      
      // Exponential backoff with jitter
      const delay = baseDelay * Math.pow(2, attempt) + Math.random() * 1000
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
  
  throw lastError!
}

/**
 * Safe async function wrapper that catches errors
 */
export function safeAsync<T extends any[], R>(
  fn: (...args: T) => Promise<R>
) {
  return async (...args: T): Promise<{ data?: R; error?: AppError }> => {
    try {
      const data = await fn(...args)
      return { data }
    } catch (error) {
      const appError = error instanceof Error 
        ? createAppError('UNKNOWN_ERROR', getErrorMessage(error), null, error)
        : createAppError('UNKNOWN_ERROR', String(error))
      
      return { error: appError }
    }
  }
}

/**
 * Error reporting function
 */
export function reportError(error: AppError | Error, context?: any): void {
  const errorReport = {
    ...(error instanceof Error ? createAppError('UNKNOWN_ERROR', error.message, null, error) : error),
    context,
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
    url: typeof window !== 'undefined' ? window.location.href : 'unknown'
  }
  
  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error Report:', errorReport)
  }
  
  // Store error locally
  try {
    if (typeof localStorage !== 'undefined') {
      const existingErrors = JSON.parse(localStorage.getItem('app_errors') || '[]')
      existingErrors.push(errorReport)
      
      // Keep only the last 50 errors
      if (existingErrors.length > 50) {
        existingErrors.splice(0, existingErrors.length - 50)
      }
      
      localStorage.setItem('app_errors', JSON.stringify(existingErrors))
    }
  } catch (storageError) {
    console.error('Failed to store error report:', storageError)
  }
  
  // In production, you would send this to an error reporting service
  // Example: Sentry, LogRocket, Bugsnag, etc.
}

/**
 * Get stored error reports
 */
export function getStoredErrors(): AppError[] {
  try {
    if (typeof localStorage !== 'undefined') {
      return JSON.parse(localStorage.getItem('app_errors') || '[]')
    }
  } catch (error) {
    console.error('Failed to retrieve stored errors:', error)
  }
  return []
}

/**
 * Clear stored error reports
 */
export function clearStoredErrors(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('app_errors')
    }
  } catch (error) {
    console.error('Failed to clear stored errors:', error)
  }
}

/**
 * Recovery strategies for different error types
 */
export const recoveryStrategies = {
  STORAGE_ERROR: {
    message: 'ストレージエラーが発生しました',
    actions: [
      { label: '再試行', action: 'retry' },
      { label: 'データをクリア', action: 'clearData' },
      { label: 'エクスポート', action: 'export' }
    ]
  },
  QUOTA_EXCEEDED: {
    message: 'ストレージ容量が不足しています',
    actions: [
      { label: '古いデータを削除', action: 'cleanup' },
      { label: 'データをエクスポート', action: 'export' },
      { label: 'リセット', action: 'reset' }
    ]
  },
  DATA_CORRUPTION: {
    message: 'データが破損している可能性があります',
    actions: [
      { label: 'バックアップから復元', action: 'restore' },
      { label: 'データをリセット', action: 'reset' },
      { label: 'サポートに連絡', action: 'contact' }
    ]
  },
  VALIDATION_ERROR: {
    message: '入力データに問題があります',
    actions: [
      { label: '修正して再試行', action: 'retry' },
      { label: 'デフォルト値を使用', action: 'useDefault' }
    ]
  }
} as const

export type RecoveryAction = 'retry' | 'clearData' | 'export' | 'cleanup' | 'reset' | 'restore' | 'contact' | 'useDefault'