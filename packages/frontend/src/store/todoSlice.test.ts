import todoReducer, {
  add,
  remove,
  edit,
  removeTodosByCategory,
  toggleCompletion,
  displayError,
  clearError,
  setFilter,
  setSortBy,
  initialLoadTodos,
  selectTodosFiltered,
  selectTodosGrouped,
  Todo,
} from './todoSlice'

const createTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: Date.now(),
  category: 'Work',
  title: 'Test Todo',
  description: 'Test description',
  complete: false,
  dueDate: Date.now() + 86400000,
  createdAt: Date.now(),
  ...overrides,
})

describe('todoSlice', () => {
  const initialState = {
    todos: [],
    currentFilter: 'all' as const,
    error: null,
    sortBy: 'createdAt' as const,
  }

  describe('reducers', () => {
    it('should return initial state', () => {
      expect(todoReducer(undefined, { type: 'unknown' })).toEqual(initialState)
    })

    it('should add a todo', () => {
      const todo = createTodo({ id: 1, title: 'New Todo' })
      const state = todoReducer(initialState, add(todo))
      expect(state.todos).toHaveLength(1)
      expect(state.todos[0].title).toBe('New Todo')
    })

    it('should load todos with initialLoadTodos', () => {
      const todos = [
        createTodo({ id: 1, title: 'Todo 1' }),
        createTodo({ id: 2, title: 'Todo 2' }),
      ]
      const state = todoReducer(initialState, initialLoadTodos(todos))
      expect(state.todos).toHaveLength(2)
    })

    it('should remove a todo', () => {
      const stateWithTodo = {
        ...initialState,
        todos: [createTodo({ id: 1 })],
      }
      const state = todoReducer(stateWithTodo, remove(1))
      expect(state.todos).toHaveLength(0)
    })

    it('should edit a todo', () => {
      const todo = createTodo({ id: 1, title: 'Original' })
      const stateWithTodo = { ...initialState, todos: [todo] }
      const updatedTodo = { ...todo, title: 'Updated' }
      const state = todoReducer(stateWithTodo, edit(updatedTodo))
      expect(state.todos[0].title).toBe('Updated')
    })

    it('should edit a todo description', () => {
      const todo = createTodo({ id: 1, description: 'Original description' })
      const stateWithTodo = { ...initialState, todos: [todo] }
      const updatedTodo = { ...todo, description: 'Updated description' }
      const state = todoReducer(stateWithTodo, edit(updatedTodo))
      expect(state.todos[0].description).toBe('Updated description')
    })

    it('should edit a todo dueDate', () => {
      const originalDueDate = Date.now() + 86400000
      const newDueDate = Date.now() + 86400000 * 7
      const todo = createTodo({ id: 1, dueDate: originalDueDate })
      const stateWithTodo = { ...initialState, todos: [todo] }
      const updatedTodo = { ...todo, dueDate: newDueDate }
      const state = todoReducer(stateWithTodo, edit(updatedTodo))
      expect(state.todos[0].dueDate).toBe(newDueDate)
    })

    it('should remove todos by category', () => {
      const stateWithTodos = {
        ...initialState,
        todos: [
          createTodo({ id: 1, category: 'Work' }),
          createTodo({ id: 2, category: 'Work' }),
          createTodo({ id: 3, category: 'Personal' }),
        ],
      }
      const state = todoReducer(stateWithTodos, removeTodosByCategory('Work'))
      expect(state.todos).toHaveLength(1)
      expect(state.todos[0].category).toBe('Personal')
    })

    it('should toggle completion', () => {
      const todo = createTodo({ id: 1, complete: false })
      const stateWithTodo = { ...initialState, todos: [todo] }
      const state = todoReducer(stateWithTodo, toggleCompletion(1))
      expect(state.todos[0].complete).toBe(true)
    })

    it('should display error', () => {
      const state = todoReducer(initialState, displayError('Something went wrong'))
      expect(state.error).toBe('Something went wrong')
    })

    it('should clear error', () => {
      const stateWithError = { ...initialState, error: 'Error message' }
      const state = todoReducer(stateWithError, clearError())
      expect(state.error).toBeNull()
    })

    it('should set filter', () => {
      const state = todoReducer(initialState, setFilter('complete'))
      expect(state.currentFilter).toBe('complete')
    })

    it('should set sortBy', () => {
      const state = todoReducer(initialState, setSortBy('dueDate'))
      expect(state.sortBy).toBe('dueDate')
    })
  })

  describe('selectors', () => {
    it('selectTodosFiltered should filter by complete', () => {
      const rootState = {
        todos: {
          todos: [
            createTodo({ id: 1, complete: true }),
            createTodo({ id: 2, complete: false }),
          ],
          currentFilter: 'complete' as const,
          error: null,
          sortBy: 'createdAt' as const,
        },
        categories: { categories: [] },
      }
      const filtered = selectTodosFiltered(rootState)
      expect(filtered).toHaveLength(1)
      expect(filtered[0].complete).toBe(true)
    })

    it('selectTodosFiltered should filter by incomplete', () => {
      const rootState = {
        todos: {
          todos: [
            createTodo({ id: 1, complete: true }),
            createTodo({ id: 2, complete: false }),
          ],
          currentFilter: 'incomplete' as const,
          error: null,
          sortBy: 'createdAt' as const,
        },
        categories: { categories: [] },
      }
      const filtered = selectTodosFiltered(rootState)
      expect(filtered).toHaveLength(1)
      expect(filtered[0].complete).toBe(false)
    })

    it('selectTodosFiltered should return all when filter is all', () => {
      const rootState = {
        todos: {
          todos: [
            createTodo({ id: 1, complete: true }),
            createTodo({ id: 2, complete: false }),
          ],
          currentFilter: 'all' as const,
          error: null,
          sortBy: 'createdAt' as const,
        },
        categories: { categories: [] },
      }
      const filtered = selectTodosFiltered(rootState)
      expect(filtered).toHaveLength(2)
    })

    it('selectTodosGrouped should group by category', () => {
      const rootState = {
        todos: {
          todos: [
            createTodo({ id: 1, category: 'Work' }),
            createTodo({ id: 2, category: 'Work' }),
            createTodo({ id: 3, category: 'Personal' }),
          ],
          currentFilter: 'all' as const,
          error: null,
          sortBy: 'createdAt' as const,
        },
        categories: { categories: [] },
      }
      const grouped = selectTodosGrouped(rootState)
      expect(grouped['Work']).toHaveLength(2)
      expect(grouped['Personal']).toHaveLength(1)
    })
  })
})
