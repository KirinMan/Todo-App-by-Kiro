/**
 * アクセシビリティユーティリティ関数
 * 要件: 6.2, 6.3 - アクセシビリティ機能の強化
 */

/**
 * ARIA属性を生成するユーティリティ
 */
export const createAriaAttributes = (options: {
  label?: string;
  labelledBy?: string;
  describedBy?: string;
  expanded?: boolean;
  selected?: boolean;
  checked?: boolean;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  live?: 'polite' | 'assertive' | 'off';
  atomic?: boolean;
  busy?: boolean;
  controls?: string;
  owns?: string;
  flowTo?: string;
  level?: number;
  posInSet?: number;
  setSize?: number;
}) => {
  const attributes: Record<string, string | boolean | number> = {};

  if (options.label) attributes['aria-label'] = options.label;
  if (options.labelledBy) attributes['aria-labelledby'] = options.labelledBy;
  if (options.describedBy) attributes['aria-describedby'] = options.describedBy;
  if (options.expanded !== undefined) attributes['aria-expanded'] = options.expanded;
  if (options.selected !== undefined) attributes['aria-selected'] = options.selected;
  if (options.checked !== undefined) attributes['aria-checked'] = options.checked;
  if (options.disabled !== undefined) attributes['aria-disabled'] = options.disabled;
  if (options.required !== undefined) attributes['aria-required'] = options.required;
  if (options.invalid !== undefined) attributes['aria-invalid'] = options.invalid;
  if (options.live) attributes['aria-live'] = options.live;
  if (options.atomic !== undefined) attributes['aria-atomic'] = options.atomic;
  if (options.busy !== undefined) attributes['aria-busy'] = options.busy;
  if (options.controls) attributes['aria-controls'] = options.controls;
  if (options.owns) attributes['aria-owns'] = options.owns;
  if (options.flowTo) attributes['aria-flowto'] = options.flowTo;
  if (options.level !== undefined) attributes['aria-level'] = options.level;
  if (options.posInSet !== undefined) attributes['aria-posinset'] = options.posInSet;
  if (options.setSize !== undefined) attributes['aria-setsize'] = options.setSize;

  return attributes;
};

/**
 * カラーコントラスト比を計算
 */
export const calculateContrastRatio = (color1: string, color2: string): number => {
  const getLuminance = (color: string): number => {
    // HEXカラーをRGBに変換
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16) / 255;
    const g = parseInt(hex.substr(2, 2), 16) / 255;
    const b = parseInt(hex.substr(4, 2), 16) / 255;

    // 相対輝度を計算
    const toLinear = (c: number) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    
    return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  };

  const lum1 = getLuminance(color1);
  const lum2 = getLuminance(color2);
  
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  
  return (brightest + 0.05) / (darkest + 0.05);
};

/**
 * WCAG準拠のカラーコントラストをチェック
 */
export const checkColorContrast = (
  foreground: string, 
  background: string, 
  level: 'AA' | 'AAA' = 'AA',
  size: 'normal' | 'large' = 'normal'
): { ratio: number; passes: boolean; recommendation?: string } => {
  const ratio = calculateContrastRatio(foreground, background);
  
  let requiredRatio: number;
  if (level === 'AAA') {
    requiredRatio = size === 'large' ? 4.5 : 7;
  } else {
    requiredRatio = size === 'large' ? 3 : 4.5;
  }
  
  const passes = ratio >= requiredRatio;
  
  let recommendation: string | undefined;
  if (!passes) {
    if (ratio < 3) {
      recommendation = 'コントラスト比が非常に低いです。より明るい前景色または暗い背景色を使用してください。';
    } else if (ratio < 4.5) {
      recommendation = 'コントラスト比が低いです。色の差をより大きくしてください。';
    } else {
      recommendation = 'AAA基準には達していませんが、AA基準は満たしています。';
    }
  }
  
  return { ratio, passes, recommendation };
};

/**
 * 高コントラストカラーを生成
 */
