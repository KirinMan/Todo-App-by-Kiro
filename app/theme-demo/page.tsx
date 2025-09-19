/**
 * テーマ切り替え機能のデモページ
 * 要件: 3.3
 */

'use client';

import React from 'react';
import { ThemeToggleButton, ThemeSelector } from '../../components/ui/theme-toggle';
import { useThemeStore } from '../../lib/theme-store';

export default function ThemeDemoPage() {
  const { theme, resolvedTheme } = useThemeStore();

  return (
    <div className="min-h-screen bg-background text-foreground p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* ヘッダー */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">テーマ切り替えデモ</h1>
            <p className="text-muted-foreground mt-2">
              ダークモード/ライトモード/システム設定の切り替え機能をテストできます
            </p>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggleButton />
            <ThemeSelector />
          </div>
        </div>

        {/* 現在のテーマ情報 */}
        <div className="bg-card border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">現在のテーマ情報</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-muted-foreground">設定テーマ:</span>
              <p className="font-medium">{theme}</p>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">実際のテーマ:</span>
              <p className="font-medium">{resolvedTheme}</p>
            </div>
          </div>
        </div>

        {/* カラーパレット */}
        <div className="bg-card border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">カラーパレット</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <div className="h-16 bg-primary rounded border"></div>
              <p className="text-sm">Primary</p>
            </div>
            <div className="space-y-2">
              <div className="h-16 bg-secondary rounded border"></div>
              <p className="text-sm">Secondary</p>
            </div>
            <div className="space-y-2">
              <div className="h-16 bg-accent rounded border"></div>
              <p className="text-sm">Accent</p>
            </div>
            <div className="space-y-2">
              <div className="h-16 bg-muted rounded border"></div>
              <p className="text-sm">Muted</p>
            </div>
          </div>
        </div>

        {/* UIコンポーネントサンプル */}
        <div className="bg-card border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">UIコンポーネント</h2>
          <div className="space-y-4">
            {/* ボタン */}
            <div className="flex flex-wrap gap-2">
              <button className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors">
                Primary Button
              </button>
              <button className="px-4 py-2 bg-secondary text-secondary-foreground rounded hover:bg-secondary/90 transition-colors">
                Secondary Button
              </button>
              <button className="px-4 py-2 bg-destructive text-destructive-foreground rounded hover:bg-destructive/90 transition-colors">
                Destructive Button
              </button>
            </div>

            {/* 入力フィールド */}
            <div className="space-y-2">
              <label className="text-sm font-medium">入力フィールド</label>
              <input
                type="text"
                placeholder="テキストを入力してください"
                className="w-full px-3 py-2 bg-background border border-input rounded focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            {/* カード */}
            <div className="bg-card border rounded-lg p-4">
              <h3 className="font-semibold">カードタイトル</h3>
              <p className="text-muted-foreground mt-2">
                これはカードコンポーネントのサンプルです。テーマに応じて背景色とテキスト色が変更されます。
              </p>
            </div>
          </div>
        </div>

        {/* アニメーション説明 */}
        <div className="bg-card border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">アニメーション機能</h2>
          <p className="text-muted-foreground">
            テーマを切り替える際、背景色とテキスト色が滑らかにアニメーションします。
            上部のテーマ切り替えボタンを使って確認してください。
          </p>
        </div>

        {/* 戻るリンク */}
        <div className="text-center">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-primary hover:underline"
          >
            ← ホームに戻る
          </a>
        </div>
      </div>
    </div>
  );
}