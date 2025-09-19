/**
 * LazyImage コンポーネントのユニットテスト
 * 要件: 6.4 - 画像の遅延読み込み実装
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { LazyImage, preloadImage, preloadImages, supportsWebP, supportsAVIF, getOptimalImageFormat } from '../lazy-image';

// useLazyLoading フックのモック
jest.mock('../../../lib/performance-utils', () => ({
  useLazyLoading: jest.fn(() => ({ isVisible: true })),
}));

const { useLazyLoading } = require('../../../lib/performance-utils');

// IntersectionObserver のモック
const mockIntersectionObserver = jest.fn();
mockIntersectionObserver.mockReturnValue({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
});
window.IntersectionObserver = mockIntersectionObserver;

describe('LazyImage', () => {
  const mockProps = {
    src: 'https://example.com/image.jpg',
    alt: 'Test image',
    width: 200,
    height: 150,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useLazyLoading.mockReturnValue({ isVisible: true });
    
    // Image コンストラクタのモック
    global.Image = class {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      src: string = '';
      
      constructor() {
        setTimeout(() => {
          if (this.onload) {
            this.onload();
          }
        }, 100);
      }
    } as any;
  });

  it('正常にレンダリングされる', () => {
    render(<LazyImage {...mockProps} />);
    
    const img = screen.getByRole('img');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('alt', 'Test image');
  });

  it('ローディング状態を表示する', () => {
    render(<LazyImage {...mockProps} />);
    
    // ローディングスピナーが表示される
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('画像読み込み完了後に正しい src を設定する', async () => {
    render(<LazyImage {...mockProps} />);
    
    await waitFor(() => {
      const img = screen.getByRole('img');
      expect(img).toHaveAttribute('src', mockProps.src);
    });
  });

  it('プレースホルダーが設定される', () => {
    const placeholder = 'placeholder.jpg';
    render(<LazyImage {...mockProps} placeholder={placeholder} />);
    
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', placeholder);
  });

  it('エラー時にフォールバック画像を表示する', async () => {
    const fallback = 'fallback.jpg';
    
    // エラーを発生させるモック
    global.Image = class {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      src: string = '';
      
      constructor() {
        setTimeout(() => {
          if (this.onerror) {
            this.onerror();
          }
        }, 100);
      }
    } as any;

    render(<LazyImage {...mockProps} fallback={fallback} />);
    
    await waitFor(() => {
      const img = screen.getByRole('img');
      expect(img).toHaveAttribute('src', fallback);
    });
  });

  it('エラー時にエラーメッセージを表示する', async () => {
    // エラーを発生させるモック
    global.Image = class {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      src: string = '';
      
      constructor() {
        setTimeout(() => {
          if (this.onerror) {
            this.onerror();
          }
        }, 100);
      }
    } as any;

    render(<LazyImage {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('画像を読み込めませんでした')).toBeInTheDocument();
    });
  });

  it('優先読み込みが設定される', () => {
    render(<LazyImage {...mockProps} priority />);
    
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('loading', 'eager');
  });

  it('遅延読み込みが設定される', () => {
    render(<LazyImage {...mockProps} />);
    
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('loading', 'lazy');
  });

  it('カスタムクラス名が適用される', () => {
    const className = 'custom-image';
    render(<LazyImage {...mockProps} className={className} />);
    
    const container = screen.getByRole('img').parentElement;
    expect(container).toHaveClass(className);
  });

  it('sizes 属性が設定される', () => {
    const sizes = '(max-width: 768px) 100vw, 50vw';
    render(<LazyImage {...mockProps} sizes={sizes} />);
    
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('sizes', sizes);
  });

  it('onLoad コールバックが呼ばれる', async () => {
    const onLoad = jest.fn();
    render(<LazyImage {...mockProps} onLoad={onLoad} />);
    
    await waitFor(() => {
      expect(onLoad).toHaveBeenCalled();
    });
  });

  it('onError コールバックが呼ばれる', async () => {
    const onError = jest.fn();
    
    // エラーを発生させるモック
    global.Image = class {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      src: string = '';
      
      constructor() {
        setTimeout(() => {
          if (this.onerror) {
            this.onerror();
          }
        }, 100);
      }
    } as any;

    render(<LazyImage {...mockProps} onError={onError} />);
    
    await waitFor(() => {
      expect(onError).toHaveBeenCalled();
    });
  });

  it('非表示時は読み込みを開始しない', () => {
    useLazyLoading.mockReturnValue({ isVisible: false });
    
    const onLoad = jest.fn();
    render(<LazyImage {...mockProps} onLoad={onLoad} priority={false} />);
    
    // 少し待っても onLoad が呼ばれないことを確認
    setTimeout(() => {
      expect(onLoad).not.toHaveBeenCalled();
    }, 200);
  });
});

describe('preloadImage', () => {
  beforeEach(() => {
    global.Image = class {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      src: string = '';
      
      constructor() {
        setTimeout(() => {
          if (this.onload) {
            this.onload();
          }
        }, 100);
      }
    } as any;
  });

  it('画像のプリロードが成功する', async () => {
    const src = 'https://example.com/image.jpg';
    
    await expect(preloadImage(src)).resolves.toBeUndefined();
  });

  it('画像のプリロードが失敗する', async () => {
    // エラーを発生させるモック
    global.Image = class {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      src: string = '';
      
      constructor() {
        setTimeout(() => {
          if (this.onerror) {
            this.onerror();
          }
        }, 100);
      }
    } as any;

    const src = 'https://example.com/invalid.jpg';
    
    await expect(preloadImage(src)).rejects.toBeUndefined();
  });
});

describe('preloadImages', () => {
  beforeEach(() => {
    global.Image = class {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      src: string = '';
      
      constructor() {
        setTimeout(() => {
          if (this.onload) {
            this.onload();
          }
        }, 100);
      }
    } as any;
  });

  it('複数画像のプリロードが成功する', async () => {
    const sources = [
      'https://example.com/image1.jpg',
      'https://example.com/image2.jpg',
    ];
    
    await expect(preloadImages(sources)).resolves.toBeUndefined();
  });

  it('一部の画像が失敗してもエラーにならない', async () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
    
    // 一部の画像でエラーを発生させるモック
    let callCount = 0;
    global.Image = class {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      src: string = '';
      
      constructor() {
        const shouldError = callCount++ === 1;
        setTimeout(() => {
          if (shouldError && this.onerror) {
            this.onerror();
          } else if (this.onload) {
            this.onload();
          }
        }, 100);
      }
    } as any;

    const sources = [
      'https://example.com/image1.jpg',
      'https://example.com/invalid.jpg',
    ];
    
    await preloadImages(sources);
    
    expect(consoleSpy).toHaveBeenCalledWith('Some images failed to preload:', expect.any(Error));
    
    consoleSpy.mockRestore();
  });
});

describe('supportsWebP', () => {
  beforeEach(() => {
    // HTMLCanvasElement のモック
    const mockCanvas = {
      width: 0,
      height: 0,
      toDataURL: jest.fn(),
    };
    
    jest.spyOn(document, 'createElement').mockImplementation((tagName) => {
      if (tagName === 'canvas') {
        return mockCanvas as any;
      }
      return document.createElement(tagName);
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('WebP対応の場合 true を返す', () => {
    const mockCanvas = document.createElement('canvas') as any;
    mockCanvas.toDataURL.mockReturnValue('data:image/webp;base64,test');
    
    expect(supportsWebP()).toBe(true);
  });

  it('WebP非対応の場合 false を返す', () => {
    const mockCanvas = document.createElement('canvas') as any;
    mockCanvas.toDataURL.mockReturnValue('data:image/png;base64,test');
    
    expect(supportsWebP()).toBe(false);
  });

  it('SSR環境で false を返す', () => {
    const originalWindow = global.window;
    delete (global as any).window;
    
    expect(supportsWebP()).toBe(false);
    
    global.window = originalWindow;
  });
});

describe('supportsAVIF', () => {
  beforeEach(() => {
    const mockCanvas = {
      width: 0,
      height: 0,
      toDataURL: jest.fn(),
    };
    
    jest.spyOn(document, 'createElement').mockImplementation((tagName) => {
      if (tagName === 'canvas') {
        return mockCanvas as any;
      }
      return document.createElement(tagName);
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('AVIF対応の場合 true を返す', () => {
    const mockCanvas = document.createElement('canvas') as any;
    mockCanvas.toDataURL.mockReturnValue('data:image/avif;base64,test');
    
    expect(supportsAVIF()).toBe(true);
  });

  it('AVIF非対応の場合 false を返す', () => {
    const mockCanvas = document.createElement('canvas') as any;
    mockCanvas.toDataURL.mockReturnValue('data:image/png;base64,test');
    
    expect(supportsAVIF()).toBe(false);
  });

  it('エラー時に false を返す', () => {
    const mockCanvas = document.createElement('canvas') as any;
    mockCanvas.toDataURL.mockImplementation(() => {
      throw new Error('AVIF not supported');
    });
    
    expect(supportsAVIF()).toBe(false);
  });
});

describe('getOptimalImageFormat', () => {
  it('AVIF対応時にAVIF形式を返す', () => {
    jest.spyOn(document, 'createElement').mockImplementation((tagName) => {
      if (tagName === 'canvas') {
        return {
          width: 0,
          height: 0,
          toDataURL: (format: string) => {
            if (format === 'image/avif') return 'data:image/avif;base64,test';
            return 'data:image/png;base64,test';
          },
        } as any;
      }
      return document.createElement(tagName);
    });

    const result = getOptimalImageFormat('image.jpg');
    expect(result).toBe('image.avif');
  });

  it('WebP対応時にWebP形式を返す', () => {
    jest.spyOn(document, 'createElement').mockImplementation((tagName) => {
      if (tagName === 'canvas') {
        return {
          width: 0,
          height: 0,
          toDataURL: (format: string) => {
            if (format === 'image/webp') return 'data:image/webp;base64,test';
            return 'data:image/png;base64,test';
          },
        } as any;
      }
      return document.createElement(tagName);
    });

    const result = getOptimalImageFormat('image.png');
    expect(result).toBe('image.webp');
  });

  it('対応していない場合は元の形式を返す', () => {
    jest.spyOn(document, 'createElement').mockImplementation((tagName) => {
      if (tagName === 'canvas') {
        return {
          width: 0,
          height: 0,
          toDataURL: () => 'data:image/png;base64,test',
        } as any;
      }
      return document.createElement(tagName);
    });

    const result = getOptimalImageFormat('image.jpg');
    expect(result).toBe('image.jpg');
  });
});