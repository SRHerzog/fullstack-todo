export interface Todo {
  id: number
  category: string
  title: string
  description: string
  dueDate: number
  createdAt: number
  complete: boolean
}

const validUpdateKeys = ['category', 'title', 'description', 'dueDate', 'complete'] as const

const todos: Todo[] = []

export function getTodos(): Todo[] {
  return todos
}

export function resetTodos(): void {
  todos.length = 0
}

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000
const ONE_DAY_MS = 24 * 60 * 60 * 1000

export function addTodo(todo: Partial<Todo>): Todo {
  if (todo.dueDate && todo.dueDate < Date.now() - ONE_DAY_MS) {
    // include wiggle room to account for time zone differences and make sure that
    // the current day is still valid
    throw new Error('Due date cannot be in the past.')
  }
  const newTodo = {
    id: Date.now(),
    category: todo.category || '',
    title: todo.title || 'Untitled',
    description: todo.description || '',
    dueDate: todo.dueDate || Date.now() + ONE_WEEK_MS, // default due date one week from now
    createdAt: Date.now(),
    complete: false,
  }
  todos.push(newTodo)
  return newTodo
}

export function removeTodo(id: number): void {
  const index = todos.findIndex((todo) => todo.id === id)
  if (index !== -1) {
    todos.splice(index, 1)
  } else {
    throw new Error('Todo not found.')
  }
}

export function removeTodosByCategory(category: string): void {
  for (let i = todos.length - 1; i >= 0; i--) {
    if (todos[i].category === category) {
      todos.splice(i, 1)
    }
  }
}

type UpdatableKey = typeof validUpdateKeys[number]

export function updateTodo(id: number, updatedTodo: Partial<Pick<Todo, UpdatableKey>>): void {
  const index = todos.findIndex((todo) => todo.id === id)
  if (index !== -1) {
    for (const key of validUpdateKeys) {
      if (key in updatedTodo) {
        const value = updatedTodo[key]
        if (value !== undefined) {
          (todos[index] as Record<UpdatableKey, unknown>)[key] = value
        }
      }
    }
  } else {
    throw new Error('Todo not found.')
  }
}
