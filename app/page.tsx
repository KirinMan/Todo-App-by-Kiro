import Link from 'next/link'
import { UIDemo } from '../components/ui/demo'
import { TodoItemDemo } from '../components/todo/TodoItemDemo'
import { TodoFormDemo } from '../components/todo/TodoFormDemo'
import { TodoListDemo } from '../components/todo/TodoListDemo'
import { MobileLayout } from '../components/layout/MobileLayout'

export default function Home() {
  return (
    <MobileLayout 
      title="Ultimate Todo App"
      subtitle="Component Demo"
    >
      {/* Navigation Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <Link 
          href="/filter-demo"
          className="block p-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-center font-medium"
        >
          <div className="text-2xl mb-2">🔍</div>
          フィルター機能デモ
        </Link>
        <Link 
          href="/todo-app"
          className="block p-4 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/90 transition-colors text-center font-medium"
        >
          <div className="text-2xl mb-2">✅</div>
          完全版Todoアプリ
        </Link>
        <Link 
          href="/theme-demo"
          className="block p-4 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-colors text-center font-medium"
        >
          <div className="text-2xl mb-2">🎨</div>
          テーマ切り替えデモ
        </Link>
        <Link 
          href="/category-demo"
          className="block p-4 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors text-center font-medium"
        >
          <div className="text-2xl mb-2">📂</div>
          カテゴリデモ
        </Link>
        <Link 
          href="/due-date-demo"
          className="block p-4 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-center font-medium"
        >
          <div className="text-2xl mb-2">📅</div>
          期限管理デモ
        </Link>
      </div>
      
      <div className="space-y-8">
        {/* TodoList Demo */}
        <section>
          <TodoListDemo />
        </section>
        
        {/* TodoForm Demo */}
        <section>
          <TodoFormDemo />
        </section>
        
        {/* TodoItem Demo */}
        <section>
          <TodoItemDemo />
        </section>
        
        {/* UI Components Demo */}
        <section>
          <UIDemo />
        </section>
      </div>
    </MobileLayout>
  )
}