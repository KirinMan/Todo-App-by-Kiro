/**
 * useFocusManagement フックのユニットテスト
 * 要件: 6.2, 6.3 - フォーカス管理の改善とアクセシビリティ対応
 */

import { renderHook, act } from '@testing-library/react';
import { useFocusManagement, useFocusVisible, useSkipLinks } from '../useFocusManagement';
import { createRef } from 'react';

describe('useFocusManagement', () => {
  let container: HTMLDivElement;
  let containerRef: React.RefObject<HTMLDivElement>;

  beforeEach(() => {
    container = document.createElement('div');
    containerRef = createRef();
    (containerRef as any).current = container;
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.removeChild(container);
    jest.clearAllMocks();
  });

  const createFocusableElements = () => {
    const button1 = document.createElement('button');
    button1.textContent = 'Button 1';
    button1.id = 'btn1';
    
    const button2 = document.createElement('button');
    button2.textContent = 'Button 2';
    button2.id = 'btn2';
    
    const input = document.createElement('input');
    input.type = 'text';
    input.id = 'input1';
    
    container.appendChild(button1);
    container.appendChild(button2);
    container.appendChild(input);
    
    return { button1, button2, input };
  };

  it('フォーカス可能な要素を正しく取得する', () => {
    const { button1, button2, input } = createFocusableElements();
    
    const { result } = renderHook(() => 
      useFocusManagement(containerRef, { enabled: true })
    );
    
    const focusableElements = result.current.getFocusableElements();
    
    expect(focusableElements).toHaveLength(3);
    expect(focusableElements).toContain(button1);
    expect(focusableElements).toContain(button2);
    expect(focusableElements).toContain(input);
  });

  it('無効化された要素を除外する', () => {
    const { button1, button2 } = createFocusableElements();
    button2.disabled = true;
    
    const { result } = renderHook(() => 
      useFocusManagement(containerRef, { enabled: true })
    );
    
    const focusableElements = result.current.getFocusableElements();
    
    expect(focusableElements).toHaveLength(2);
    expect(focusableElements).toContain(button1);
    expect(focusableElements).not.toContain(button2);
  });

  it('最初の要素にフォーカスできる', () => {
    const { button1 } = createFocusableElements();
    
    const { result } = renderHook(() => 
      useFocusManagement(containerRef, { enabled: true })
    );
    
    act(() => {
      const success = result.current.focusFirst();
      expect(success).toBe(true);
    });
    
    expect(document.activeElement).toBe(button1);
  });

  it('最後の要素にフォーカスできる', () => {
    const { input } = createFocusableElements();
    
    const { result } = renderHook(() => 
      useFocusManagement(containerRef, { enabled: true })
    );
    
    act(() => {
      const success = result.current.focusLast();
      expect(success).toBe(true);
    });
    
    expect(document.activeElement).toBe(input);
  });

  it('次の要素にフォーカスできる', () => {
    const { button1, button2 } = createFocusableElements();
    button1.focus();
    
    const { result } = renderHook(() => 
      useFocusManagement(containerRef, { enabled: true })
    );
    
    act(() => {
      const success = result.current.focusNext();
      expect(success).toBe(true);
    });
    
    expect(document.activeElement).toBe(button2);
  });

  it('前の要素にフォーカスできる', () => {
    const { button1, button2 } = createFocusableElements();
    button2.focus();
    
    const { result } = renderHook(() => 
      useFocusManagement(containerRef, { enabled: true })
    );
    
    act(() => {
      const success = result.current.focusPrevious();
      expect(success).toBe(true);
    });
    
    expect(document.activeElement).toBe(button1);
  });

  it('IDで要素にフォーカスできる', () => {
    const { button2 } = createFocusableElements();
    
    const { result } = renderHook(() => 
      useFocusManagement(containerRef, { enabled: true })
    );
    
    act(() => {
      const success = result.current.focusById('btn2');
      expect(success).toBe(true);
    });
    
    expect(document.activeElement).toBe(button2);
  });

  it('フォーカストラップが機能する', () => {
    const { button1, input } = createFocusableElements();
    input.focus();
    
    const { result } = renderHook(() => 
      useFocusManagement(containerRef, { enabled: true, trapFocus: true })
    );
    
    act(() => {
      const success = result.current.focusNext();
      expect(success).toBe(true);
    });
    
    // 最後の要素から次に進むと最初の要素に戻る
    expect(document.activeElement).toBe(button1);
  });

  it('自動フォーカスが機能する', async () => {
    const { button1 } = createFocusableElements();
    
    renderHook(() => 
      useFocusManagement(containerRef, { enabled: true, autoFocus: true })
    );
    
    // 自動フォーカスは少し遅延があるため待機
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 150));
    });
    
    expect(document.activeElement).toBe(button1);
  });

  it('無効化されている場合は何もしない', () => {
    createFocusableElements();
    
    const { result } = renderHook(() => 
      useFocusManagement(containerRef, { enabled: false })
    );
    
    const focusableElements = result.current.getFocusableElements();
    expect(focusableElements).toHaveLength(0);
    
    act(() => {
      const success = result.current.focusFirst();
      expect(success).toBe(false);
    });
  });

  it('フォーカス可能要素がない場合は false を返す', () => {
    // フォーカス可能要素を作成しない
    
    const { result } = renderHook(() => 
      useFocusManagement(containerRef, { enabled: true })
    );
    
    act(() => {
      const success = result.current.focusFirst();
      expect(success).toBe(false);
    });
  });
});