export const generateHighContrastColor = (
  baseColor: string,
  backgroundColor: string,
  targetRatio: number = 4.5
): string => {
  const baseLuminance = calculateContrastRatio(baseColor, '#000000');
  const bgLuminance = calculateContrastRatio(backgroundColor, '#000000');
  
  // 背景が明るい場合は暗い色、暗い場合は明るい色を生成
  if (bgLuminance > 0.5) {
    // 明るい背景 - 暗い前景色を生成
    return adjustColorForContrast(baseColor, backgroundColor, targetRatio, 'darken');
  } else {
    // 暗い背景 - 明るい前景色を生成
    return adjustColorForContrast(baseColor, backgroundColor, targetRatio, 'lighten');
  }
};

/**
 * コントラスト比を満たすように色を調整
 */
const adjustColorForContrast = (
  color: string,
  background: string,
  targetRatio: number,
  direction: 'lighten' | 'darken'
): string => {
  const hex = color.replace('#', '');
  let r = parseInt(hex.substr(0, 2), 16);
  let g = parseInt(hex.substr(2, 2), 16);
  let b = parseInt(hex.substr(4, 2), 16);
  
  const step = direction === 'lighten' ? 10 : -10;
  const limit = direction === 'lighten' ? 255 : 0;
  
  while (true) {
    const currentColor = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    const ratio = calculateContrastRatio(currentColor, background);
    
    if (ratio >= targetRatio || r === limit || g === limit || b === limit) {
      return currentColor;
    }
    
    r = Math.max(0, Math.min(255, r + step));
    g = Math.max(0, Math.min(255, g + step));
    b = Math.max(0, Math.min(255, b + step));
  }
};

/**
 * スクリーンリーダー用のテキストを生成
 */
export const createScreenReaderText = (options: {
  action?: string;
  object?: string;
  state?: string;
  position?: { current: number; total: number };
  level?: number;
  expanded?: boolean;
  selected?: boolean;
}): string => {
  const parts: string[] = [];
  
  if (options.action) parts.push(options.action);
  if (options.object) parts.push(options.object);
  if (options.state) parts.push(options.state);
  
  if (options.position) {
    parts.push(`${options.position.current}件中${options.position.total}件目`);
  }
  
  if (options.level !== undefined) {
    parts.push(`レベル${options.level}`);
  }
  
  if (options.expanded !== undefined) {
    parts.push(options.expanded ? '展開済み' : '折りたたみ済み');
  }
  
  if (options.selected !== undefined) {
    parts.push(options.selected ? '選択済み' : '未選択');
  }
  
  return parts.join('、');
};

/**
 * キーボードナビゲーション用のヘルパー
 */
export const createKeyboardNavigationHelpers = () => {
  const isNavigationKey = (key: string): boolean => {
    return ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'].includes(key);
  };
  
  const isActionKey = (key: string): boolean => {
    return ['Enter', ' ', 'Escape'].includes(key);
  };
  
  const isModifierKey = (event: KeyboardEvent): boolean => {
    return event.ctrlKey || event.altKey || event.shiftKey || event.metaKey;
  };
  
  return {
    isNavigationKey,
    isActionKey,
    isModifierKey
  };
};

/**
 * フォーカス管理のヘルパー
 */
