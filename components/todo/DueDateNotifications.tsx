/**
 * DueDateNotifications コンポーネント
 * 期限通知の表示と管理
 * 要件: 2.2, 2.5 - 期限管理と通知機能
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { Todo } from '../../lib/types';
import { 
  getTasksRequiringNotification, 
  generateDueDateNotification,
  DueDateNotification,
  getDueDateStats
} from '../../lib/due-date-utils';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

export interface DueDateNotificationsProps {
  todos: Todo[];
  onTodoClick?: (todoId: string) => void;
  className?: string;
  autoShow?: boolean;
  showStats?: boolean;
}

/**
 * 個別通知アイテムコンポーネント
 */
interface NotificationItemProps {
  notification: DueDateNotification;
  onDismiss: () => void;
  onTodoClick?: (todoId: string) => void;
}

const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onDismiss,
  onTodoClick,
}) => {
  const getNotificationIcon = () => {
    switch (notification.type) {
      case 'overdue':
        return (
          <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        );
      case 'due-today':
        return (
          <svg className="w-5 h-5 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
          </svg>
        );
      case 'due-tomorrow':
        return (
          <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  const getNotificationStyles = () => {
    switch (notification.type) {
      case 'overdue':
        return 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20';
      case 'due-today':
        return 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20';
      case 'due-tomorrow':
        return 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20';
      default:
        return 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 300, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 300, scale: 0.9 }}
      className={clsx(
        'flex items-start gap-3 p-4 rounded-lg border shadow-sm',
        getNotificationStyles()
      )}
    >
      <div className="flex-shrink-0 mt-0.5">
        {getNotificationIcon()}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <h4 
              className="text-sm font-medium text-gray-900 dark:text-gray-100 cursor-pointer hover:underline"
              onClick={() => onTodoClick?.(notification.todoId)}
            >
              {notification.title}
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
              {notification.message}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              期限: {notification.dueDate.toLocaleDateString('ja-JP')}
            </p>
          </div>
          
          <Button
            size="sm"
            variant="ghost"
            onClick={onDismiss}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

/**
 * 期限統計表示コンポーネント
 */
interface DueDateStatsProps {
  todos: Todo[];
  className?: string;
}

const DueDateStats: React.FC<DueDateStatsProps> = ({ todos, className }) => {
  const stats = getDueDateStats(todos);

  if (stats.total === 0) return null;

  return (
    <div className={clsx('grid grid-cols-2 md:grid-cols-5 gap-2', className)}>
      {stats.overdue > 0 && (
        <Badge variant="danger" className="justify-center">
          期限切れ: {stats.overdue}
        </Badge>
      )}
      {stats.dueToday > 0 && (
        <Badge variant="warning" className="justify-center">
          今日: {stats.dueToday}
        </Badge>
      )}
      {stats.dueTomorrow > 0 && (
        <Badge variant="warning" className="justify-center">
          明日: {stats.dueTomorrow}
        </Badge>
      )}
      {stats.dueThisWeek > 0 && (
        <Badge variant="info" className="justify-center">
          今週: {stats.dueThisWeek}
        </Badge>
      )}
      {stats.noDueDate > 0 && (
        <Badge variant="default" className="justify-center">
          期限なし: {stats.noDueDate}
        </Badge>
      )}
    </div>
  );
};

/**
 * DueDateNotifications メインコンポーネント
 */
export const DueDateNotifications: React.FC<DueDateNotificationsProps> = ({
  todos,
  onTodoClick,
  className,
  autoShow = true,
  showStats = true,
}) => {
  const [notifications, setNotifications] = useState<DueDateNotification[]>([]);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const [isVisible, setIsVisible] = useState(false);

  // 通知の生成と更新
  const updateNotifications = useCallback(() => {
    const tasksRequiringNotification = getTasksRequiringNotification(todos);
    const newNotifications = tasksRequiringNotification
      .map(generateDueDateNotification)
      .filter((notification): notification is DueDateNotification => 
        notification !== null && !dismissedIds.has(notification.todoId)
      );

    setNotifications(newNotifications);
    
    if (autoShow && newNotifications.length > 0) {
      setIsVisible(true);
    }
  }, [todos, dismissedIds, autoShow]);

  // 初期化と定期更新
  useEffect(() => {
    updateNotifications();
    
    // 1分ごとに通知を更新
    const interval = setInterval(updateNotifications, 60000);
    
    return () => clearInterval(interval);
  }, [updateNotifications]);

  // 通知の削除
  const handleDismissNotification = useCallback((todoId: string) => {
    setDismissedIds(prev => new Set(prev).add(todoId));
    setNotifications(prev => prev.filter(n => n.todoId !== todoId));
  }, []);

  // 全通知の削除
  const handleDismissAll = useCallback(() => {
    const todoIds = notifications.map(n => n.todoId);
    setDismissedIds(prev => {
      const newSet = new Set(prev);
      todoIds.forEach(id => newSet.add(id));
      return newSet;
    });
    setNotifications([]);
    setIsVisible(false);
  }, [notifications]);

  // 表示/非表示の切り替え
  const toggleVisibility = useCallback(() => {
    setIsVisible(prev => !prev);
  }, []);

  const hasNotifications = notifications.length > 0;
  const urgentCount = notifications.filter(n => n.type === 'overdue').length;

  return (
    <div className={clsx('space-y-4', className)}>
      {/* 統計表示 */}
      {showStats && (
        <DueDateStats todos={todos} />
      )}

      {/* 通知トグルボタン */}
      {hasNotifications && (
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleVisibility}
            className={clsx(
              'flex items-center gap-2',
              urgentCount > 0 && 'text-red-600 dark:text-red-400'
            )}
          >
            <svg 
              className={clsx(
                'w-4 h-4 transition-transform',
                isVisible && 'rotate-90'
              )} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            期限通知 ({notifications.length})
            {urgentCount > 0 && (
              <Badge variant="danger" size="sm">
                緊急: {urgentCount}
              </Badge>
            )}
          </Button>

          {isVisible && hasNotifications && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDismissAll}
              className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              すべて閉じる
            </Button>
          )}
        </div>
      )}

      {/* 通知リスト */}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2 overflow-hidden"
          >
            <AnimatePresence>
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onDismiss={() => handleDismissNotification(notification.todoId)}
                  onTodoClick={onTodoClick}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 通知がない場合のメッセージ */}
      {!hasNotifications && autoShow && (
        <div className="text-center py-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            期限が近いタスクはありません
          </p>
        </div>
      )}
    </div>
  );
};

DueDateNotifications.displayName = 'DueDateNotifications';