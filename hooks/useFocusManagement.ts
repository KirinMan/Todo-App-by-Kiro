/**
 * フォーカス管理フック
 * 要件: 6.2, 6.3 - フォーカス管理の改善とアクセシビリティ対応
 */

import { useEffect, useRef, useCallback } from 'react';

export interface FocusableElement {
  element: HTMLElement;
  id: string;
  priority?: number;
}

export interface UseFocusManagementOptions {
  enabled?: boolean;
  trapFocus?: boolean;
  restoreFocus?: boolean;
  autoFocus?: boolean;
  focusableSelector?: string;
}

/**
 * フォーカス管理を行うフック
 */
export const useFocusManagement = (
  containerRef: React.RefObject<HTMLElement>,
  options: UseFocusManagementOptions = {}
) => {
  const {
    enabled = true,
    trapFocus = false,
    restoreFocus = true,
    autoFocus = false,
    focusableSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  } = options;

  const previousFocusRef = useRef<HTMLElement | null>(null);
  const focusableElementsRef = useRef<HTMLElement[]>([]);

  /**
   * フォーカス可能な要素を取得
   */
  const getFocusableElements = useCallback((): HTMLElement[] => {
    if (!containerRef.current || !enabled) return [];

    const elements = Array.from(
      containerRef.current.querySelectorAll(focusableSelector)
    ) as HTMLElement[];

    return elements.filter(element => {
      return (
        !element.disabled &&
        element.tabIndex !== -1 &&
        element.offsetWidth > 0 &&
        element.offsetHeight > 0 &&
        getComputedStyle(element).visibility !== 'hidden'
      );
    });
  }, [containerRef, enabled, focusableSelector]);

  /**
   * 最初のフォーカス可能要素にフォーカス
   */
  const focusFirst = useCallback(() => {
    const elements = getFocusableElements();
    if (elements.length > 0) {
      elements[0].focus();
      return true;
    }
    return false;
  }, [getFocusableElements]);

  /**
   * 最後のフォーカス可能要素にフォーカス
   */
  const focusLast = useCallback(() => {
    const elements = getFocusableElements();
    if (elements.length > 0) {
      elements[elements.length - 1].focus();
      return true;
    }
    return false;
  }, [getFocusableElements]);

  /**
   * 次のフォーカス可能要素にフォーカス
   */
  const focusNext = useCallback(() => {
    const elements = getFocusableElements();
    const currentIndex = elements.findIndex(el => el === document.activeElement);
    
    if (currentIndex !== -1 && currentIndex < elements.length - 1) {
      elements[currentIndex + 1].focus();
      return true;
    } else if (trapFocus && elements.length > 0) {
      elements[0].focus();
      return true;
    }
    return false;
  }, [getFocusableElements, trapFocus]);

  /**
   * 前のフォーカス可能要素にフォーカス
   */
  const focusPrevious = useCallback(() => {
    const elements = getFocusableElements();
    const currentIndex = elements.findIndex(el => el === document.activeElement);
    
    if (currentIndex > 0) {
      elements[currentIndex - 1].focus();
      return true;
    } else if (trapFocus && elements.length > 0) {
      elements[elements.length - 1].focus();
      return true;
    }
    return false;
  }, [getFocusableElements, trapFocus]);

  /**
   * 指定されたIDの要素にフォーカス
   */
  const focusById = useCallback((id: string) => {
    const element = document.getElementById(id);
    if (element && !element.disabled) {
      element.focus();
      return true;
    }
    return false;
  }, []);

  /**
   * フォーカストラップのキーボードハンドラー
   */
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled || !trapFocus) return;

    if (event.key === 'Tab') {
      const elements = getFocusableElements();
      if (elements.length === 0) return;

      const firstElement = elements[0];
      const lastElement = elements[elements.length - 1];
      const activeElement = document.activeElement as HTMLElement;

      if (event.shiftKey) {
        // Shift + Tab (逆方向)
        if (activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        }
      } else {
        // Tab (順方向)
        if (activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    }
  }, [enabled, trapFocus, getFocusableElements]);

  /**
   * フォーカス可能要素のリストを更新
   */
  const updateFocusableElements = useCallback(() => {
    focusableElementsRef.current = getFocusableElements();
  }, [getFocusableElements]);

  // 初期化とクリーンアップ
  useEffect(() => {
    if (!enabled) return;

    // 現在のフォーカスを保存
    if (restoreFocus) {
      previousFocusRef.current = document.activeElement as HTMLElement;
    }

    // 自動フォーカス
    if (autoFocus) {
      const timer = setTimeout(() => {
        focusFirst();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [enabled, restoreFocus, autoFocus, focusFirst]);

  // フォーカストラップの設定
  useEffect(() => {
    if (!enabled || !trapFocus || !containerRef.current) return;

    const container = containerRef.current;
    container.addEventListener('keydown', handleKeyDown);

    return () => {
      container.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled, trapFocus, handleKeyDown, containerRef]);

  // フォーカス可能要素の監視
  useEffect(() => {
    if (!enabled || !containerRef.current) return;

    const observer = new MutationObserver(() => {
      updateFocusableElements();
    });

    observer.observe(containerRef.current, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['disabled', 'tabindex', 'hidden']
    });

    // 初期更新
    updateFocusableElements();

    return () => {
      observer.disconnect();
    };
  }, [enabled, containerRef, updateFocusableElements]);

  // クリーンアップ時のフォーカス復元
  useEffect(() => {
    return () => {
      if (restoreFocus && previousFocusRef.current) {
        // 少し遅延させてフォーカスを復元
        setTimeout(() => {
          if (previousFocusRef.current && document.contains(previousFocusRef.current)) {
            previousFocusRef.current.focus();
          }
        }, 0);
      }
    };
  }, [restoreFocus]);

  return {
    focusFirst,
    focusLast,
    focusNext,
    focusPrevious,
    focusById,
    getFocusableElements,
    updateFocusableElements,
    focusableElements: focusableElementsRef.current
  };
};

/**
 * フォーカス可視性を管理するフック
 */
export const useFocusVisible = () => {
  useEffect(() => {
    let hadKeyboardEvent = false;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab' || event.key === 'ArrowUp' || event.key === 'ArrowDown' || 
          event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Enter' || 
          event.key === ' ') {
        hadKeyboardEvent = true;
      }
    };

    const handlePointerDown = () => {
      hadKeyboardEvent = false;
    };

    const handleFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (hadKeyboardEvent || target.matches(':focus-visible')) {
        target.classList.add('focus-visible');
      }
    };

    const handleBlur = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      target.classList.remove('focus-visible');
    };

    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('focus', handleFocus, true);
    document.addEventListener('blur', handleBlur, true);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('focus', handleFocus, true);
      document.removeEventListener('blur', handleBlur, true);
    };
  }, []);
};

/**
 * スキップリンクを管理するフック
 */
export const useSkipLinks = (links: Array<{ href: string; label: string }>) => {
  useEffect(() => {
    const skipLinksContainer = document.createElement('div');
    skipLinksContainer.className = 'skip-links';
    skipLinksContainer.setAttribute('aria-label', 'スキップリンク');
    
    const skipLinksList = document.createElement('ul');
    skipLinksList.className = 'skip-links-list';
    
    links.forEach(link => {
      const listItem = document.createElement('li');
      const anchor = document.createElement('a');
      anchor.href = link.href;
      anchor.textContent = link.label;
      anchor.className = 'skip-link';
      
      listItem.appendChild(anchor);
      skipLinksList.appendChild(listItem);
    });
    
    skipLinksContainer.appendChild(skipLinksList);
    document.body.insertBefore(skipLinksContainer, document.body.firstChild);
    
    return () => {
      if (document.body.contains(skipLinksContainer)) {
        document.body.removeChild(skipLinksContainer);
      }
    };
  }, [links]);
};