describe('useFocusVisible', () => {
  beforeEach(() => {
    // DOM をクリーンアップ
    document.querySelectorAll('.focus-visible').forEach(el => {
      el.classList.remove('focus-visible');
    });
  });

  it('キーボードイベント後のフォーカスで focus-visible クラスが追加される', () => {
    const button = document.createElement('button');
    button.textContent = 'Test Button';
    document.body.appendChild(button);
    
    renderHook(() => useFocusVisible());
    
    // キーボードイベントをシミュレート
    const keyEvent = new KeyboardEvent('keydown', { key: 'Tab' });
    document.dispatchEvent(keyEvent);
    
    // フォーカスイベントをシミュレート
    const focusEvent = new FocusEvent('focus', { bubbles: true });
    Object.defineProperty(focusEvent, 'target', { value: button });
    button.dispatchEvent(focusEvent);
    
    expect(button.classList.contains('focus-visible')).toBe(true);
    
    document.body.removeChild(button);
  });

  it('マウスイベント後のフォーカスでは focus-visible クラスが追加されない', () => {
    const button = document.createElement('button');
    button.textContent = 'Test Button';
    document.body.appendChild(button);
    
    renderHook(() => useFocusVisible());
    
    // マウスイベントをシミュレート
    const pointerEvent = new PointerEvent('pointerdown');
    document.dispatchEvent(pointerEvent);
    
    // フォーカスイベントをシミュレート
    const focusEvent = new FocusEvent('focus', { bubbles: true });
    Object.defineProperty(focusEvent, 'target', { value: button });
    button.dispatchEvent(focusEvent);
    
    expect(button.classList.contains('focus-visible')).toBe(false);
    
    document.body.removeChild(button);
  });

  it('ブラーイベントで focus-visible クラスが削除される', () => {
    const button = document.createElement('button');
    button.textContent = 'Test Button';
    button.classList.add('focus-visible');
    document.body.appendChild(button);
    
    renderHook(() => useFocusVisible());
    
    // ブラーイベントをシミュレート
    const blurEvent = new FocusEvent('blur', { bubbles: true });
    Object.defineProperty(blurEvent, 'target', { value: button });
    button.dispatchEvent(blurEvent);
    
    expect(button.classList.contains('focus-visible')).toBe(false);
    
    document.body.removeChild(button);
  });
});

describe('useSkipLinks', () => {
  const mockLinks = [
    { href: '#main', label: 'メインコンテンツへスキップ' },
    { href: '#nav', label: 'ナビゲーションへスキップ' },
  ];

  it('スキップリンクが正しく作成される', () => {
    renderHook(() => useSkipLinks(mockLinks));
    
    const skipLinksContainer = document.querySelector('.skip-links');
    expect(skipLinksContainer).toBeInTheDocument();
    
    const links = document.querySelectorAll('.skip-link');
    expect(links).toHaveLength(2);
    
    expect(links[0]).toHaveAttribute('href', '#main');
    expect(links[0]).toHaveTextContent('メインコンテンツへスキップ');
    
    expect(links[1]).toHaveAttribute('href', '#nav');
    expect(links[1]).toHaveTextContent('ナビゲーションへスキップ');
  });

  it('アンマウント時にスキップリンクが削除される', () => {
    const { unmount } = renderHook(() => useSkipLinks(mockLinks));
    
    expect(document.querySelector('.skip-links')).toBeInTheDocument();
    
    unmount();
    
    expect(document.querySelector('.skip-links')).not.toBeInTheDocument();
  });

  it('空のリンク配列でも正常に動作する', () => {
    renderHook(() => useSkipLinks([]));
    
    const skipLinksContainer = document.querySelector('.skip-links');
    expect(skipLinksContainer).toBeInTheDocument();
    
    const links = document.querySelectorAll('.skip-link');
    expect(links).toHaveLength(0);
  });
});