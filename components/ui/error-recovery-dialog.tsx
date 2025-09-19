'use client'

import React from 'react'
import { Modal } from './modal'
import { Button } from './button'
import { ErrorMessage } from './error-message'
import { AppError, RecoveryAction, recoveryStrategies } from '@/lib/error-utils'
import { AlertTriangle, Download, Trash2, RefreshCw, RotateCcw, HelpCircle } from 'lucide-react'

interface ErrorRecoveryDialogProps {
  isOpen: boolean
  error: AppError | null
  onClose: () => void
  onRecoveryAction: (action: RecoveryAction) => void
  isExecuting?: boolean
}

const getActionIcon = (action: RecoveryAction) => {
  switch (action) {
    case 'retry':
      return RefreshCw
    case 'export':
      return Download
    case 'clearData':
    case 'cleanup':
      return Trash2
    case 'reset':
    case 'restore':
      return RotateCcw
    case 'contact':
      return HelpCircle
    default:
      return AlertTriangle
  }
}

const getActionVariant = (action: RecoveryAction): 'primary' | 'secondary' | 'danger' => {
  switch (action) {
    case 'retry':
      return 'primary'
    case 'clearData':
    case 'reset':
      return 'danger'
    default:
      return 'secondary'
  }
}

export const ErrorRecoveryDialog: React.FC<ErrorRecoveryDialogProps> = ({
  isOpen,
  error,
  onClose,
  onRecoveryAction,
  isExecuting = false
}) => {
  if (!error) return null

  const strategy = recoveryStrategies[error.code as keyof typeof recoveryStrategies]

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="エラーの復旧">
      <div className="space-y-6">
        {/* Error Display */}
        <ErrorMessage
          error={error}
          type="critical"
          showDetails={process.env.NODE_ENV === 'development'}
        />

        {/* Recovery Strategy */}
        {strategy && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                復旧オプション
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                {strategy.message}
              </p>
            </div>

            <div className="grid gap-3">
              {strategy.actions.map(({ label, action }) => {
                const Icon = getActionIcon(action)
                const variant = getActionVariant(action)
                
                return (
                  <Button
                    key={action}
                    onClick={() => onRecoveryAction(action)}
                    variant={variant}
                    disabled={isExecuting}
                    className="flex items-center justify-start gap-3 p-4 h-auto"
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    <div className="text-left">
                      <div className="font-medium">{label}</div>
                      <div className="text-xs opacity-75 mt-1">
                        {getActionDescription(action)}
                      </div>
                    </div>
                  </Button>
                )
              })}
            </div>
          </div>
        )}

        {/* Generic Actions */}
        {!strategy && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              利用可能なアクション
            </h3>
            
            <div className="grid gap-3">
              <Button
                onClick={() => onRecoveryAction('retry')}
                variant="primary"
                disabled={isExecuting}
                className="flex items-center justify-start gap-3 p-4 h-auto"
              >
                <RefreshCw className="w-5 h-5" />
                <div className="text-left">
                  <div className="font-medium">再試行</div>
                  <div className="text-xs opacity-75 mt-1">
                    操作を再度実行します
                  </div>
                </div>
              </Button>
              
              <Button
                onClick={() => window.location.reload()}
                variant="secondary"
                disabled={isExecuting}
                className="flex items-center justify-start gap-3 p-4 h-auto"
              >
                <RotateCcw className="w-5 h-5" />
                <div className="text-left">
                  <div className="font-medium">ページを再読み込み</div>
                  <div className="text-xs opacity-75 mt-1">
                    アプリケーションを再起動します
                  </div>
                </div>
              </Button>
            </div>
          </div>
        )}

        {/* Error Details (Development Only) */}
        {process.env.NODE_ENV === 'development' && (
          <details className="mt-6">
            <summary className="cursor-pointer text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200">
              開発者向け詳細情報
            </summary>
            <div className="mt-3 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <pre className="text-xs whitespace-pre-wrap break-all">
                {JSON.stringify(error, null, 2)}
              </pre>
            </div>
          </details>
        )}

        {/* Close Button */}
        <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
          <Button
            onClick={onClose}
            variant="ghost"
            disabled={isExecuting}
          >
            閉じる
          </Button>
        </div>
      </div>
    </Modal>
  )
}

function getActionDescription(action: RecoveryAction): string {
  switch (action) {
    case 'retry':
      return '操作を再度実行します'
    case 'clearData':
      return 'ローカルデータを削除します（注意：データが失われます）'
    case 'export':
      return 'データをファイルにエクスポートします'
    case 'cleanup':
      return '古いデータや不要なファイルを削除します'
    case 'reset':
      return 'アプリケーションを初期状態にリセットします'
    case 'restore':
      return 'バックアップからデータを復元します'
    case 'contact':
      return 'サポートチームに問題を報告します'
    case 'useDefault':
      return 'デフォルト値を使用して続行します'
    default:
      return ''
  }
}

export default ErrorRecoveryDialog