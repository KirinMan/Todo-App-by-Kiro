/**
 * 期限管理と通知機能のデモページ
 * 要件: 2.2, 2.5 - 期限管理と通知機能の実装
 */

import { DueDateManagementDemo } from '../../components/todo/DueDateManagementDemo';

export default function DueDateDemoPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <DueDateManagementDemo />
    </div>
  );
}

export const metadata = {
  title: '期限管理デモ - Ultimate Todo App',
  description: '期限管理と通知機能のデモンストレーション',
};