/**
 * キーボードショートカット管理フック
 * 要件: 6.2 - キーボードナビゲーション対応
 */

import { useEffect, useCallback, useRef } from 'react';

export interface KeyboardShortcut {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  metaKey?: boolean;
  action: () => void;
  description: string;
  preventDefault?: boolean;
}

export interface UseKeyboardShortcutsOptions {
  shortcuts: KeyboardShortcut[];
  enabled?: boolean;
  target?: HTMLElement | null;
}

/**
 * キーボードショートカットを管理するフック
 */
export const useKeyboardShortcuts = ({
  shortcuts,
  enabled = true,
  target
}: UseKeyboardShortcutsOptions) => {
  const shortcutsRef = useRef<KeyboardShortcut[]>(shortcuts);
  
  // ショートカットの更新
  useEffect(() => {
    shortcutsRef.current = shortcuts;
  }, [shortcuts]);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return;

    // フォーカスが入力要素にある場合は一部のショートカットを無効化
    const activeElement = document.activeElement;
    const isInputFocused = activeElement && (
      activeElement.tagName === 'INPUT' ||
      activeElement.tagName === 'TEXTAREA' ||
      activeElement.getAttribute('contenteditable') === 'true'
    );

    for (const shortcut of shortcutsRef.current) {
      const {
        key,
        ctrlKey = false,
        altKey = false,
        shiftKey = false,
        metaKey = false,
        action,
        preventDefault = true
      } = shortcut;

      // キーの組み合わせをチェック
      const keyMatches = event.key.toLowerCase() === key.toLowerCase();
      const ctrlMatches = event.ctrlKey === ctrlKey;
      const altMatches = event.altKey === altKey;
      const shiftMatches = event.shiftKey === shiftKey;
      const metaMatches = event.metaKey === metaKey;

      if (keyMatches && ctrlMatches && altMatches && shiftMatches && metaMatches) {
        // 入力要素にフォーカスがある場合、Ctrl/Cmd系のショートカットのみ許可
        if (isInputFocused && !ctrlKey && !metaKey && !altKey) {
          continue;
        }

        if (preventDefault) {
          event.preventDefault();
          event.stopPropagation();
        }
        
        action();
        break;
      }
    }
  }, [enabled]);

  useEffect(() => {
    const targetElement = target || document;
    
    if (enabled) {
      targetElement.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      targetElement.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown, enabled, target]);

  return {
    shortcuts: shortcutsRef.current
  };
};

/**
 * グローバルキーボードショートカットのプリセット
 */
export const createGlobalShortcuts = (actions: {
  newTask?: () => void;
  search?: () => void;
  toggleTheme?: () => void;
  showHelp?: () => void;
  focusFirstTask?: () => void;
  focusLastTask?: () => void;
  selectAll?: () => void;
  deleteSelected?: () => void;
}): KeyboardShortcut[] => [
  // タスク作成
  {
    key: 'n',
    ctrlKey: true,
    action: actions.newTask || (() => {}),
    description: '新しいタスクを作成',
  },
  // 検索
  {
    key: 'f',
    ctrlKey: true,
    action: actions.search || (() => {}),
    description: '検索バーにフォーカス',
  },
  // テーマ切り替え
  {
    key: 't',
    ctrlKey: true,
    shiftKey: true,
    action: actions.toggleTheme || (() => {}),
    description: 'テーマを切り替え',
  },
  // ヘルプ表示
  {
    key: '?',
    shiftKey: true,
    action: actions.showHelp || (() => {}),
    description: 'ヘルプを表示',
  },
  // ナビゲーション
  {
    key: 'Home',
    action: actions.focusFirstTask || (() => {}),
    description: '最初のタスクにフォーカス',
  },
  {
    key: 'End',
    action: actions.focusLastTask || (() => {}),
    description: '最後のタスクにフォーカス',
  },
  // 選択操作
  {
    key: 'a',
    ctrlKey: true,
    action: actions.selectAll || (() => {}),
    description: 'すべて選択',
  },
  {
    key: 'Delete',
    action: actions.deleteSelected || (() => {}),
    description: '選択したタスクを削除',
  },
];

/**
 * タスクアイテム用のキーボードショートカット
 */
export const createTaskShortcuts = (actions: {
  toggle?: () => void;
  edit?: () => void;
  delete?: () => void;
  moveUp?: () => void;
  moveDown?: () => void;
}): KeyboardShortcut[] => [
  // タスクの完了切り替え
  {
    key: ' ',
    action: actions.toggle || (() => {}),
    description: 'タスクの完了状態を切り替え',
  },
  // 編集
  {
    key: 'Enter',
    action: actions.edit || (() => {}),
    description: 'タスクを編集',
  },
  // 削除
  {
    key: 'Delete',
    action: actions.delete || (() => {}),
    description: 'タスクを削除',
  },
  // 移動
  {
    key: 'ArrowUp',
    ctrlKey: true,
    action: actions.moveUp || (() => {}),
    description: 'タスクを上に移動',
  },
  {
    key: 'ArrowDown',
    ctrlKey: true,
    action: actions.moveDown || (() => {}),
    description: 'タスクを下に移動',
  },
];

/**
 * キーボードショートカットのヘルプテキストを生成
 */
export const formatShortcutKey = (shortcut: KeyboardShortcut): string => {
  const parts: string[] = [];
  
  if (shortcut.ctrlKey) parts.push('Ctrl');
  if (shortcut.metaKey) parts.push('Cmd');
  if (shortcut.altKey) parts.push('Alt');
  if (shortcut.shiftKey) parts.push('Shift');
  
  parts.push(shortcut.key);
  
  return parts.join(' + ');
};