/**
 * validations.ts のユニットテスト
 * 要件: 全般的な品質保証 - データバリデーション機能
 */

import {
  PrioritySchema,
  CategorySchema,
  CreateCategorySchema,
  TodoSchema,
  CreateTodoInputSchema,
  UpdateTodoSchema,
  TodoFiltersSchema,
  DateRangeSchema,
  TodoErrorSchema,
  ApiResponseSchema,
  validateData,
  safeParseData,
} from '../validations';
import { z } from 'zod';

describe('PrioritySchema', () => {
  it('有効な優先度を受け入れる', () => {
    expect(() => PrioritySchema.parse('high')).not.toThrow();
    expect(() => PrioritySchema.parse('medium')).not.toThrow();
    expect(() => PrioritySchema.parse('low')).not.toThrow();
  });

  it('無効な優先度を拒否する', () => {
    expect(() => PrioritySchema.parse('urgent')).toThrow();
    expect(() => PrioritySchema.parse('')).toThrow();
    expect(() => PrioritySchema.parse(null)).toThrow();
  });
});

describe('CategorySchema', () => {
  const validCategory = {
    id: 'cat-1',
    name: 'Work',
    color: '#3B82F6',
  };

  it('有効なカテゴリを受け入れる', () => {
    expect(() => CategorySchema.parse(validCategory)).not.toThrow();
  });

  it('IDが空の場合エラーになる', () => {
    const invalidCategory = { ...validCategory, id: '' };
    expect(() => CategorySchema.parse(invalidCategory)).toThrow();
  });

  it('名前が空の場合エラーになる', () => {
    const invalidCategory = { ...validCategory, name: '' };
    expect(() => CategorySchema.parse(invalidCategory)).toThrow();
  });

  it('名前が長すぎる場合エラーになる', () => {
    const invalidCategory = { ...validCategory, name: 'a'.repeat(51) };
    expect(() => CategorySchema.parse(invalidCategory)).toThrow();
  });

  it('無効なカラーコードを拒否する', () => {
    const invalidCategory1 = { ...validCategory, color: 'blue' };
    const invalidCategory2 = { ...validCategory, color: '#GGG' };
    const invalidCategory3 = { ...validCategory, color: '#12345' };
    
    expect(() => CategorySchema.parse(invalidCategory1)).toThrow();
    expect(() => CategorySchema.parse(invalidCategory2)).toThrow();
    expect(() => CategorySchema.parse(invalidCategory3)).toThrow();
  });
});

describe('CreateCategorySchema', () => {
  it('IDなしでカテゴリを作成できる', () => {
    const categoryInput = {
      name: 'Personal',
      color: '#10B981',
    };
    
    expect(() => CreateCategorySchema.parse(categoryInput)).not.toThrow();
  });

  it('IDが含まれていても無視される', () => {
    const categoryInput = {
      id: 'should-be-ignored',
      name: 'Personal',
      color: '#10B981',
    };
    
    const result = CreateCategorySchema.parse(categoryInput);
    expect(result).not.toHaveProperty('id');
  });
});

