# TodoForm コンポーネント

## 概要

TodoForm は、タスクの作成と編集を行うためのフォームコンポーネントです。React Hook Form を使用したフォーム管理とリアルタイムバリデーション機能を提供します。

## 機能

### 実装済み機能

- ✅ **タスク作成・編集フォーム**: 新規作成と既存タスクの編集に対応
- ✅ **React Hook Form による管理**: 効率的なフォーム状態管理
- ✅ **リアルタイムバリデーション**: 入力中にリアルタイムでバリデーション実行
- ✅ **優先度選択**: 高・中・低の優先度選択機能
- ✅ **カテゴリ選択**: 既存カテゴリからの選択機能
- ✅ **期限設定**: 日付ピッカーによる期限設定
- ✅ **リッチテキストエディタ風説明欄**: 複数行テキスト入力対応
- ✅ **アクセシビリティ対応**: ARIA 属性、キーボードナビゲーション対応
- ✅ **ローディング状態**: 送信中の状態表示とフォーム無効化
- ✅ **エラーハンドリング**: バリデーションエラーの適切な表示

### 対応要件

- **要件 1.1**: タスク作成機能
- **要件 1.2**: タスク編集機能
- **要件 2.1**: 優先度設定機能
- **要件 2.2**: 期限設定機能
- **要件 2.3**: カテゴリ選択機能
- **要件 2.4**: 説明入力機能

## 使用方法

### 基本的な使用例

```tsx
import { TodoForm } from './components/todo/TodoForm'
import { CreateTodoInput } from './lib/types'

// 新規作成
const handleCreate = (data: CreateTodoInput) => {
  console.log('新しいタスク:', data)
}

// 編集
const handleEdit = (data: CreateTodoInput) => {
  console.log('更新されたタスク:', data)
}

// 新規作成フォーム
<TodoForm
  onSubmit={handleCreate}
  onCancel={() => setIsOpen(false)}
/>

// 編集フォーム
<TodoForm
  todo={existingTodo}
  onSubmit={handleEdit}
  onCancel={() => setIsOpen(false)}
  isLoading={isSubmitting}
/>
```

### モーダルでの使用例

```tsx
import { Modal } from "./components/ui/Modal";
import { TodoForm } from "./components/todo/TodoForm";

<Modal
  isOpen={isModalOpen}
  onClose={() => setIsModalOpen(false)}
  title="新しいタスクを作成"
  size="lg"
>
  <TodoForm
    onSubmit={handleSubmit}
    onCancel={() => setIsModalOpen(false)}
    isLoading={isLoading}
  />
</Modal>;
```

## Props

### TodoFormProps

| プロパティ  | 型                                | 必須 | デフォルト  | 説明                                       |
| ----------- | --------------------------------- | ---- | ----------- | ------------------------------------------ |
| `todo`      | `Todo`                            | ❌   | `undefined` | 編集対象の Todo オブジェクト（編集時のみ） |
| `onSubmit`  | `(data: CreateTodoInput) => void` | ✅   | -           | フォーム送信時のコールバック               |
| `onCancel`  | `() => void`                      | ✅   | -           | キャンセル時のコールバック                 |
| `isLoading` | `boolean`                         | ❌   | `false`     | ローディング状態                           |

### CreateTodoInput 型

```typescript
interface CreateTodoInput {
  title: string; // タイトル（必須、1-200文字）
  description?: string; // 説明（任意、最大1000文字）
  priority: Priority; // 優先度（'high' | 'medium' | 'low'）
  categoryId?: string; // カテゴリID（任意）
  dueDate?: Date; // 期限（任意）
}
```

## バリデーション

### 入力検証ルール

- **タイトル**: 必須、1-200 文字
- **説明**: 任意、最大 1000 文字
- **優先度**: 必須、'high' | 'medium' | 'low'
- **カテゴリ**: 任意、既存カテゴリ ID から選択
- **期限**: 任意、今日以降の日付

