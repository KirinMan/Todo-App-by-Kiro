/**
 * ユーティリティ関数のテスト
 */

import {
  filterTodos,
  getDateRangeFromPreset,
  getDateRangePresetLabel,
  getDaysUntilDue,
  getDueDateStatus,
  isDateInRange
} from '../utils';
import { Todo, Priority, Category } from '../types';

// テスト用のサンプルデータ
const createSampleCategory = (): Category => ({
  id: 'cat-1',
  name: 'テストカテゴリ',
  color: '#3B82F6'
});

const createSampleTodo = (overrides: Partial<Todo> = {}): Todo => {
  const now = new Date();
  return {
    id: 'todo-1',
    title: 'テストタスク',
    description: 'テスト用の説明',
    completed: false,
    priority: 'medium' as Priority,
    category: createSampleCategory(),
    dueDate: new Date(now.getTime() + 24 * 60 * 60 * 1000), // 明日
    createdAt: now,
    updatedAt: now,
    ...overrides
  };
};

describe('filterTodos', () => {
  const todos: Todo[] = [
    createSampleTodo({
      id: '1',
      title: 'React学習',
      description: 'Reactの基礎を学ぶ',
      priority: 'high',
      completed: false
    }),
    createSampleTodo({
      id: '2',
      title: 'TypeScript復習',
      description: 'TypeScriptの型システム',
      priority: 'medium',
      completed: true
    }),
    createSampleTodo({
      id: '3',
      title: '買い物',
      description: '食材を購入',
      priority: 'low',
      completed: false,
      dueDate: undefined // 期限なし
    })
  ];

  test('検索フィルターが正しく動作する', () => {
    const result = filterTodos(todos, { search: 'React' });
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('React学習');
  });

  test('説明での検索が正しく動作する', () => {
    const result = filterTodos(todos, { search: 'TypeScript' });
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('TypeScript復習');
  });

  test('優先度フィルターが正しく動作する', () => {
    const result = filterTodos(todos, { priority: 'high' });
    expect(result).toHaveLength(1);
    expect(result[0].priority).toBe('high');
  });

  test('完了状態フィルターが正しく動作する', () => {
    const completedResult = filterTodos(todos, { completed: true });
    expect(completedResult).toHaveLength(1);
    expect(completedResult[0].completed).toBe(true);

    const pendingResult = filterTodos(todos, { completed: false });
    expect(pendingResult).toHaveLength(2);
    expect(pendingResult.every(todo => !todo.completed)).toBe(true);
  });

  test('期限なしフィルターが正しく動作する', () => {
    const result = filterTodos(todos, { 
      dueDateRange: { start: undefined, end: undefined } 
    });
    expect(result).toHaveLength(1);
    expect(result[0].dueDate).toBeUndefined();
  });

  test('複数フィルターの組み合わせが正しく動作する', () => {
    const result = filterTodos(todos, {
      search: 'React',
      priority: 'high',
      completed: false
    });
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('React学習');
  });
});

describe('getDateRangeFromPreset', () => {
  test('今日のプリセットが正しい日付範囲を返す', () => {
    const result = getDateRangeFromPreset('today');
    expect(result).not.toBeNull();
    
    if (result) {
      const today = new Date();
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      
      expect(result.start).toEqual(todayStart);
      expect(result.end).toBeDefined();
    }
  });

  test('今週のプリセットが正しい日付範囲を返す', () => {
    const result = getDateRangeFromPreset('this-week');
    expect(result).not.toBeNull();
    
    if (result) {
      expect(result.start).toBeDefined();
      expect(result.end).toBeDefined();
    }
  });

  test('期限なしのプリセットがnullを返す', () => {
    const result = getDateRangeFromPreset('no-due-date');
    expect(result).toBeNull();
  });
});

describe('getDateRangePresetLabel', () => {
  test('プリセットラベルが正しく返される', () => {
    expect(getDateRangePresetLabel('today')).toBe('今日');
    expect(getDateRangePresetLabel('this-week')).toBe('今週');
    expect(getDateRangePresetLabel('this-month')).toBe('今月');
    expect(getDateRangePresetLabel('overdue')).toBe('期限切れ');
    expect(getDateRangePresetLabel('no-due-date')).toBe('期限なし');
  });
});

describe('getDaysUntilDue', () => {
  test('期限までの日数が正しく計算される', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const result = getDaysUntilDue(tomorrow);
    expect(result).toBe(1);
  });

  test('過去の日付で負の値が返される', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    const result = getDaysUntilDue(yesterday);
    expect(result).toBeLessThan(0);
  });
});

describe('getDueDateStatus', () => {
  test('期限なしの場合にnoneが返される', () => {
    const result = getDueDateStatus();
    expect(result).toBe('none');
  });

  test('期限切れの場合にoverdueが返される', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    const result = getDueDateStatus(yesterday);
    expect(result).toBe('overdue');
  });

  test('期限が近い場合にdue-soonが返される', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const result = getDueDateStatus(tomorrow);
    expect(result).toBe('due-soon');
  });

  test('期限まで余裕がある場合にupcomingが返される', () => {
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    
    const result = getDueDateStatus(nextWeek);
    expect(result).toBe('upcoming');
  });
});

describe('isDateInRange', () => {
  const testDate = new Date('2024-01-15');
  const startDate = new Date('2024-01-10');
  const endDate = new Date('2024-01-20');

  test('日付が範囲内にある場合にtrueが返される', () => {
    const result = isDateInRange(testDate, startDate, endDate);
    expect(result).toBe(true);
  });

  test('日付が範囲外にある場合にfalseが返される', () => {
    const earlyDate = new Date('2024-01-05');
    const result = isDateInRange(earlyDate, startDate, endDate);
    expect(result).toBe(false);
  });

  test('開始日のみ指定された場合に正しく判定される', () => {
    const result1 = isDateInRange(testDate, startDate);
    expect(result1).toBe(true);

    const earlyDate = new Date('2024-01-05');
    const result2 = isDateInRange(earlyDate, startDate);
    expect(result2).toBe(false);
  });

  test('終了日のみ指定された場合に正しく判定される', () => {
    const result1 = isDateInRange(testDate, undefined, endDate);
    expect(result1).toBe(true);

    const lateDate = new Date('2024-01-25');
    const result2 = isDateInRange(lateDate, undefined, endDate);
    expect(result2).toBe(false);
  });
});