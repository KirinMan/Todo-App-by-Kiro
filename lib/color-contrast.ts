/**
 * カラーコントラスト最適化ユーティリティ
 * 要件: 6.2, 6.3 - カラーコントラストの最適化
 */

import { calculateContrastRatio, checkColorContrast } from './accessibility-utils';

/**
 * テーマカラーの定義
 */
export interface ThemeColors {
  background: string;
  foreground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  muted: string;
  mutedForeground: string;
  border: string;
  input: string;
  ring: string;
}

/**
 * WCAG準拠レベル
 */
export type WCAGLevel = 'AA' | 'AAA';
export type TextSize = 'normal' | 'large';

/**
 * コントラスト要件
 */
export const CONTRAST_REQUIREMENTS = {
  AA: {
    normal: 4.5,
    large: 3.0
  },
  AAA: {
    normal: 7.0,
    large: 4.5
  }
} as const;

/**
 * カラーコントラストチェッカー
 */
export class ColorContrastChecker {
  private level: WCAGLevel;
  
  constructor(level: WCAGLevel = 'AA') {
    this.level = level;
  }

  /**
   * 単一のカラーペアをチェック
   */
  checkPair(
    foreground: string,
    background: string,
    textSize: TextSize = 'normal'
  ) {
    return checkColorContrast(foreground, background, this.level, textSize);
  }

  /**
   * テーマ全体のコントラストをチェック
   */
  checkTheme(colors: ThemeColors): {
    passes: boolean;
    issues: Array<{
      pair: string;
      ratio: number;
      required: number;
      passes: boolean;
    }>;
  } {
    const pairs = [
      { name: 'foreground/background', fg: colors.foreground, bg: colors.background },
      { name: 'primary/primaryForeground', fg: colors.primaryForeground, bg: colors.primary },
      { name: 'secondary/secondaryForeground', fg: colors.secondaryForeground, bg: colors.secondary },
      { name: 'accent/accentForeground', fg: colors.accentForeground, bg: colors.accent },
      { name: 'destructive/destructiveForeground', fg: colors.destructiveForeground, bg: colors.destructive },
      { name: 'muted/mutedForeground', fg: colors.mutedForeground, bg: colors.muted },
    ];

    const issues = pairs.map(pair => {
      const result = this.checkPair(pair.fg, pair.bg);
      return {
        pair: pair.name,
        ratio: result.ratio,
        required: CONTRAST_REQUIREMENTS[this.level].normal,
        passes: result.passes
      };
    });

    return {
      passes: issues.every(issue => issue.passes),
      issues: issues.filter(issue => !issue.passes)
    };
  }

  /**
   * 推奨される修正案を生成
   */
  generateRecommendations(
    foreground: string,
    background: string,
    textSize: TextSize = 'normal'
  ): {
    currentRatio: number;
    requiredRatio: number;
    recommendations: Array<{
      type: 'lighten' | 'darken';
      target: 'foreground' | 'background';
      color: string;
      ratio: number;
    }>;
  } {
    const currentRatio = calculateContrastRatio(foreground, background);
    const requiredRatio = CONTRAST_REQUIREMENTS[this.level][textSize];

    if (currentRatio >= requiredRatio) {
      return {
        currentRatio,
        requiredRatio,
        recommendations: []
      };
    }

    const recommendations = [];

    // 前景色を暗くする案
    const darkerForeground = this.adjustColorBrightness(foreground, -0.2);
    const darkerFgRatio = calculateContrastRatio(darkerForeground, background);
    if (darkerFgRatio >= requiredRatio) {
      recommendations.push({
        type: 'darken' as const,
        target: 'foreground' as const,
        color: darkerForeground,
        ratio: darkerFgRatio
      });
    }

    // 前景色を明るくする案
    const lighterForeground = this.adjustColorBrightness(foreground, 0.2);
    const lighterFgRatio = calculateContrastRatio(lighterForeground, background);
    if (lighterFgRatio >= requiredRatio) {
      recommendations.push({
        type: 'lighten' as const,
        target: 'foreground' as const,
        color: lighterForeground,
        ratio: lighterFgRatio
      });
    }

    // 背景色を暗くする案
    const darkerBackground = this.adjustColorBrightness(background, -0.2);
    const darkerBgRatio = calculateContrastRatio(foreground, darkerBackground);
    if (darkerBgRatio >= requiredRatio) {
      recommendations.push({
        type: 'darken' as const,
        target: 'background' as const,
        color: darkerBackground,
        ratio: darkerBgRatio
      });
    }

    // 背景色を明るくする案
    const lighterBackground = this.adjustColorBrightness(background, 0.2);
    const lighterBgRatio = calculateContrastRatio(foreground, lighterBackground);
    if (lighterBgRatio >= requiredRatio) {
      recommendations.push({
        type: 'lighten' as const,
        target: 'background' as const,
        color: lighterBackground,
        ratio: lighterBgRatio
      });
    }

    return {
      currentRatio,
      requiredRatio,
      recommendations: recommendations.sort((a, b) => b.ratio - a.ratio)
    };
  }

  /**
   * 色の明度を調整
   */
  private adjustColorBrightness(color: string, factor: number): string {
    // HEXカラーをRGBに変換
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);

