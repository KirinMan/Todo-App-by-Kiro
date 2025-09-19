/**
 * キーボードショートカットフックのテスト
 */

import { renderHook, act } from '@testing-library/react';
import { useKeyboardShortcuts, createGlobalShortcuts, formatShortcutKey } from '../useKeyboardShortcuts';

describe('useKeyboardShortcuts', () => {
  let mockAction: jest.Mock;

  beforeEach(() => {
    mockAction = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should register keyboard shortcuts', () => {
    const shortcuts = [
      {
        key: 'n',
        ctrlKey: true,
        action: mockAction,
        description: 'New task'
      }
    ];

    renderHook(() => useKeyboardShortcuts({ shortcuts }));

    // Ctrl+N キーイベントをシミュレート
    const event = new KeyboardEvent('keydown', {
      key: 'n',
      ctrlKey: true,
      bubbles: true
    });

    act(() => {
      document.dispatchEvent(event);
    });

    expect(mockAction).toHaveBeenCalledTimes(1);
  });

  it('should not trigger shortcuts when disabled', () => {
    const shortcuts = [
      {
        key: 'n',
        ctrlKey: true,
        action: mockAction,
        description: 'New task'
      }
    ];

    renderHook(() => useKeyboardShortcuts({ shortcuts, enabled: false }));

    const event = new KeyboardEvent('keydown', {
      key: 'n',
      ctrlKey: true,
      bubbles: true
    });

    act(() => {
      document.dispatchEvent(event);
    });

    expect(mockAction).not.toHaveBeenCalled();
  });

  it('should handle multiple modifier keys', () => {
    const shortcuts = [
      {
        key: 't',
        ctrlKey: true,
        shiftKey: true,
        action: mockAction,
        description: 'Toggle theme'
      }
    ];

    renderHook(() => useKeyboardShortcuts({ shortcuts }));

    const event = new KeyboardEvent('keydown', {
      key: 't',
      ctrlKey: true,
      shiftKey: true,
      bubbles: true
    });

    act(() => {
      document.dispatchEvent(event);
    });

    expect(mockAction).toHaveBeenCalledTimes(1);
  });

  it('should not trigger when input is focused', () => {
    const shortcuts = [
      {
        key: 'n',
        action: mockAction,
        description: 'New task'
      }
    ];

    // 入力要素を作成してフォーカス
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();

    renderHook(() => useKeyboardShortcuts({ shortcuts }));

    const event = new KeyboardEvent('keydown', {
      key: 'n',
      bubbles: true
    });

    act(() => {
      document.dispatchEvent(event);
    });

    expect(mockAction).not.toHaveBeenCalled();

    document.body.removeChild(input);
  });
});

describe('createGlobalShortcuts', () => {
  it('should create global shortcuts with correct keys', () => {
    const actions = {
      newTask: jest.fn(),
      search: jest.fn(),
      toggleTheme: jest.fn()
    };

    const shortcuts = createGlobalShortcuts(actions);

    expect(shortcuts).toHaveLength(8);
    expect(shortcuts[0]).toMatchObject({
      key: 'n',
      ctrlKey: true,
      description: '新しいタスクを作成'
    });
    expect(shortcuts[1]).toMatchObject({
      key: 'f',
      ctrlKey: true,
      description: '検索バーにフォーカス'
    });
  });
});

describe('formatShortcutKey', () => {
  it('should format single key', () => {
    const shortcut = {
      key: 'Enter',
      action: jest.fn(),
      description: 'Submit'
    };

    expect(formatShortcutKey(shortcut)).toBe('Enter');
  });

  it('should format key with modifiers', () => {
    const shortcut = {
      key: 'n',
      ctrlKey: true,
      shiftKey: true,
      action: jest.fn(),
      description: 'New task'
    };

    expect(formatShortcutKey(shortcut)).toBe('Ctrl + Shift + n');
  });

  it('should format key with meta key', () => {
    const shortcut = {
      key: 's',
      metaKey: true,
      action: jest.fn(),
      description: 'Save'
    };

    expect(formatShortcutKey(shortcut)).toBe('Cmd + s');
  });
});