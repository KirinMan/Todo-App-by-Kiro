/**
 * 期限管理ユーティリティのテスト
 * 要件: 2.2, 2.5 - 期限管理と通知機能のテスト
 */

import {
  getDaysUntilDue,
  getDueDateStatus,
  getDueDateStatusLabel,
  getDueDateStatusStyles,
  sortTodosByDueDate,
  sortTodosByDueDatePriority,
  getTasksRequiringNotification,
  generateDueDateNotification,
  getDueDateStats,
  calculateDueDateUrgencyScore,
  dueDateFilterPresets
} from '../due-date-utils';
import { Todo, Priority, Category } from '../types';

// テスト用のヘルパー関数
const createMockTodo = (
  id: string,
  title: string,
  dueDate?: Date,
  completed: boolean = false,
  priority: Priority = 'medium'
): Todo => {
  const now = new Date();
  const category: Category = { id: '1', name: 'Test', color: '#000000' };
  
  return {
    id,
    title,
    description: `Description for ${title}`,
    completed,
    priority,
    category,
    dueDate,
    createdAt: now,
    updatedAt: now,
  };
};

describe('due-date-utils', () => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

  describe('getDaysUntilDue', () => {
    it('should calculate days until due correctly', () => {
      expect(getDaysUntilDue(today)).toBe(0);
      expect(getDaysUntilDue(tomorrow)).toBe(1);
      expect(getDaysUntilDue(yesterday)).toBe(-1);
      expect(getDaysUntilDue(nextWeek)).toBe(7);
    });
  });

  describe('getDueDateStatus', () => {
    it('should return correct status for different dates', () => {
      expect(getDueDateStatus(undefined)).toBe('none');
      expect(getDueDateStatus(yesterday)).toBe('overdue');
      expect(getDueDateStatus(today)).toBe('due-today');
      expect(getDueDateStatus(tomorrow)).toBe('due-tomorrow');
      
      const threeDaysLater = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);
      expect(getDueDateStatus(threeDaysLater)).toBe('due-this-week');
      
      const twoWeeksLater = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);
      expect(getDueDateStatus(twoWeeksLater)).toBe('due-soon');
      
      const oneMonthLater = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
      expect(getDueDateStatus(oneMonthLater)).toBe('upcoming');
    });
  });

  describe('getDueDateStatusLabel', () => {
    it('should return correct Japanese labels', () => {
      expect(getDueDateStatusLabel('overdue')).toBe('期限切れ');
      expect(getDueDateStatusLabel('due-today')).toBe('今日まで');
      expect(getDueDateStatusLabel('due-tomorrow')).toBe('明日まで');
      expect(getDueDateStatusLabel('due-this-week')).toBe('今週中');
      expect(getDueDateStatusLabel('due-soon')).toBe('近日中');
      expect(getDueDateStatusLabel('upcoming')).toBe('予定');
      expect(getDueDateStatusLabel('none')).toBe('期限なし');
    });
  });

  describe('getDueDateStatusStyles', () => {
    it('should return correct styles for different statuses', () => {
      const overdueStyles = getDueDateStatusStyles('overdue');
      expect(overdueStyles.badgeVariant).toBe('danger');
      expect(overdueStyles.textColor).toContain('red');

      const dueTodayStyles = getDueDateStatusStyles('due-today');
      expect(dueTodayStyles.badgeVariant).toBe('danger');

      const dueTomorrowStyles = getDueDateStatusStyles('due-tomorrow');
      expect(dueTomorrowStyles.badgeVariant).toBe('warning');

      const upcomingStyles = getDueDateStatusStyles('upcoming');
      expect(upcomingStyles.badgeVariant).toBe('default');
    });
  });

  describe('sortTodosByDueDate', () => {
    it('should sort todos by due date correctly', () => {
      const todos = [
        createMockTodo('1', 'Task 1', nextWeek),
        createMockTodo('2', 'Task 2', yesterday),
        createMockTodo('3', 'Task 3', tomorrow),
        createMockTodo('4', 'Task 4'), // no due date
      ];

      const sortedAsc = sortTodosByDueDate(todos, 'asc');
      expect(sortedAsc[0].id).toBe('2'); // yesterday
      expect(sortedAsc[1].id).toBe('3'); // tomorrow
      expect(sortedAsc[2].id).toBe('1'); // next week
      expect(sortedAsc[3].id).toBe('4'); // no due date (last)

      const sortedDesc = sortTodosByDueDate(todos, 'desc');
      expect(sortedDesc[0].id).toBe('1'); // next week
      expect(sortedDesc[1].id).toBe('3'); // tomorrow
      expect(sortedDesc[2].id).toBe('2'); // yesterday
      expect(sortedDesc[3].id).toBe('4'); // no due date (last)
    });
  });

  describe('sortTodosByDueDatePriority', () => {
    it('should sort todos by due date priority correctly', () => {
      const todos = [
        createMockTodo('1', 'Task 1', nextWeek),
        createMockTodo('2', 'Task 2', yesterday), // overdue
        createMockTodo('3', 'Task 3', today), // due today
        createMockTodo('4', 'Task 4'), // no due date
      ];

      const sorted = sortTodosByDueDatePriority(todos);
      expect(sorted[0].id).toBe('2'); // overdue (highest priority)
      expect(sorted[1].id).toBe('3'); // due today
      expect(sorted[2].id).toBe('1'); // upcoming
      expect(sorted[3].id).toBe('4'); // no due date (lowest priority)
    });
  });

  describe('getTasksRequiringNotification', () => {
    it('should return only tasks that require notification', () => {
      const todos = [
        createMockTodo('1', 'Overdue task', yesterday, false),
        createMockTodo('2', 'Due today task', today, false),
        createMockTodo('3', 'Due tomorrow task', tomorrow, false),
        createMockTodo('4', 'Completed overdue task', yesterday, true),
        createMockTodo('5', 'Future task', nextWeek, false),
        createMockTodo('6', 'No due date task'),
      ];

      const notificationTasks = getTasksRequiringNotification(todos);
      expect(notificationTasks).toHaveLength(3);
      expect(notificationTasks.map(t => t.id)).toEqual(['1', '2', '3']);
    });
  });

  describe('generateDueDateNotification', () => {
    it('should generate notification for overdue task', () => {
      const todo = createMockTodo('1', 'Overdue task', yesterday, false);
      const notification = generateDueDateNotification(todo);

      expect(notification).not.toBeNull();
      expect(notification!.type).toBe('overdue');
      expect(notification!.title).toBe('Overdue task');
      expect(notification!.message).toContain('1日前に期限が切れています');
    });

    it('should generate notification for due today task', () => {
      const todo = createMockTodo('1', 'Due today task', today, false);
      const notification = generateDueDateNotification(todo);

      expect(notification).not.toBeNull();
      expect(notification!.type).toBe('due-today');
      expect(notification!.message).toBe('今日が期限です');
    });

    it('should generate notification for due tomorrow task', () => {
      const todo = createMockTodo('1', 'Due tomorrow task', tomorrow, false);
      const notification = generateDueDateNotification(todo);

      expect(notification).not.toBeNull();
      expect(notification!.type).toBe('due-tomorrow');
      expect(notification!.message).toBe('明日が期限です');
    });

    it('should not generate notification for completed task', () => {
      const todo = createMockTodo('1', 'Completed task', yesterday, true);
      const notification = generateDueDateNotification(todo);

      expect(notification).toBeNull();
    });

    it('should not generate notification for task without due date', () => {
      const todo = createMockTodo('1', 'No due date task');
      const notification = generateDueDateNotification(todo);

      expect(notification).toBeNull();
    });
  });

  describe('getDueDateStats', () => {
    it('should calculate due date statistics correctly', () => {
      const todos = [
        createMockTodo('1', 'Overdue task', yesterday, false),
        createMockTodo('2', 'Due today task', today, false),
        createMockTodo('3', 'Due tomorrow task', tomorrow, false),
        createMockTodo('4', 'Completed task', yesterday, true),
        createMockTodo('5', 'Future task', nextWeek, false),
        createMockTodo('6', 'No due date task'),
      ];

      const stats = getDueDateStats(todos);
      expect(stats.overdue).toBe(1);
      expect(stats.dueToday).toBe(1);
      expect(stats.dueTomorrow).toBe(1);
      expect(stats.dueThisWeek).toBe(3); // today + tomorrow + this week
      expect(stats.noDueDate).toBe(1);
      expect(stats.total).toBe(5); // excluding completed tasks
      expect(stats.withDueDate).toBe(4);
    });
  });

  describe('calculateDueDateUrgencyScore', () => {
    it('should calculate urgency score correctly', () => {
      const overdueTask = createMockTodo('1', 'Overdue task', yesterday, false);
      const dueTodayTask = createMockTodo('2', 'Due today task', today, false);
      const dueTomorrowTask = createMockTodo('3', 'Due tomorrow task', tomorrow, false);
      const futureTask = createMockTodo('4', 'Future task', nextWeek, false);
      const completedTask = createMockTodo('5', 'Completed task', yesterday, true);
      const noDueDateTask = createMockTodo('6', 'No due date task');

      expect(calculateDueDateUrgencyScore(overdueTask)).toBeGreaterThan(1000);
      expect(calculateDueDateUrgencyScore(dueTodayTask)).toBe(900);
      expect(calculateDueDateUrgencyScore(dueTomorrowTask)).toBe(800);
      expect(calculateDueDateUrgencyScore(futureTask)).toBeLessThan(500);
      expect(calculateDueDateUrgencyScore(completedTask)).toBe(0);
      expect(calculateDueDateUrgencyScore(noDueDateTask)).toBe(0);
    });
  });

  describe('dueDateFilterPresets', () => {
    it('should filter overdue tasks correctly', () => {
      const todos = [
        createMockTodo('1', 'Overdue task', yesterday, false),
        createMockTodo('2', 'Due today task', today, false),
        createMockTodo('3', 'Completed overdue task', yesterday, true),
      ];

      const overdueFilter = dueDateFilterPresets.overdue.filter;
      const filtered = todos.filter(overdueFilter);
      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe('1');
    });

    it('should filter due today tasks correctly', () => {
      const todos = [
        createMockTodo('1', 'Overdue task', yesterday, false),
        createMockTodo('2', 'Due today task', today, false),
        createMockTodo('3', 'Due tomorrow task', tomorrow, false),
      ];

      const dueTodayFilter = dueDateFilterPresets.dueToday.filter;
      const filtered = todos.filter(dueTodayFilter);
      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe('2');
    });

    it('should filter no due date tasks correctly', () => {
      const todos = [
        createMockTodo('1', 'Task with due date', today, false),
        createMockTodo('2', 'Task without due date'),
      ];

      const noDueDateFilter = dueDateFilterPresets.noDueDate.filter;
      const filtered = todos.filter(noDueDateFilter);
      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe('2');
    });
  });
});