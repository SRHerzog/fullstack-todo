import {
  getTodos,
  addTodo,
  removeTodo,
  removeTodosByCategory,
  updateTodo,
  resetTodos,
} from './todo'

describe('todo data module', () => {
  beforeEach(() => {
    resetTodos()
  })

  describe('getTodos', () => {
    it('should return an empty array initially', () => {
      const todos = getTodos()
      expect(todos).toEqual([])
    })

    it('should return todos after adding them', () => {
      addTodo({ title: 'Test Todo' })
      const todos = getTodos()
      expect(todos).toHaveLength(1)
      expect(todos[0].title).toBe('Test Todo')
    })
  })

  describe('addTodo', () => {
    it('should add a todo with default values', () => {
      const todo = addTodo({})
      expect(todo.title).toBe('Untitled')
      expect(todo.category).toBe('')
      expect(todo.description).toBe('')
      expect(todo.complete).toBe(false)
      expect(todo.id).toBeGreaterThan(0)
      expect(todo.createdAt).toBeGreaterThan(0)
      expect(todo.dueDate).toBeGreaterThan(0)
    })

    it('should add a todo with provided values', () => {
      const futureDate = Date.now() + 86400000 // tomorrow
      const todo = addTodo({
        title: 'My Todo',
        category: 'Work',
        description: 'A detailed description',
        dueDate: futureDate,
      })
      expect(todo.title).toBe('My Todo')
      expect(todo.category).toBe('Work')
      expect(todo.description).toBe('A detailed description')
      expect(todo.dueDate).toBe(futureDate)
    })

    it('should throw error if due date is in the past', () => {
      const pastDate = Date.now() - 2 * 86400000 // 2 days ago
      expect(() => addTodo({ title: 'Past Todo', dueDate: pastDate })).toThrow(
        'Due date cannot be in the past.'
      )
    })

    it('should allow due date of today (within wiggle room)', () => {
      const today = Date.now()
      const todo = addTodo({ title: 'Today Todo', dueDate: today })
      expect(todo.dueDate).toBe(today)
    })
  })

  describe('removeTodo', () => {
    it('should remove an existing todo', () => {
      const todo = addTodo({ title: 'To Remove' })
      expect(getTodos()).toHaveLength(1)
      removeTodo(todo.id)
      expect(getTodos()).toHaveLength(0)
    })

    it('should throw error if todo not found', () => {
      expect(() => removeTodo(99999)).toThrow('Todo not found.')
    })
  })

  describe('removeTodosByCategory', () => {
    it('should remove all todos in a category', () => {
      addTodo({ title: 'Todo 1', category: 'Work' })
      addTodo({ title: 'Todo 2', category: 'Work' })
      addTodo({ title: 'Todo 3', category: 'Personal' })

      expect(getTodos()).toHaveLength(3)
      removeTodosByCategory('Work')
      const remaining = getTodos()
      expect(remaining).toHaveLength(1)
      expect(remaining[0].category).toBe('Personal')
    })

    it('should do nothing if category has no todos', () => {
      addTodo({ title: 'Todo 1', category: 'Work' })
      removeTodosByCategory('NonExistent')
      expect(getTodos()).toHaveLength(1)
    })
  })

  describe('updateTodo', () => {
    it('should update an existing todo', () => {
      const todo = addTodo({ title: 'Original' })
      updateTodo(todo.id, { title: 'Updated', complete: true })

      const todos = getTodos()
      expect(todos[0].title).toBe('Updated')
      expect(todos[0].complete).toBe(true)
    })

    it('should update description', () => {
      const todo = addTodo({ title: 'Original', description: '' })
      updateTodo(todo.id, { description: 'New description' })

      const todos = getTodos()
      expect(todos[0].description).toBe('New description')
    })

    it('should update dueDate', () => {
      const todo = addTodo({ title: 'Original' })
      const newDueDate = Date.now() + 86400000 * 7 // 7 days from now
      updateTodo(todo.id, { dueDate: newDueDate })

      const todos = getTodos()
      expect(todos[0].dueDate).toBe(newDueDate)
    })

    it('should preserve unmodified fields', () => {
      const todo = addTodo({ title: 'Original', category: 'Work', description: 'My description' })
      updateTodo(todo.id, { title: 'Updated' })

      const todos = getTodos()
      expect(todos[0].category).toBe('Work')
      expect(todos[0].description).toBe('My description')
    })

    it('should throw error if todo not found', () => {
      expect(() => updateTodo(99999, { title: 'Updated' })).toThrow(
        'Todo not found.'
      )
    })
  })
})
