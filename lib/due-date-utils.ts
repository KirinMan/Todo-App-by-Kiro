/**
 * 期限管理と通知機能のユーティリティ
 * 要件: 2.2, 2.5 - 期限管理と通知機能
 */

import { Todo } from './types';

// 期限の状態を表す型
export type DueDateStatus = 'overdue' | 'due-today' | 'due-tomorrow' | 'due-this-week' | 'due-soon' | 'upcoming' | 'none';

// 通知の種類
export type NotificationType = 'overdue' | 'due-today' | 'due-tomorrow' | 'due-soon';

// 通知データの型
export interface DueDateNotification {
  id: string;
  todoId: string;
  type: NotificationType;
  title: string;
  message: string;
  dueDate: Date;
  createdAt: Date;
}

/**
 * 期限までの日数を計算する関数
 */
export const getDaysUntilDue = (dueDate: Date): number => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const due = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
  
  const diffInMs = due.getTime() - today.getTime();
  return Math.ceil(diffInMs / (1000 * 60 * 60 * 24));
};

/**
 * 期限の状態を判定する関数
 */
export const getDueDateStatus = (dueDate?: Date): DueDateStatus => {
  if (!dueDate) return 'none';
  
  const daysUntil = getDaysUntilDue(dueDate);
  
  if (daysUntil < 0) return 'overdue';
  if (daysUntil === 0) return 'due-today';
  if (daysUntil === 1) return 'due-tomorrow';
  if (daysUntil <= 7) return 'due-this-week';
  if (daysUntil <= 14) return 'due-soon';
  return 'upcoming';
};

/**
 * 期限状態のラベルを取得する関数
 */
export const getDueDateStatusLabel = (status: DueDateStatus): string => {
  const labels: Record<DueDateStatus, string> = {
    'overdue': '期限切れ',
    'due-today': '今日まで',
    'due-tomorrow': '明日まで',
    'due-this-week': '今週中',
    'due-soon': '近日中',
    'upcoming': '予定',
    'none': '期限なし'
  };
  return labels[status];
};

/**
 * 期限状態に応じたスタイルクラスを取得する関数
 */
export const getDueDateStatusStyles = (status: DueDateStatus): {
  badgeVariant: 'danger' | 'warning' | 'info' | 'default';
  textColor: string;
  bgColor: string;
  borderColor: string;
} => {
  switch (status) {
    case 'overdue':
      return {
        badgeVariant: 'danger',
        textColor: 'text-red-700 dark:text-red-300',
        bgColor: 'bg-red-50 dark:bg-red-900/20',
        borderColor: 'border-red-300 dark:border-red-600'
      };
    case 'due-today':
      return {
        badgeVariant: 'danger',
        textColor: 'text-red-600 dark:text-red-400',
        bgColor: 'bg-red-50 dark:bg-red-900/10',
        borderColor: 'border-red-200 dark:border-red-700'
      };
    case 'due-tomorrow':
      return {
        badgeVariant: 'warning',
        textColor: 'text-orange-600 dark:text-orange-400',
        bgColor: 'bg-orange-50 dark:bg-orange-900/10',
        borderColor: 'border-orange-200 dark:border-orange-700'
      };
    case 'due-this-week':
      return {
        badgeVariant: 'warning',
        textColor: 'text-yellow-600 dark:text-yellow-400',
        bgColor: 'bg-yellow-50 dark:bg-yellow-900/10',
        borderColor: 'border-yellow-200 dark:border-yellow-700'
      };
    case 'due-soon':
      return {
        badgeVariant: 'info',
        textColor: 'text-blue-600 dark:text-blue-400',
        bgColor: 'bg-blue-50 dark:bg-blue-900/10',
        borderColor: 'border-blue-200 dark:border-blue-700'
      };
    case 'upcoming':
    case 'none':
    default:
      return {
        badgeVariant: 'default',
        textColor: 'text-gray-600 dark:text-gray-400',
        bgColor: 'bg-gray-50 dark:bg-gray-900/10',
        borderColor: 'border-gray-200 dark:border-gray-700'
      };
  }
};

/**
 * 期限によるタスクのソート関数
 */
export const sortTodosByDueDate = (todos: Todo[], direction: 'asc' | 'desc' = 'asc'): Todo[] => {
  return [...todos].sort((a, b) => {
    // 期限なしのタスクは最後に配置
    if (!a.dueDate && !b.dueDate) return 0;
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    
    const diff = a.dueDate.getTime() - b.dueDate.getTime();
    return direction === 'asc' ? diff : -diff;
  });
};

/**
 * 期限状態による優先度付きソート関数
 */
export const sortTodosByDueDatePriority = (todos: Todo[]): Todo[] => {
  return [...todos].sort((a, b) => {
    const statusA = getDueDateStatus(a.dueDate);
    const statusB = getDueDateStatus(b.dueDate);
    
    // 期限状態の優先度を定義
    const statusPriority: Record<DueDateStatus, number> = {
      'overdue': 1,
      'due-today': 2,
      'due-tomorrow': 3,
      'due-this-week': 4,
      'due-soon': 5,
      'upcoming': 6,
      'none': 7
    };
    
    const priorityDiff = statusPriority[statusA] - statusPriority[statusB];
    
    // 期限状態が同じ場合は、実際の期限日でソート
    if (priorityDiff === 0 && a.dueDate && b.dueDate) {
      return a.dueDate.getTime() - b.dueDate.getTime();
    }
    
    return priorityDiff;
  });
};

