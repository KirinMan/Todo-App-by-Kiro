'use client'

import React from 'react'
import { Button } from './button'
import { AlertTriangle, AlertCircle, XCircle, RefreshCw, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ErrorType = 'error' | 'warning' | 'critical'

interface ErrorMessageProps {
  error: string | Error
  type?: ErrorType
  retry?: () => void
  onDismiss?: () => void
  className?: string
  showDetails?: boolean
}

const getErrorIcon = (type: ErrorType) => {
  switch (type) {
    case 'critical':
      return XCircle
    case 'warning':
      return AlertTriangle
    case 'error':
    default:
      return AlertCircle
  }
}

const getErrorStyles = (type: ErrorType) => {
  switch (type) {
    case 'critical':
      return {
        container: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
        icon: 'text-red-600 dark:text-red-400',
        title: 'text-red-800 dark:text-red-200',
        message: 'text-red-700 dark:text-red-300'
      }
    case 'warning':
      return {
        container: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
        icon: 'text-yellow-600 dark:text-yellow-400',
        title: 'text-yellow-800 dark:text-yellow-200',
        message: 'text-yellow-700 dark:text-yellow-300'
      }
    case 'error':
    default:
      return {
        container: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
        icon: 'text-red-600 dark:text-red-400',
        title: 'text-red-800 dark:text-red-200',
        message: 'text-red-700 dark:text-red-300'
      }
  }
}

const getErrorTitle = (type: ErrorType) => {
  switch (type) {
    case 'critical':
      return '重大なエラー'
    case 'warning':
      return '警告'
    case 'error':
    default:
      return 'エラー'
  }
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  error,
  type = 'error',
  retry,
  onDismiss,
  className,
  showDetails = false
}) => {
  const Icon = getErrorIcon(type)
  const styles = getErrorStyles(type)
  const title = getErrorTitle(type)
  
  const errorMessage = error instanceof Error ? error.message : error
  const errorStack = error instanceof Error ? error.stack : undefined

  return (
    <div className={cn(
      'border rounded-lg p-4',
      styles.container,
      className
    )}>
      <div className="flex items-start">
        <Icon className={cn('w-5 h-5 mt-0.5 mr-3 flex-shrink-0', styles.icon)} />
        
        <div className="flex-1 min-w-0">
          <h3 className={cn('text-sm font-medium', styles.title)}>
            {title}
          </h3>
          
          <p className={cn('mt-1 text-sm', styles.message)}>
            {errorMessage}
          </p>
          
          {showDetails && errorStack && (
            <details className="mt-3">
              <summary className={cn('text-xs cursor-pointer hover:underline', styles.message)}>
                詳細を表示
              </summary>
              <pre className={cn(
                'mt-2 text-xs whitespace-pre-wrap break-all p-2 rounded bg-black/5 dark:bg-white/5',
                styles.message
              )}>
                {errorStack}
              </pre>
            </details>
          )}
          
          {(retry || onDismiss) && (
            <div className="mt-3 flex gap-2">
              {retry && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={retry}
                  className="flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  再試行
                </Button>
              )}
              
              {onDismiss && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={onDismiss}
                  className="flex items-center gap-1"
                >
                  <X className="w-3 h-3" />
                  閉じる
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ErrorMessage