export const createFocusHelpers = () => {
  const isFocusable = (element: HTMLElement): boolean => {
    if (element.disabled || element.hidden || element.tabIndex === -1) {
      return false;
    }
    
    const style = getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden') {
      return false;
    }
    
    return true;
  };
  
  const getFocusableElements = (container: HTMLElement): HTMLElement[] => {
    const selector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const elements = Array.from(container.querySelectorAll(selector)) as HTMLElement[];
    return elements.filter(isFocusable);
  };
  
  const trapFocus = (container: HTMLElement, event: KeyboardEvent) => {
    if (event.key !== 'Tab') return;
    
    const focusableElements = getFocusableElements(container);
    if (focusableElements.length === 0) return;
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    if (event.shiftKey) {
      if (document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      }
    } else {
      if (document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  };
  
  return {
    isFocusable,
    getFocusableElements,
    trapFocus
  };
};

/**
 * ライブリージョンの管理
 */
export class LiveRegionManager {
  private regions: Map<string, HTMLElement> = new Map();
  
  createRegion(id: string, politeness: 'polite' | 'assertive' = 'polite'): HTMLElement {
    if (this.regions.has(id)) {
      return this.regions.get(id)!;
    }
    
    const region = document.createElement('div');
    region.id = id;
    region.setAttribute('aria-live', politeness);
    region.setAttribute('aria-atomic', 'true');
    region.className = 'sr-only';
    region.style.cssText = `
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    `;
    
    document.body.appendChild(region);
    this.regions.set(id, region);
    
    return region;
  }
  
  announce(message: string, regionId: string = 'default', politeness: 'polite' | 'assertive' = 'polite'): void {
    let region = this.regions.get(regionId);
    if (!region) {
      region = this.createRegion(regionId, politeness);
    }
    
    // 既存のメッセージをクリアしてから新しいメッセージを設定
    region.textContent = '';
    setTimeout(() => {
      region!.textContent = message;
    }, 100);
  }
  
  clear(regionId: string): void {
    const region = this.regions.get(regionId);
    if (region) {
      region.textContent = '';
    }
  }
  
  destroy(regionId: string): void {
    const region = this.regions.get(regionId);
    if (region && document.body.contains(region)) {
      document.body.removeChild(region);
      this.regions.delete(regionId);
    }
  }
  
  destroyAll(): void {
    this.regions.forEach((region, id) => {
      this.destroy(id);
    });
  }
}

// グローバルなライブリージョンマネージャーのインスタンス
export const liveRegionManager = new LiveRegionManager();

/**
 * アクセシビリティテストのヘルパー
 */
export const createAccessibilityTestHelpers = () => {
  const checkAriaLabels = (container: HTMLElement): string[] => {
    const issues: string[] = [];
    const interactiveElements = container.querySelectorAll('button, [role="button"], input, select, textarea, a[href]');
    
    interactiveElements.forEach((element, index) => {
      const hasLabel = element.getAttribute('aria-label') || 
                      element.getAttribute('aria-labelledby') || 
                      (element as HTMLElement).textContent?.trim();
      
      if (!hasLabel) {
        issues.push(`Interactive element at index ${index} lacks accessible label`);
      }
    });
    
    return issues;
  };
  
  const checkColorContrasts = (container: HTMLElement): string[] => {
    const issues: string[] = [];
    // 実装は複雑になるため、基本的なチェックのみ
    const elements = container.querySelectorAll('*');
    
    elements.forEach((element, index) => {
      const style = getComputedStyle(element as HTMLElement);
      const color = style.color;
      const backgroundColor = style.backgroundColor;
      
      if (color && backgroundColor && color !== 'rgba(0, 0, 0, 0)' && backgroundColor !== 'rgba(0, 0, 0, 0)') {
        // 簡易的なコントラストチェック（実際の実装ではより詳細な計算が必要）
        const textContent = (element as HTMLElement).textContent?.trim();
        if (textContent && textContent.length > 0) {
          // ここで実際のコントラスト比計算を行う
          // 現在は警告のみ
          console.log(`Element at index ${index} may have contrast issues`);
        }
      }
    });
    
    return issues;
  };
  
  const checkKeyboardNavigation = (container: HTMLElement): string[] => {
    const issues: string[] = [];
    const focusableElements = container.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    
    focusableElements.forEach((element, index) => {
      const tabIndex = (element as HTMLElement).tabIndex;
      if (tabIndex > 0) {
        issues.push(`Element at index ${index} has positive tabindex (${tabIndex}), which can cause navigation issues`);
      }
    });
    
    return issues;
  };
  
  return {
    checkAriaLabels,
    checkColorContrasts,
    checkKeyboardNavigation
  };
};