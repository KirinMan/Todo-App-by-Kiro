# 究極の ToDo アプリケーション

TypeScript + Next.js で構築された、モダンで美しく、高機能なタスク管理アプリケーションです。

## 🌟 特徴

### 📝 基本的なタスク管理

- **タスクの作成・編集・削除**: 直感的なインターフェースでタスクを管理
- **完了状態の切り替え**: ワンクリックでタスクの完了/未完了を切り替え
- **リアルタイム保存**: 変更は自動的にローカルストレージに保存

### 🎯 高度なタスク機能

- **優先度設定**: 高・中・低の 3 段階で優先度を設定
- **期限管理**: 日付ピッカーで期限を設定、期限切れの視覚的警告
- **カテゴリ分類**: カスタムカテゴリでタスクを整理
- **リッチテキスト説明**: 詳細な説明をリッチテキストで記述

### 🎨 美しい UI/UX

- **モダンデザイン**: 洗練されたインターフェース
- **スムーズアニメーション**: Framer Motion による滑らかなトランジション
- **ダークモード対応**: ライト/ダークテーマの切り替え
- **レスポンシブデザイン**: モバイルファーストの設計
- **ドラッグ&ドロップ**: 直感的なタスクの並び替え

### 🔍 検索・フィルタリング

- **リアルタイム検索**: タスクタイトルと説明の全文検索
- **多重フィルタ**: 優先度、カテゴリ、完了状態、期限での絞り込み
- **期間フィルタ**: 今日、今週、今月などの期間指定

### 💾 データ管理

- **ローカルストレージ**: ブラウザにデータを安全に保存
- **データエクスポート/インポート**: JSON 形式でのバックアップ機能
- **エラーハンドリング**: データ破損時の自動復旧機能

### ♿ アクセシビリティ

- **キーボードナビゲーション**: 完全なキーボード操作対応
- **スクリーンリーダー対応**: ARIA 属性とセマンティック HTML
- **高コントラスト**: WCAG 準拠のカラーコントラスト
- **フォーカス管理**: 適切なフォーカス順序とインジケーター

### ⚡ パフォーマンス

- **仮想化**: 大量のタスクでも高速表示
- **コード分割**: Next.js による自動最適化
- **メモ化**: React.memo、useMemo、useCallback による最適化
- **Core Web Vitals**: 優秀なパフォーマンス指標

## 🛠️ 技術スタック

### フロントエンド

- **Next.js 14** - React フレームワーク (App Router)
- **TypeScript** - 型安全な開発
- **React 18** - ユーザーインターフェース
- **Tailwind CSS** - ユーティリティファースト CSS
- **Framer Motion** - アニメーションライブラリ
- **Radix UI** - アクセシブルなコンポーネント

### 状態管理・フォーム

- **Zustand** - 軽量な状態管理
- **React Hook Form** - 高性能なフォーム管理
- **Zod** - スキーマバリデーション

### データ永続化

- **LocalStorage** - クライアントサイドストレージ
- **IndexedDB** - 大量データ用ストレージ

### 開発・テスト

- **Jest** - ユニットテスト
- **React Testing Library** - コンポーネントテスト
- **Playwright** - E2E テスト
- **ESLint + Prettier** - コード品質管理

## 🚀 セットアップ

### 必要な環境

- Node.js 18.18.0 以上
- npm または yarn

### インストール

