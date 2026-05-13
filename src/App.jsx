import { useState, useEffect, useRef } from 'react'

const FILTERS = [
  { key: 'all', label: '전체' },
  { key: 'active', label: '진행 중' },
  { key: 'completed', label: '완료' },
]

function CheckIcon() {
  return (
    <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  )
}

function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(todo.text)
  const editRef = useRef(null)

  useEffect(() => {
    if (editing) editRef.current?.focus()
  }, [editing])

  const commit = () => {
    const trimmed = text.trim()
    if (trimmed && trimmed !== todo.text) onEdit(todo.id, trimmed)
    else setText(todo.text)
    setEditing(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') commit()
    if (e.key === 'Escape') { setText(todo.text); setEditing(false) }
  }

  return (
    <li className="flex items-center gap-3 px-4 py-3.5 group hover:bg-slate-50 transition-colors">
      <button
        onClick={() => onToggle(todo.id)}
        className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
          todo.completed
            ? 'bg-indigo-500 border-indigo-500 scale-110'
            : 'border-slate-300 hover:border-indigo-400'
        }`}
      >
        {todo.completed && <CheckIcon />}
      </button>

      {editing ? (
        <input
          ref={editRef}
          value={text}
          onChange={e => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={handleKeyDown}
          className="flex-1 px-2 py-0.5 text-sm rounded border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300 text-slate-700"
        />
      ) : (
        <span
          onDoubleClick={() => { if (!todo.completed) setEditing(true) }}
          className={`flex-1 text-sm transition-colors ${
            todo.completed
              ? 'line-through text-slate-400'
              : 'text-slate-700 cursor-text'
          }`}
        >
          {todo.text}
        </span>
      )}

      <button
        onClick={() => onDelete(todo.id)}
        className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 transition-all"
        aria-label="삭제"
      >
        <TrashIcon />
      </button>
    </li>
  )
}

function EmptyState({ filter }) {
  const messages = {
    all: { emoji: '✨', text: '할 일을 추가해보세요!' },
    active: { emoji: '🎉', text: '진행 중인 항목이 없습니다' },
    completed: { emoji: '📭', text: '완료된 항목이 없습니다' },
  }
  const { emoji, text } = messages[filter]
  return (
    <li className="py-14 text-center">
      <div className="text-3xl mb-2">{emoji}</div>
      <p className="text-sm text-slate-400">{text}</p>
    </li>
  )
}

function loadTodos() {
  try {
    const saved = localStorage.getItem('todos')
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export default function App() {
  const [todos, setTodos] = useState(loadTodos)
  const [input, setInput] = useState('')
  const [filter, setFilter] = useState('all')
  const inputRef = useRef(null)

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos))
  }, [todos])

  const addTodo = () => {
    const text = input.trim()
    if (!text) return
    setTodos(prev => [
      { id: Date.now(), text, completed: false, createdAt: new Date().toISOString() },
      ...prev,
    ])
    setInput('')
    inputRef.current?.focus()
  }

  const toggleTodo = (id) =>
    setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t))

  const deleteTodo = (id) =>
    setTodos(prev => prev.filter(t => t.id !== id))

  const editTodo = (id, text) =>
    setTodos(prev => prev.map(t => t.id === id ? { ...t, text } : t))

  const clearCompleted = () =>
    setTodos(prev => prev.filter(t => !t.completed))

  const filteredTodos = todos.filter(t => {
    if (filter === 'active') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })

  const activeCount = todos.filter(t => !t.completed).length
  const hasCompleted = todos.some(t => t.completed)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-indigo-100 flex flex-col items-center pt-16 px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-indigo-600 tracking-tight">할 일 목록</h1>
          <p className="text-sm text-slate-400 mt-1">오늘도 하나씩 해나가요</p>
        </div>

        {/* Input */}
        <div className="flex gap-2 mb-4">
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTodo()}
            placeholder="새 할 일 입력 후 Enter..."
            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 bg-white shadow-sm
                       focus:outline-none focus:ring-2 focus:ring-indigo-300 text-slate-700
                       placeholder:text-slate-300 text-sm"
          />
          <button
            onClick={addTodo}
            disabled={!input.trim()}
            className="px-5 py-3 bg-indigo-500 text-white rounded-xl font-medium text-sm
                       hover:bg-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed
                       shadow-sm transition-all active:scale-95"
          >
            추가
          </button>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          {/* Filter tabs */}
          <div className="flex border-b border-slate-100">
            {FILTERS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`flex-1 py-3 text-xs font-semibold tracking-wide transition-colors ${
                  filter === key
                    ? 'text-indigo-600 border-b-2 border-indigo-500 -mb-px'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {label}
                {key === 'all' && todos.length > 0 && (
                  <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${
                    filter === key ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400'
                  }`}>
                    {todos.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Todo list */}
          <ul className="divide-y divide-slate-50 min-h-12">
            {filteredTodos.length === 0
              ? <EmptyState filter={filter} />
              : filteredTodos.map(todo => (
                  <TodoItem
                    key={todo.id}
                    todo={todo}
                    onToggle={toggleTodo}
                    onDelete={deleteTodo}
                    onEdit={editTodo}
                  />
                ))
            }
          </ul>

          {/* Footer */}
          {todos.length > 0 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
              <span className="text-xs text-slate-400">
                {activeCount > 0 ? `${activeCount}개 남음` : '모두 완료! 🎉'}
              </span>
              {hasCompleted && (
                <button
                  onClick={clearCompleted}
                  className="text-xs text-slate-400 hover:text-red-400 transition-colors"
                >
                  완료 항목 삭제
                </button>
              )}
            </div>
          )}
        </div>

        {/* Hint */}
        <p className="text-center text-xs text-slate-300 mt-4 select-none">
          더블클릭으로 수정 · Esc로 취소
        </p>
      </div>
    </div>
  )
}