    // 明度を調整
    const adjust = (value: number) => {
      if (factor > 0) {
        // 明るくする
        return Math.min(255, Math.round(value + (255 - value) * factor));
      } else {
        // 暗くする
        return Math.max(0, Math.round(value * (1 + factor)));
      }
    };

    const newR = adjust(r);
    const newG = adjust(g);
    const newB = adjust(b);

    // HEXに戻す
    return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
  }
}

/**
 * 高コントラストテーマの生成
 */
export const generateHighContrastTheme = (
  baseTheme: ThemeColors,
  level: WCAGLevel = 'AAA'
): ThemeColors => {
  const checker = new ColorContrastChecker(level);
  const optimizedTheme = { ...baseTheme };

  // 各カラーペアを最適化
  const pairs: Array<{
    fgKey: keyof ThemeColors;
    bgKey: keyof ThemeColors;
  }> = [
    { fgKey: 'foreground', bgKey: 'background' },
    { fgKey: 'primaryForeground', bgKey: 'primary' },
    { fgKey: 'secondaryForeground', bgKey: 'secondary' },
    { fgKey: 'accentForeground', bgKey: 'accent' },
    { fgKey: 'destructiveForeground', bgKey: 'destructive' },
    { fgKey: 'mutedForeground', bgKey: 'muted' },
  ];

  pairs.forEach(({ fgKey, bgKey }) => {
    const foreground = baseTheme[fgKey];
    const background = baseTheme[bgKey];
    
    const recommendations = checker.generateRecommendations(foreground, background);
    
    if (recommendations.recommendations.length > 0) {
      const bestRecommendation = recommendations.recommendations[0];
      
      if (bestRecommendation.target === 'foreground') {
        optimizedTheme[fgKey] = bestRecommendation.color;
      } else {
        optimizedTheme[bgKey] = bestRecommendation.color;
      }
    }
  });

  return optimizedTheme;
};

/**
 * カテゴリカラーのコントラスト最適化
 */
export const optimizeCategoryColors = (
  colors: string[],
  backgroundColor: string,
  level: WCAGLevel = 'AA'
): string[] => {
  const checker = new ColorContrastChecker(level);
  
  return colors.map(color => {
    const result = checker.checkPair(color, backgroundColor);
    
    if (result.passes) {
      return color;
    }
    
    const recommendations = checker.generateRecommendations(color, backgroundColor);
    
    if (recommendations.recommendations.length > 0) {
      return recommendations.recommendations[0].color;
    }
    
    return color;
  });
};

/**
 * 動的コントラスト調整
 */
export const createDynamicContrastAdjuster = (level: WCAGLevel = 'AA') => {
  const checker = new ColorContrastChecker(level);
  
  return {
    /**
     * リアルタイムでコントラストを調整
     */
    adjustContrast: (
      foreground: string,
      background: string,
      textSize: TextSize = 'normal'
    ) => {
      const result = checker.checkPair(foreground, background, textSize);
      
      if (result.passes) {
        return { foreground, background, adjusted: false };
      }
      
      const recommendations = checker.generateRecommendations(foreground, background, textSize);
      
      if (recommendations.recommendations.length > 0) {
        const best = recommendations.recommendations[0];
        
        return {
          foreground: best.target === 'foreground' ? best.color : foreground,
          background: best.target === 'background' ? best.color : background,
          adjusted: true
        };
      }
      
      return { foreground, background, adjusted: false };
    },

    /**
     * CSS変数として出力
     */
    toCSSVariables: (colors: ThemeColors, prefix: string = '--'): Record<string, string> => {
      const cssVars: Record<string, string> = {};
      
      Object.entries(colors).forEach(([key, value]) => {
        cssVars[`${prefix}${key}`] = value;
      });
      
      return cssVars;
    }
  };
};

/**
 * コントラストレポートの生成
 */
export const generateContrastReport = (
  colors: ThemeColors,
  level: WCAGLevel = 'AA'
): {
  summary: {
    total: number;
    passed: number;
    failed: number;
    score: number;
  };
  details: Array<{
    pair: string;
    foreground: string;
    background: string;
    ratio: number;
    required: number;
    passes: boolean;
    grade: 'A' | 'B' | 'C' | 'F';
  }>;
} => {
  const checker = new ColorContrastChecker(level);
  const themeResult = checker.checkTheme(colors);
  
  const details = themeResult.issues.map(issue => {
    const grade = issue.ratio >= 7 ? 'A' : 
                  issue.ratio >= 4.5 ? 'B' : 
                  issue.ratio >= 3 ? 'C' : 'F';
    
    const [fg, bg] = issue.pair.split('/');
    
    return {
      pair: issue.pair,
      foreground: colors[fg as keyof ThemeColors] || '',
      background: colors[bg as keyof ThemeColors] || '',
      ratio: issue.ratio,
      required: issue.required,
      passes: issue.passes,
      grade
    };
  });
  
  const total = details.length;
  const passed = details.filter(d => d.passes).length;
  const failed = total - passed;
  const score = total > 0 ? Math.round((passed / total) * 100) : 100;
  
  return {
    summary: {
      total,
      passed,
      failed,
      score
    },
    details
  };
};