describe('TodoSchema', () => {
  const validTodo = {
    id: 'todo-1',
    title: 'Test Todo',
    description: 'Test description',
    completed: false,
    priority: 'high' as const,
    category: {
      id: 'cat-1',
      name: 'Work',
      color: '#3B82F6',
    },
    dueDate: new Date('2024-12-31'),
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  it('有効なTodoを受け入れる', () => {
    expect(() => TodoSchema.parse(validTodo)).not.toThrow();
  });

  it('必須フィールドが欠けている場合エラーになる', () => {
    const { title, ...invalidTodo } = validTodo;
    expect(() => TodoSchema.parse(invalidTodo)).toThrow();
  });

  it('オプショナルフィールドがなくても有効', () => {
    const { description, dueDate, ...minimalTodo } = validTodo;
    expect(() => TodoSchema.parse(minimalTodo)).not.toThrow();
  });

  it('タイトルが長すぎる場合エラーになる', () => {
    const invalidTodo = { ...validTodo, title: 'a'.repeat(201) };
    expect(() => TodoSchema.parse(invalidTodo)).toThrow();
  });

  it('説明が長すぎる場合エラーになる', () => {
    const invalidTodo = { ...validTodo, description: 'a'.repeat(1001) };
    expect(() => TodoSchema.parse(invalidTodo)).toThrow();
  });
});

describe('CreateTodoInputSchema', () => {
  const validInput = {
    title: 'New Todo',
    description: 'Description',
    priority: 'medium' as const,
    categoryId: 'cat-1',
    dueDate: new Date('2024-12-31'),
  };

  it('有効な入力を受け入れる', () => {
    expect(() => CreateTodoInputSchema.parse(validInput)).not.toThrow();
  });

  it('最小限の入力で有効', () => {
    const minimalInput = {
      title: 'New Todo',
      priority: 'low' as const,
    };
    expect(() => CreateTodoInputSchema.parse(minimalInput)).not.toThrow();
  });

  it('タイトルが空の場合エラーになる', () => {
    const invalidInput = { ...validInput, title: '' };
    expect(() => CreateTodoInputSchema.parse(invalidInput)).toThrow();
  });
});

describe('UpdateTodoSchema', () => {
  it('部分的な更新を受け入れる', () => {
    const partialUpdate = {
      title: 'Updated Title',
      completed: true,
    };
    expect(() => UpdateTodoSchema.parse(partialUpdate)).not.toThrow();
  });

  it('空のオブジェクトも有効', () => {
    expect(() => UpdateTodoSchema.parse({})).not.toThrow();
  });

  it('無効な値は拒否する', () => {
    const invalidUpdate = {
      title: '', // 空のタイトル
    };
    expect(() => UpdateTodoSchema.parse(invalidUpdate)).toThrow();
  });
});

describe('TodoFiltersSchema', () => {
  it('デフォルト値を設定する', () => {
    const result = TodoFiltersSchema.parse({});
    expect(result.search).toBe('');
  });

  it('有効なフィルターを受け入れる', () => {
    const filters = {
      search: 'test',
      priority: 'high' as const,
      categoryId: 'cat-1',
      completed: true,
      dueDateRange: {
        start: new Date('2024-01-01'),
        end: new Date('2024-12-31'),
      },
    };
    expect(() => TodoFiltersSchema.parse(filters)).not.toThrow();
  });

  it('部分的なフィルターも有効', () => {
    const filters = {
      search: 'test',
      priority: 'medium' as const,
    };
    expect(() => TodoFiltersSchema.parse(filters)).not.toThrow();
  });
});

describe('DateRangeSchema', () => {
  it('有効な日付範囲を受け入れる', () => {
    const validRange = {
      start: new Date('2024-01-01'),
      end: new Date('2024-12-31'),
    };
    expect(() => DateRangeSchema.parse(validRange)).not.toThrow();
  });

  it('開始日のみでも有効', () => {
    const range = {
      start: new Date('2024-01-01'),
    };
    expect(() => DateRangeSchema.parse(range)).not.toThrow();
  });

  it('終了日のみでも有効', () => {
    const range = {
      end: new Date('2024-12-31'),
    };
    expect(() => DateRangeSchema.parse(range)).not.toThrow();
  });

  it('開始日が終了日より後の場合エラーになる', () => {
    const invalidRange = {
      start: new Date('2024-12-31'),
      end: new Date('2024-01-01'),
    };
    expect(() => DateRangeSchema.parse(invalidRange)).toThrow();
  });

  it('同じ日付は有効', () => {
    const sameDate = new Date('2024-06-15');
    const range = {
      start: sameDate,
      end: sameDate,
    };
    expect(() => DateRangeSchema.parse(range)).not.toThrow();
  });
});

describe('TodoErrorSchema', () => {
  it('メッセージのみで有効', () => {
    const error = {
      message: 'エラーが発生しました',
    };
    expect(() => TodoErrorSchema.parse(error)).not.toThrow();
  });

  it('すべてのフィールドを含んで有効', () => {
    const error = {
      message: 'バリデーションエラー',
      code: 'VALIDATION_ERROR',
      field: 'title',
    };
    expect(() => TodoErrorSchema.parse(error)).not.toThrow();
  });

  it('メッセージが空の場合エラーになる', () => {
    const error = {
      message: '',
    };
    expect(() => TodoErrorSchema.parse(error)).toThrow();
  });
});

describe('ApiResponseSchema', () => {
  it('成功レスポンスを受け入れる', () => {
    const schema = ApiResponseSchema(z.string());
    const response = {
      data: 'success data',
      success: true,
    };
    expect(() => schema.parse(response)).not.toThrow();
  });

  it('エラーレスポンスを受け入れる', () => {
    const schema = ApiResponseSchema(z.string());
    const response = {
      error: {
        message: 'エラーが発生しました',
      },
      success: false,
    };
    expect(() => schema.parse(response)).not.toThrow();
  });

  it('データとエラーの両方がなくても有効', () => {
    const schema = ApiResponseSchema(z.string());
    const response = {
      success: false,
    };
    expect(() => schema.parse(response)).not.toThrow();
  });
});

describe('validateData', () => {
  it('有効なデータで成功を返す', () => {
    const result = validateData(z.string(), 'valid string');
    
    expect(result.success).toBe(true);
    expect(result.data).toBe('valid string');
    expect(result.errors).toBeUndefined();
  });

  it('無効なデータでエラーを返す', () => {
    const result = validateData(z.string(), 123);
    
    expect(result.success).toBe(false);
    expect(result.data).toBeUndefined();
    expect(result.errors).toBeDefined();
    expect(result.errors?.length).toBeGreaterThan(0);
  });

  it('複数のエラーを返す', () => {
    const schema = z.object({
      name: z.string().min(1),
      age: z.number().min(0),
    });
    
    const result = validateData(schema, {
      name: '',
      age: -1,
    });
    
    expect(result.success).toBe(false);
    expect(result.errors?.length).toBe(2);
  });

  it('予期しないエラーをハンドリングする', () => {
    const schema = {
      parse: () => {
        throw new Error('Unexpected error');
      },
    } as any;
    
    const result = validateData(schema, {});
    
    expect(result.success).toBe(false);
    expect(result.errors).toEqual(['予期しないエラーが発生しました']);
  });
});

describe('safeParseData', () => {
  it('有効なデータで成功結果を返す', () => {
    const result = safeParseData(z.string(), 'valid string');
    
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe('valid string');
    }
  });

  it('無効なデータで失敗結果を返す', () => {
    const result = safeParseData(z.string(), 123);
    
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toBeDefined();
    }
  });

  it('エラーを投げない', () => {
    expect(() => {
      safeParseData(z.string(), 123);
    }).not.toThrow();
  });
});