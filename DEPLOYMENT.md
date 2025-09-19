# デプロイメントガイド

## 概要

Ultimate Todo App のデプロイメント手順とオプションについて説明します。

## デプロイメントオプション

### 1. Vercel（推奨）

最も簡単で高性能なデプロイメント方法です。

#### 自動デプロイ

```bash
# GitHubリポジトリをVercelに接続するだけで自動デプロイ
# main ブランチへのプッシュで自動的にデプロイされます
```

#### 手動デプロイ

```bash
# Vercel CLIをインストール
npm i -g vercel

# プロジェクトをデプロイ
vercel

# 本番環境にデプロイ
vercel --prod
```

#### 環境変数設定

Vercel ダッシュボードで以下の環境変数を設定：

- `NODE_ENV=production`
- `NEXT_PUBLIC_APP_NAME=Ultimate Todo App`
- `NEXT_PUBLIC_APP_VERSION=1.0.0`
- `NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app`

### 2. GitHub Pages

静的サイトとして GitHub Pages にデプロイできます。

```bash
# 静的サイトをビルド
npm run build:static

# GitHub Pagesにデプロイ（GitHub Actionsで自動実行）
# または手動でoutフォルダの内容をgh-pagesブランチにプッシュ
```

### 3. Docker

コンテナ化してデプロイする場合：

```bash
# Dockerイメージをビルド
docker build -t todo-app .

# コンテナを実行
docker run -p 3000:3000 todo-app

# Docker Composeを使用
docker-compose up -d
```

### 4. 静的ホスティング（Netlify, AWS S3 など）

```bash
# 静的サイトをビルド
npm run build:static

# outフォルダの内容を任意の静的ホスティングサービスにアップロード
```

## デプロイ前チェックリスト

### 必須項目

- [ ] すべてのテストが通過している
- [ ] TypeScript 型チェックが通過している
- [ ] Lint エラーがない
- [ ] 本番環境用の環境変数が設定されている
- [ ] セキュリティヘッダーが適切に設定されている

### 推奨項目

- [ ] パフォーマンステストが通過している
- [ ] アクセシビリティテストが通過している
- [ ] バンドルサイズが適切な範囲内
- [ ] Lighthouse スコアが良好

## デプロイメントテスト

デプロイ前に包括的なテストを実行：

```bash
# 全てのデプロイメントテストを実行
npm run test:deployment
```

## CI/CD パイプライン

### GitHub Actions

`.github/workflows/deploy.yml`で以下のワークフローが自動実行されます：

1. **テストステージ**

   - 型チェック
   - Lint
   - ユニットテスト
   - 統合テスト
   - E2E テスト

2. **ビルドステージ**

   - 静的サイトビルド
   - スタンドアロンビルド

3. **デプロイステージ**
   - ステージング環境デプロイ（main ブランチ）
   - 本番環境デプロイ（タグプッシュ時）

### 手動デプロイ

GitHub Actions から手動でデプロイを実行できます：

1. GitHub リポジトリの「Actions」タブに移動
2. 「デプロイメント」ワークフローを選択
3. 「Run workflow」をクリック
4. デプロイ環境（staging/production）を選択

## 環境別設定

### 開発環境

```bash
cp .env.local.example .env.local
# .env.localを編集して開発環境用の設定を行う
```

### ステージング環境

```bash
# .env.stagingファイルを作成（必要に応じて）
NODE_ENV=production
NEXT_PUBLIC_APP_NAME=Ultimate Todo App (Staging)
NEXT_PUBLIC_APP_URL=https://staging.your-domain.com
```

### 本番環境

```bash
# .env.productionファイルを使用
NODE_ENV=production
NEXT_PUBLIC_APP_NAME=Ultimate Todo App
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

## パフォーマンス最適化

### ビルド最適化

- 自動的なコード分割
- Tree shaking
- 画像最適化
- バンドル分析

### ランタイム最適化

- React.memo、useMemo、useCallback の活用
- 仮想化による大量データの効率的表示
- 遅延読み込み

## セキュリティ

### セキュリティヘッダー

- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Referrer-Policy: origin-when-cross-origin
- Permissions-Policy: 適切な権限制限

### 依存関係セキュリティ

```bash
# セキュリティ監査
npm audit

# 脆弱性の自動修正
npm audit fix
```

## モニタリング

### ヘルスチェック

```bash
# デプロイ後のヘルスチェック
npm run health-check https://your-domain.com
```

### パフォーマンス監視

- Core Web Vitals
- Lighthouse CI
- バンドルサイズ監視

## トラブルシューティング

### よくある問題

#### ビルドエラー

```bash
# 依存関係を再インストール
rm -rf node_modules package-lock.json
npm install

# キャッシュをクリア
npm run build -- --no-cache
```

#### 静的エクスポートエラー

- 動的ルーティングを使用していないか確認
- サーバーサイド機能を使用していないか確認
- 画像最適化が無効になっているか確認

#### パフォーマンス問題

```bash
# バンドル分析
npm run build:analyze

# パフォーマンステスト
npm run test:performance
```

## ロールバック手順

### Vercel

1. Vercel ダッシュボードで「Deployments」タブに移動
2. 前のデプロイメントを選択
3. 「Promote to Production」をクリック

### GitHub Pages

1. 前のコミットに戻す
2. GitHub Actions が自動的に再デプロイ

### Docker

```bash
# 前のイメージタグに戻す
docker run -p 3000:3000 todo-app:previous-tag
```

## サポート

デプロイメントに関する問題や質問がある場合は、以下を確認してください：

1. このドキュメント
2. GitHub Issues
3. 各プラットフォームのドキュメント
   - [Vercel Documentation](https://vercel.com/docs)
   - [GitHub Pages Documentation](https://docs.github.com/en/pages)
   - [Docker Documentation](https://docs.docker.com/)