/**
 * 通知が必要なタスクを取得する関数
 */
export const getTasksRequiringNotification = (todos: Todo[]): Todo[] => {
  return todos.filter(todo => {
    if (todo.completed || !todo.dueDate) return false;
    
    const status = getDueDateStatus(todo.dueDate);
    return ['overdue', 'due-today', 'due-tomorrow'].includes(status);
  });
};

/**
 * 期限通知を生成する関数
 */
export const generateDueDateNotification = (todo: Todo): DueDateNotification | null => {
  if (todo.completed || !todo.dueDate) return null;
  
  const status = getDueDateStatus(todo.dueDate);
  const daysUntil = getDaysUntilDue(todo.dueDate);
  
  let type: NotificationType;
  let message: string;
  
  switch (status) {
    case 'overdue':
      type = 'overdue';
      const overdueDays = Math.abs(daysUntil);
      message = `${overdueDays}日前に期限が切れています`;
      break;
    case 'due-today':
      type = 'due-today';
      message = '今日が期限です';
      break;
    case 'due-tomorrow':
      type = 'due-tomorrow';
      message = '明日が期限です';
      break;
    case 'due-this-week':
      type = 'due-soon';
      message = `あと${daysUntil}日で期限です`;
      break;
    default:
      return null;
  }
  
  return {
    id: `notification-${todo.id}-${Date.now()}`,
    todoId: todo.id,
    type,
    title: todo.title,
    message,
    dueDate: todo.dueDate,
    createdAt: new Date()
  };
};

/**
 * 期限フィルターのプリセット定義
 */
export const dueDateFilterPresets = {
  overdue: {
    label: '期限切れ',
    filter: (todo: Todo) => {
      if (!todo.dueDate || todo.completed) return false;
      return getDueDateStatus(todo.dueDate) === 'overdue';
    }
  },
  dueToday: {
    label: '今日まで',
    filter: (todo: Todo) => {
      if (!todo.dueDate || todo.completed) return false;
      return getDueDateStatus(todo.dueDate) === 'due-today';
    }
  },
  dueTomorrow: {
    label: '明日まで',
    filter: (todo: Todo) => {
      if (!todo.dueDate || todo.completed) return false;
      return getDueDateStatus(todo.dueDate) === 'due-tomorrow';
    }
  },
  dueThisWeek: {
    label: '今週中',
    filter: (todo: Todo) => {
      if (!todo.dueDate || todo.completed) return false;
      const status = getDueDateStatus(todo.dueDate);
      return ['due-today', 'due-tomorrow', 'due-this-week'].includes(status);
    }
  },
  dueNext7Days: {
    label: '7日以内',
    filter: (todo: Todo) => {
      if (!todo.dueDate || todo.completed) return false;
      const daysUntil = getDaysUntilDue(todo.dueDate);
      return daysUntil >= 0 && daysUntil <= 7;
    }
  },
  noDueDate: {
    label: '期限なし',
    filter: (todo: Todo) => !todo.dueDate
  }
};

/**
 * 期限に基づくタスクの統計情報を取得する関数
 */
export const getDueDateStats = (todos: Todo[]) => {
  const activeTodos = todos.filter(todo => !todo.completed);
  
  const overdue = activeTodos.filter(todo => 
    todo.dueDate && getDueDateStatus(todo.dueDate) === 'overdue'
  ).length;
  
  const dueToday = activeTodos.filter(todo => 
    todo.dueDate && getDueDateStatus(todo.dueDate) === 'due-today'
  ).length;
  
  const dueTomorrow = activeTodos.filter(todo => 
    todo.dueDate && getDueDateStatus(todo.dueDate) === 'due-tomorrow'
  ).length;
  
  const dueThisWeek = activeTodos.filter(todo => {
    if (!todo.dueDate) return false;
    const status = getDueDateStatus(todo.dueDate);
    return ['due-today', 'due-tomorrow', 'due-this-week'].includes(status);
  }).length;
  
  const noDueDate = activeTodos.filter(todo => !todo.dueDate).length;
  
  return {
    overdue,
    dueToday,
    dueTomorrow,
    dueThisWeek,
    noDueDate,
    total: activeTodos.length,
    withDueDate: activeTodos.length - noDueDate
  };
};

/**
 * 期限の緊急度スコアを計算する関数（ソート用）
 */
export const calculateDueDateUrgencyScore = (todo: Todo): number => {
  if (todo.completed || !todo.dueDate) return 0;
  
  const daysUntil = getDaysUntilDue(todo.dueDate);
  
  // 期限切れは最高優先度
  if (daysUntil < 0) return 1000 + Math.abs(daysUntil);
  
  // 期限が近いほど高いスコア
  if (daysUntil === 0) return 900; // 今日
  if (daysUntil === 1) return 800; // 明日
  if (daysUntil <= 3) return 700 - daysUntil * 50; // 3日以内
  if (daysUntil <= 7) return 500 - daysUntil * 20; // 1週間以内
  if (daysUntil <= 14) return 300 - daysUntil * 10; // 2週間以内
  
  // それ以外は低優先度
  return Math.max(0, 100 - daysUntil);
};