### エラーメッセージ

- タイトルが空: "タイトルは必須です"
- タイトルが長すぎる: "タイトルは 200 文字以内で入力してください"
- 説明が長すぎる: "説明は 1000 文字以内で入力してください"
- 優先度未選択: "優先度は high, medium, low のいずれかを選択してください"

## アクセシビリティ

### 対応機能

- **セマンティック HTML**: 適切なフォーム要素の使用
- **ラベル関連付け**: すべての入力要素に適切なラベル
- **ARIA 属性**: `aria-invalid`, `aria-describedby` の適切な設定
- **キーボードナビゲーション**: Tab 順序の適切な管理
- **エラー通知**: `role="alert"` によるエラーメッセージの通知
- **フォーカス管理**: 初期フォーカスの適切な設定

### スクリーンリーダー対応

- フォーム要素の適切な読み上げ
- エラーメッセージの自動読み上げ
- 必須フィールドの明確な表示

## テスト

### テストファイル

- `TodoForm.test.tsx`: 単体テスト
- `TodoForm.integration.test.tsx`: 統合テスト

### テストカバレッジ

- ✅ フォームレンダリング
- ✅ 入力値の検証
- ✅ バリデーションエラー表示
- ✅ フォーム送信処理
- ✅ キャンセル処理
- ✅ ローディング状態
- ✅ アクセシビリティ属性
- ✅ 編集モード

### テスト実行

```bash
# 単体テスト実行
npm test -- --testPathPatterns=TodoForm.test.tsx

# 統合テスト実行
npm test -- --testPathPatterns=TodoForm.integration.test.tsx

# すべてのTodoFormテスト実行
npm test -- --testPathPatterns=TodoForm
```

## 技術仕様

### 依存関係

- `react-hook-form`: フォーム管理
- `@hookform/resolvers/zod`: Zod バリデーション統合
- `zod`: スキーマバリデーション
- `zustand`: 状態管理（カテゴリ取得）

### パフォーマンス最適化

- **React.memo**: 不要な再レンダリング防止
- **useCallback**: コールバック関数のメモ化
- **Controller**: 制御されたコンポーネントの効率的な管理
- **リアルタイムバリデーション**: `mode: 'onChange'` による即座のフィードバック

## カスタマイズ

### スタイリング

Tailwind CSS クラスを使用してスタイリングされています。カスタマイズする場合は、各 UI コンポーネントの `className` プロパティを使用してください。

### バリデーションルールの変更

`lib/validations.ts` の `CreateTodoInputSchema` を変更することで、バリデーションルールをカスタマイズできます。

### 新しいフィールドの追加

1. `lib/types.ts` の `CreateTodoInput` インターフェースを更新
2. `lib/validations.ts` のスキーマを更新
3. `TodoForm.tsx` にフィールドを追加
4. テストを更新

## トラブルシューティング

### よくある問題

1. **カテゴリが表示されない**

   - Zustand ストアにカテゴリが正しく設定されているか確認
   - `useTodoStore` が正しくインポートされているか確認

2. **バリデーションが動作しない**

   - `zodResolver` が正しく設定されているか確認
   - スキーマ定義が正しいか確認

3. **フォーム送信が動作しない**
   - `onSubmit` プロパティが正しく渡されているか確認
   - バリデーションエラーがないか確認

### デバッグ

開発環境では、フォームの下部にデバッグ情報が表示されます。これを使用してフォームの状態を確認できます。

```tsx
// デバッグ情報の表示/非表示
{
  process.env.NODE_ENV === "development" && (
    <div className="debug-info">{/* デバッグ情報 */}</div>
  );
}
```

## 今後の改善予定

- [ ] リッチテキストエディタの本格実装
- [ ] ファイル添付機能
- [ ] タグ機能
- [ ] テンプレート機能
- [ ] 自動保存機能
- [ ] オフライン対応
