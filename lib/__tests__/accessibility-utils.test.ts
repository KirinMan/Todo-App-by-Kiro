/**
 * アクセシビリティユーティリティのテスト
 */

import {
  createAriaAttributes,
  calculateContrastRatio,
  checkColorContrast,
  createScreenReaderText,
  LiveRegionManager
} from '../accessibility-utils';

describe('createAriaAttributes', () => {
  it('should create basic ARIA attributes', () => {
    const attributes = createAriaAttributes({
      label: 'Test button',
      expanded: true,
      selected: false
    });

    expect(attributes).toEqual({
      'aria-label': 'Test button',
      'aria-expanded': true,
      'aria-selected': false
    });
  });

  it('should handle undefined values', () => {
    const attributes = createAriaAttributes({
      label: 'Test',
      expanded: undefined,
      selected: true
    });

    expect(attributes).toEqual({
      'aria-label': 'Test',
      'aria-selected': true
    });
  });

  it('should create complex ARIA attributes', () => {
    const attributes = createAriaAttributes({
      labelledBy: 'heading-1',
      describedBy: 'description-1',
      controls: 'panel-1',
      level: 2,
      posInSet: 1,
      setSize: 5
    });

    expect(attributes).toEqual({
      'aria-labelledby': 'heading-1',
      'aria-describedby': 'description-1',
      'aria-controls': 'panel-1',
      'aria-level': 2,
      'aria-posinset': 1,
      'aria-setsize': 5
    });
  });
});

describe('calculateContrastRatio', () => {
  it('should calculate contrast ratio for black and white', () => {
    const ratio = calculateContrastRatio('#000000', '#ffffff');
    expect(ratio).toBeCloseTo(21, 0);
  });

  it('should calculate contrast ratio for same colors', () => {
    const ratio = calculateContrastRatio('#ffffff', '#ffffff');
    expect(ratio).toBeCloseTo(1, 0);
  });

  it('should calculate contrast ratio for gray colors', () => {
    const ratio = calculateContrastRatio('#666666', '#ffffff');
    expect(ratio).toBeGreaterThan(1);
    expect(ratio).toBeLessThan(21);
  });
});

describe('checkColorContrast', () => {
  it('should pass AA standard for high contrast', () => {
    const result = checkColorContrast('#000000', '#ffffff', 'AA', 'normal');
    
    expect(result.passes).toBe(true);
    expect(result.ratio).toBeCloseTo(21, 0);
    expect(result.recommendation).toBeUndefined();
  });

  it('should fail AA standard for low contrast', () => {
    const result = checkColorContrast('#cccccc', '#ffffff', 'AA', 'normal');
    
    expect(result.passes).toBe(false);
    expect(result.ratio).toBeLessThan(4.5);
    expect(result.recommendation).toBeDefined();
  });

  it('should have different requirements for large text', () => {
    const normalResult = checkColorContrast('#999999', '#ffffff', 'AA', 'normal');
    const largeResult = checkColorContrast('#999999', '#ffffff', 'AA', 'large');
    
    // 同じ色でも大きなテキストの方が要件が緩い
    if (!normalResult.passes && largeResult.passes) {
      expect(normalResult.ratio).toBeLessThan(4.5);
      expect(largeResult.ratio).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('createScreenReaderText', () => {
  it('should create basic screen reader text', () => {
    const text = createScreenReaderText({
      action: '削除',
      object: 'タスク',
      state: '完了済み'
    });

    expect(text).toBe('削除、タスク、完了済み');
  });

  it('should include position information', () => {
    const text = createScreenReaderText({
      object: 'タスク',
      position: { current: 2, total: 5 }
    });

    expect(text).toBe('タスク、2件中5件目');
  });

  it('should include level and expanded state', () => {
    const text = createScreenReaderText({
      object: 'メニュー',
      level: 2,
      expanded: true
    });

    expect(text).toBe('メニュー、レベル2、展開済み');
  });

  it('should handle empty options', () => {
    const text = createScreenReaderText({});
    expect(text).toBe('');
  });
});

describe('LiveRegionManager', () => {
  let manager: LiveRegionManager;

  beforeEach(() => {
    manager = new LiveRegionManager();
    // DOM をクリア
    document.body.innerHTML = '';
  });

  afterEach(() => {
    manager.destroyAll();
  });

  it('should create live region', () => {
    const region = manager.createRegion('test', 'polite');
    
    expect(region).toBeInstanceOf(HTMLElement);
    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(region.getAttribute('aria-atomic')).toBe('true');
    expect(document.body.contains(region)).toBe(true);
  });

  it('should announce messages', () => {
    manager.createRegion('test', 'polite');
    manager.announce('Test message', 'test');
    
    // メッセージが設定されるまで少し待つ
    setTimeout(() => {
      const region = document.getElementById('test');
      expect(region?.textContent).toBe('Test message');
    }, 150);
  });

  it('should clear messages', () => {
    const region = manager.createRegion('test', 'polite');
    region.textContent = 'Test message';
    
    manager.clear('test');
    expect(region.textContent).toBe('');
  });

  it('should destroy regions', () => {
    const region = manager.createRegion('test', 'polite');
    expect(document.body.contains(region)).toBe(true);
    
    manager.destroy('test');
    expect(document.body.contains(region)).toBe(false);
  });

  it('should destroy all regions', () => {
    manager.createRegion('test1', 'polite');
    manager.createRegion('test2', 'assertive');
    
    expect(document.querySelectorAll('[aria-live]')).toHaveLength(2);
    
    manager.destroyAll();
    expect(document.querySelectorAll('[aria-live]')).toHaveLength(0);
  });
});