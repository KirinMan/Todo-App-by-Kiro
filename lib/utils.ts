/**
 * ユーティリティ関数とヘルパー
 * 共通で使用される便利な関数群
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Priority, Todo, Category } from './types';

// Tailwind CSSクラスをマージするユーティリティ関数
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ユニークIDを生成する関数
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// 日付フォーマット関数
export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);
};

// 相対時間フォーマット関数
export const formatRelativeTime = (date: Date): string => {
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
  
  if (diffInDays === 0) {
    return '今日';
  } else if (diffInDays === 1) {
    return '昨日';
  } else if (diffInDays < 7) {
    return `${diffInDays}日前`;
  } else if (diffInDays < 30) {
    const weeks = Math.floor(diffInDays / 7);
    return `${weeks}週間前`;
  } else {
    return formatDate(date);
  }
};

// 期限までの日数を計算する関数
export const getDaysUntilDue = (dueDate: Date): number => {
  const now = new Date();
  const diffInMs = dueDate.getTime() - now.getTime();
  return Math.ceil(diffInMs / (1000 * 60 * 60 * 24));
};

// 期限の状態を判定する関数
export const getDueDateStatus = (dueDate?: Date): 'overdue' | 'due-soon' | 'upcoming' | 'none' => {
  if (!dueDate) return 'none';
  
  const daysUntil = getDaysUntilDue(dueDate);
  
  if (daysUntil < 0) return 'overdue';
  if (daysUntil <= 3) return 'due-soon';
  return 'upcoming';
};

// 優先度の表示名を取得する関数
export const getPriorityLabel = (priority: Priority): string => {
  const labels: Record<Priority, string> = {
    high: '高',
    medium: '中',
    low: '低'
  };
  return labels[priority];
};

// 優先度の色を取得する関数
export const getPriorityColor = (priority: Priority): string => {
  const colors: Record<Priority, string> = {
    high: 'text-red-600 bg-red-50 border-red-200',
    medium: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    low: 'text-green-600 bg-green-50 border-green-200'
  };
  return colors[priority];
};

// Todoをフィルタリングする関数
export const filterTodos = (todos: Todo[], filters: {
  search?: string;
  priority?: Priority;
  categoryId?: string;
  completed?: boolean;
  dueDateRange?: { start?: Date; end?: Date };
}): Todo[] => {
  return todos.filter(todo => {
    // 検索フィルター
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesTitle = todo.title.toLowerCase().includes(searchLower);
      const matchesDescription = todo.description?.toLowerCase().includes(searchLower);
      if (!matchesTitle && !matchesDescription) return false;
    }
    
    // 優先度フィルター
    if (filters.priority && todo.priority !== filters.priority) {
      return false;
    }
    
    // カテゴリフィルター
    if (filters.categoryId && todo.category.id !== filters.categoryId) {
      return false;
    }
    
    // 完了状態フィルター
    if (filters.completed !== undefined && todo.completed !== filters.completed) {
      return false;
    }
    
    // 期限フィルター
    if (filters.dueDateRange && todo.dueDate) {
      const { start, end } = filters.dueDateRange;
      if (start && todo.dueDate < start) return false;
      if (end && todo.dueDate > end) return false;
    }
    
    return true;
  });
};

// Todoをソートする関数
export const sortTodos = (todos: Todo[], sortBy: 'priority' | 'dueDate' | 'createdAt' | 'title' = 'createdAt'): Todo[] => {
  return [...todos].sort((a, b) => {
    switch (sortBy) {
      case 'priority':
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      
      case 'dueDate':
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.getTime() - b.dueDate.getTime();
      
      case 'title':
        return a.title.localeCompare(b.title, 'ja');
      
      case 'createdAt':
      default:
        return b.createdAt.getTime() - a.createdAt.getTime();
    }
  });
};

// デフォルトカテゴリを作成する関数
export const createDefaultCategories = (): Category[] => {
  return [
    {
      id: generateId(),
      name: '仕事',
      color: '#3B82F6'
    },
    {
      id: generateId(),
      name: '個人',
      color: '#10B981'
    },
    {
      id: generateId(),
      name: '買い物',
      color: '#F59E0B'
    },
    {
      id: generateId(),
      name: 'その他',
      color: '#6B7280'
    }
  ];
};

// 文字列を安全にトリムする関数
export const safeTrim = (str: string | undefined | null): string => {
  return str?.trim() || '';
};

// オブジェクトから空の値を除去する関数
export const removeEmptyValues = <T extends Record<string, any>>(obj: T): Partial<T> => {
  const result: Partial<T> = {};
  
  for (const [key, value] of Object.entries(obj)) {
    if (value !== null && value !== undefined && value !== '') {
      result[key as keyof T] = value;
    }
  }
  
  return result;
};

// 配列をシャッフルする関数
export const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// デバウンス関数
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

// 日付範囲のプリセット定義
export type DateRangePreset = 'today' | 'this-week' | 'this-month' | 'overdue' | 'no-due-date';

// 日付範囲プリセットのラベル
export const getDateRangePresetLabel = (preset: DateRangePreset): string => {
  const labels: Record<DateRangePreset, string> = {
    'today': '今日',
    'this-week': '今週',
    'this-month': '今月',
    'overdue': '期限切れ',
    'no-due-date': '期限なし'
  };
  return labels[preset];
};

// 日付範囲プリセットから実際の日付範囲を取得
export const getDateRangeFromPreset = (preset: DateRangePreset): { start?: Date; end?: Date } | null => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  switch (preset) {
    case 'today':
      return {
        start: today,
        end: new Date(today.getTime() + 24 * 60 * 60 * 1000 - 1) // 今日の23:59:59
      };
      
    case 'this-week':
      const startOfWeek = new Date(today);
      const dayOfWeek = today.getDay();
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // 月曜日を週の始まりとする
      startOfWeek.setDate(today.getDate() - daysToMonday);
      
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);
      
      return {
        start: startOfWeek,
        end: endOfWeek
      };
      
    case 'this-month':
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      endOfMonth.setHours(23, 59, 59, 999);
      
      return {
        start: startOfMonth,
        end: endOfMonth
      };
      
    case 'overdue':
      return {
        end: new Date(today.getTime() - 1) // 昨日まで
      };
      
    case 'no-due-date':
      // 期限なしは特別な処理が必要なのでnullを返す
      return null;
      
    default:
      return {};
  }
};

// 週の開始日を取得（月曜日）
export const getStartOfWeek = (date: Date): Date => {
  const result = new Date(date);
  const dayOfWeek = result.getDay();
  const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  result.setDate(result.getDate() - daysToMonday);
  result.setHours(0, 0, 0, 0);
  return result;
};

// 週の終了日を取得（日曜日）
export const getEndOfWeek = (date: Date): Date => {
  const result = getStartOfWeek(date);
  result.setDate(result.getDate() + 6);
  result.setHours(23, 59, 59, 999);
  return result;
};

// 月の開始日を取得
export const getStartOfMonth = (date: Date): Date => {
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

// 月の終了日を取得
export const getEndOfMonth = (date: Date): Date => {
  const result = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  result.setHours(23, 59, 59, 999);
  return result;
};

// 日付が範囲内にあるかチェック
export const isDateInRange = (date: Date, start?: Date, end?: Date): boolean => {
  if (start && date < start) return false;
  if (end && date > end) return false;
  return true;
};