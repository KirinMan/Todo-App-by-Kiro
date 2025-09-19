/**
 * Zodバリデーションスキーマ
 * データの入力検証とバリデーション機能
 */

import { z } from 'zod';

// 優先度のバリデーションスキーマ
export const PrioritySchema = z.enum(['high', 'medium', 'low'], {
  message: '優先度は high, medium, low のいずれかを選択してください'
});

// カテゴリのバリデーションスキーマ
export const CategorySchema = z.object({
  id: z.string().min(1, 'カテゴリIDは必須です'),
  name: z.string()
    .min(1, 'カテゴリ名は必須です')
    .max(50, 'カテゴリ名は50文字以内で入力してください'),
  color: z.string()
    .regex(/^#[0-9A-Fa-f]{6}$/, '有効なカラーコード（#RRGGBB）を入力してください')
});

// カテゴリ作成用のバリデーションスキーマ
export const CreateCategorySchema = CategorySchema.omit({ id: true });

// Todoのバリデーションスキーマ
export const TodoSchema = z.object({
  id: z.string().min(1, 'TodoIDは必須です'),
  title: z.string()
    .min(1, 'タイトルは必須です')
    .max(200, 'タイトルは200文字以内で入力してください'),
  description: z.string()
    .max(1000, '説明は1000文字以内で入力してください')
    .optional(),
  completed: z.boolean(),
  priority: PrioritySchema,
  category: CategorySchema,
  dueDate: z.date().optional(),
  createdAt: z.date(),
  updatedAt: z.date()
});

// Todo作成用の入力バリデーションスキーマ
export const CreateTodoInputSchema = z.object({
  title: z.string()
    .min(1, 'タイトルは必須です')
    .max(200, 'タイトルは200文字以内で入力してください'),
  description: z.string()
    .max(1000, '説明は1000文字以内で入力してください')
    .optional(),
  priority: PrioritySchema,
  categoryId: z.string().optional(),
  dueDate: z.date().optional()
});

// Todo更新用のバリデーションスキーマ
export const UpdateTodoSchema = z.object({
  title: z.string()
    .min(1, 'タイトルは必須です')
    .max(200, 'タイトルは200文字以内で入力してください')
    .optional(),
  description: z.string()
    .max(1000, '説明は1000文字以内で入力してください')
    .optional(),
  completed: z.boolean().optional(),
  priority: PrioritySchema.optional(),
  categoryId: z.string().optional(),
  dueDate: z.date().optional()
});

// フィルタリング用のバリデーションスキーマ
export const TodoFiltersSchema = z.object({
  search: z.string().default(''),
  priority: PrioritySchema.optional(),
  categoryId: z.string().optional(),
  completed: z.boolean().optional(),
  dueDateRange: z.object({
    start: z.date().optional(),
    end: z.date().optional()
  }).optional()
});

// 日付範囲のバリデーション（開始日が終了日より前であることを確認）
export const DateRangeSchema = z.object({
  start: z.date().optional(),
  end: z.date().optional()
}).refine((data) => {
  if (data.start && data.end) {
    return data.start <= data.end;
  }
  return true;
}, {
  message: '開始日は終了日より前の日付を選択してください',
  path: ['start']
});

// エラーハンドリング用のスキーマ
export const TodoErrorSchema = z.object({
  message: z.string(),
  code: z.string().optional(),
  field: z.string().optional()
});

// APIレスポンス用のスキーマ
export const ApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    data: dataSchema.optional(),
    error: TodoErrorSchema.optional(),
    success: z.boolean()
  });

// バリデーション結果の型
export type ValidationResult<T> = {
  success: boolean;
  data?: T;
  errors?: string[];
};

// バリデーションヘルパー関数
export const validateData = <T>(
  schema: z.ZodSchema<T>,
  data: unknown
): ValidationResult<T> => {
  try {
    const result = schema.parse(data);
    return {
      success: true,
      data: result
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        errors: error.issues.map((err: any) => err.message)
      };
    }
    return {
      success: false,
      errors: ['予期しないエラーが発生しました']
    };
  }
};

// 安全なパース関数（エラーを投げない）
export const safeParseData = <T>(
  schema: z.ZodSchema<T>,
  data: unknown
) => {
  return schema.safeParse(data);
};