```bash
# リポジトリをクローン
git clone <repository-url>
cd todo-app

# 依存関係をインストール
npm install

# 開発サーバーを起動
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いてアプリケーションを確認してください。

## 📜 利用可能なスクリプト

### 開発

```bash
npm run dev          # 開発サーバーを起動
npm run build        # 本番用ビルド
npm run start        # 本番サーバーを起動
npm run lint         # ESLintでコードチェック
```

### テスト

```bash
npm run test                # ユニットテスト実行
npm run test:watch          # ユニットテストをウォッチモードで実行
npm run test:coverage       # カバレッジ付きでテスト実行
npm run test:integration    # 統合テスト実行
npm run test:e2e           # E2Eテスト実行
npm run test:e2e:ui        # E2EテストをUIモードで実行
npm run test:accessibility # アクセシビリティテスト実行
npm run test:performance   # パフォーマンステスト実行
npm run test:all           # すべてのテストを実行
```

### パフォーマンス分析

```bash
npm run perf:lighthouse    # Lighthouseレポート生成
npm run perf:bundle       # バンドルサイズ分析
npm run build:analyze     # バンドル分析付きビルド
```

## 🏗️ プロジェクト構造

```
├── app/                    # Next.js App Router
│   ├── globals.css        # グローバルスタイル
│   ├── layout.tsx         # ルートレイアウト
│   └── page.tsx           # ホームページ
├── components/            # Reactコンポーネント
│   ├── ui/               # 再利用可能なUIコンポーネント
│   ├── todo/             # Todo関連コンポーネント
│   ├── layout/           # レイアウトコンポーネント
│   ├── providers/        # コンテキストプロバイダー
│   └── performance/      # パフォーマンス最適化コンポーネント
├── hooks/                # カスタムReactフック
├── lib/                  # ユーティリティとヘルパー
│   ├── types.ts          # 型定義
│   ├── utils.ts          # ユーティリティ関数
│   ├── validations.ts    # バリデーションスキーマ
│   ├── storage.ts        # ストレージ管理
│   └── store.ts          # Zustand状態管理
├── tests/                # テストファイル
│   ├── e2e/             # E2Eテスト
│   ├── integration/     # 統合テスト
│   └── utils/           # テストユーティリティ
└── scripts/              # ビルド・テストスクリプト
```

## 🎯 主要機能の使い方

### タスクの作成

1. 「新しいタスク」ボタンをクリック
2. タスクタイトルを入力
3. 必要に応じて優先度、カテゴリ、期限、説明を設定
4. 「保存」をクリック

### フィルタリング・検索

- **検索**: 上部の検索バーにキーワードを入力
- **フィルタ**: サイドバーから優先度、カテゴリ、完了状態を選択
- **期間フィルタ**: 「今日」「今週」「今月」ボタンで期限による絞り込み

### キーボードショートカット

- `Ctrl/Cmd + N`: 新しいタスクを作成
- `Ctrl/Cmd + F`: 検索バーにフォーカス
- `Ctrl/Cmd + D`: ダークモード切り替え
- `Escape`: モーダルを閉じる
- `Tab/Shift+Tab`: フォーカス移動

## 🧪 テスト

このプロジェクトは包括的なテストスイートを含んでいます：

- **ユニットテスト**: コンポーネントとユーティリティ関数
- **統合テスト**: コンポーネント間の相互作用
- **E2E テスト**: 主要なユーザーフロー
- **アクセシビリティテスト**: WCAG 準拠の確認
- **パフォーマンステスト**: Core Web Vitals の測定

## 📊 パフォーマンス

- **Lighthouse Score**: 95+
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1
- **First Input Delay**: < 100ms

## 🔧 カスタマイズ

### テーマのカスタマイズ

`tailwind.config.ts`でカラーパレットやスペーシングをカスタマイズできます。

### 新しいカテゴリの追加

アプリ内でカテゴリ管理機能を使用して、新しいカテゴリを動的に追加できます。

### ストレージの変更

`lib/storage.ts`を編集して、異なるストレージソリューション（例：IndexedDB、外部 API）に変更できます。

## 🤝 コントリビューション

1. このリポジトリをフォーク
2. 機能ブランチを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'Add some amazing feature'`)
4. ブランチにプッシュ (`git push origin feature/amazing-feature`)
5. プルリクエストを作成

## 📝 ライセンス

このプロジェクトは MIT ライセンスの下で公開されています。詳細は[LICENSE](LICENSE)ファイルを参照してください。

## 🙏 謝辞

- [Next.js](https://nextjs.org/) - 素晴らしい React フレームワーク
- [Tailwind CSS](https://tailwindcss.com/) - ユーティリティファースト CSS
- [Framer Motion](https://www.framer.com/motion/) - 美しいアニメーション
- [Radix UI](https://www.radix-ui.com/) - アクセシブルなコンポーネント
- [Zustand](https://github.com/pmndrs/zustand) - シンプルな状態管理

---

**究極の ToDo アプリケーション** - 生産性を向上させる美しいタスク管理体験を提供します。
