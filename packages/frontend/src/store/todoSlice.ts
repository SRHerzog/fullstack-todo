import { createSelector, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from './'

export type FilterType = 'all' | 'complete' | 'incomplete'
export type SortType = 'createdAt' | 'dueDate'

export interface Todo {
  id: number
  category: string
  title: string
  description: string
  complete: boolean
  dueDate: number
  createdAt: number
}

interface TodoState {
  todos: Todo[]
  currentFilter: FilterType
  error: string | null
  sortBy: SortType
}

const initialState: TodoState = {
  todos: [],
  currentFilter: 'all',
  error: null,
  sortBy: 'createdAt',
}

export const todoSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    add: (state, action: PayloadAction<Todo>) => {
      state.todos.push(action.payload)
    },
    initialLoadTodos: (state, action: PayloadAction<Todo[]>) => {
      state.todos = action.payload
    },
    remove: (state, action: PayloadAction<number>) => {
      state.todos = state.todos.filter((todo) => todo.id !== action.payload)
    },
    edit: (state, action: PayloadAction<Todo>) => {
      const index = state.todos.findIndex((todo) => todo.id === action.payload.id)
      if (index !== -1) {
        state.todos[index] = action.payload
      }
    },
    removeTodosByCategory: (state, action: PayloadAction<string>) => {
      state.todos = state.todos.filter((todo) => todo.category !== action.payload)
    },
    toggleCompletion: (state, action: PayloadAction<number>) => {
      const index = state.todos.findIndex((todo) => todo.id === action.payload)
      if (index !== -1) {
        state.todos[index].complete = !state.todos[index].complete
      }
    },
    displayError: (state, action: PayloadAction<string>) => {
      state.error = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
    setFilter: (state, action: PayloadAction<FilterType>) => {
      state.currentFilter = action.payload
    },
    setSortBy: (state, action: PayloadAction<SortType>) => {
      state.sortBy = action.payload
    }
  },
})

export const {
  add,
  remove,
  edit,
  removeTodosByCategory,
  toggleCompletion,
  displayError,
  clearError,
  setFilter,
  setSortBy,
  initialLoadTodos
} = todoSlice.actions
export const selectTodos = (state: RootState) => state.todos.todos
export const selectCurrentFilter = (state: RootState) => state.todos.currentFilter
export const selectSortBy = (state: RootState) => state.todos.sortBy
export const selectError = (state: RootState) => state.todos.error
export const selectTodosFiltered = createSelector(
  [selectTodos, selectCurrentFilter],
  (todos: Todo[], filter) => {
    return todos.filter((todo) => {
      if (filter === 'complete') return todo.complete
      if (filter === 'incomplete') return !todo.complete
      return true
    });
  }
)
export const selectTodosGrouped = createSelector([selectTodosFiltered], (todos: Todo[]) => {
  return todos.reduce((groups: Record<string, Todo[]>, todo) => {
    if (!groups[todo.category]) {
      groups[todo.category] = []
    }
    groups[todo.category].push(todo)
    return groups
  }, {})
})

export const selectTodosGroupedAndSorted = createSelector(
  [selectTodosGrouped, selectSortBy],
  (grouped, sortBy) => {
    const result: Record<string, Todo[]> = {}
    for (const category of Object.keys(grouped)) {
      const sorted = [...grouped[category]]
      if (sortBy === 'createdAt') {
        sorted.sort((a, b) => a.createdAt - b.createdAt)
      } else {
        sorted.sort((a, b) => a.dueDate - b.dueDate)
      }
      result[category] = sorted
    }
    return result
  }
)

export default todoSlice.reducer
