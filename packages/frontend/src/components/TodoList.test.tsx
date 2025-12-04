import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '../test-utils'
import TodoList from './TodoList'
import * as api from '../api'

jest.mock('../api')

const mockApi = api as jest.Mocked<typeof api>

describe('TodoList', () => {
  const mockTodos = [
    {
      id: 1,
      title: 'Work Todo',
      description: 'Work description',
      category: 'Work',
      complete: false,
      dueDate: new Date('2025-12-25').getTime(),
      createdAt: Date.now(),
    },
    {
      id: 2,
      title: 'Personal Todo',
      description: 'Personal description',
      category: 'Personal',
      complete: true,
      dueDate: new Date('2025-12-26').getTime(),
      createdAt: Date.now() + 1000,
    },
  ]

  const defaultState = {
    todos: { todos: [], currentFilter: 'all' as const, error: null, sortBy: 'createdAt' as const },
    categories: { categories: [] },
  }

  beforeEach(() => {
    jest.clearAllMocks()
    jest.spyOn(window, 'confirm').mockImplementation(() => true)
    mockApi.fetchTodos.mockResolvedValue({ todos: [] })
    mockApi.fetchCategories.mockResolvedValue({ categories: [] })
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('should fetch todos and categories on mount', async () => {
    mockApi.fetchTodos.mockResolvedValue({ todos: mockTodos })
    mockApi.fetchCategories.mockResolvedValue({ categories: ['Work', 'Personal'] })

    render(<TodoList />, { preloadedState: defaultState })

    await waitFor(() => {
      expect(mockApi.fetchTodos).toHaveBeenCalled()
      expect(mockApi.fetchCategories).toHaveBeenCalled()
    })
  })

  it('should display todos after fetching', async () => {
    mockApi.fetchTodos.mockResolvedValue({ todos: mockTodos })
    mockApi.fetchCategories.mockResolvedValue({ categories: ['Work', 'Personal'] })

    render(<TodoList />, { preloadedState: defaultState })

    await waitFor(() => {
      expect(screen.getByText('Work Todo')).toBeInTheDocument()
      expect(screen.getByText('Personal Todo')).toBeInTheDocument()
    })
  })

  it('should display error when fetch fails', async () => {
    mockApi.fetchTodos.mockRejectedValue(new Error('Network error'))
    mockApi.fetchCategories.mockResolvedValue({ categories: [] })

    const { store } = render(<TodoList />, { preloadedState: defaultState })

    await waitFor(() => {
      const state = store.getState()
      expect(state.todos.error).toContain('Failed to load data')
    })
  })

  it('should group todos by category', async () => {
    mockApi.fetchTodos.mockResolvedValue({ todos: mockTodos })
    mockApi.fetchCategories.mockResolvedValue({ categories: ['Work', 'Personal'] })

    render(<TodoList />, { preloadedState: defaultState })

    await waitFor(() => {
      expect(screen.getByText('Work')).toBeInTheDocument()
      expect(screen.getByText('Personal')).toBeInTheDocument()
    })
  })

  it('should display "Uncategorized" for todos without category', async () => {
    const uncategorizedTodo = { ...mockTodos[0], category: '' }
    mockApi.fetchTodos.mockResolvedValue({ todos: [uncategorizedTodo] })
    mockApi.fetchCategories.mockResolvedValue({ categories: [] })

    render(<TodoList />, { preloadedState: defaultState })

    await waitFor(() => {
      expect(screen.getByText('Uncategorized')).toBeInTheDocument()
    })
  })

  it('should show Add Todo button', () => {
    render(<TodoList />, { preloadedState: defaultState })

    expect(screen.getByRole('button', { name: /add todo/i })).toBeInTheDocument()
  })

  it('should show add todo form when Add Todo is clicked', async () => {
    const user = userEvent.setup()
    render(<TodoList />, { preloadedState: defaultState })

    await user.click(screen.getByRole('button', { name: /add todo/i }))

    expect(screen.getByPlaceholderText(/title/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument()
  })

  it('should hide add todo form when cancel is clicked', async () => {
    const user = userEvent.setup()
    render(<TodoList />, { preloadedState: defaultState })

    await user.click(screen.getByRole('button', { name: /add todo/i }))
    await user.click(screen.getByRole('button', { name: /cancel/i }))

    expect(screen.queryByPlaceholderText(/title/i)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add todo/i })).toBeInTheDocument()
  })

  it('should add new todo when form is submitted', async () => {
    const user = userEvent.setup()
    const newTodo = {
      id: 3,
      title: 'New Todo',
      description: '',
      category: 'Work',
      complete: false,
      dueDate: Date.now(),
      createdAt: Date.now(),
    }
    mockApi.createTodo.mockResolvedValue({ todo: newTodo })
    mockApi.fetchCategories.mockResolvedValue({ categories: ['Work'] })

    const { store } = render(<TodoList />, {
      preloadedState: {
        ...defaultState,
        categories: { categories: ['Work'] },
      },
    })

    // Wait for data to load into store
    await waitFor(() => {
      expect(store.getState().categories.categories).toContain('Work')
    })

    await user.click(screen.getByRole('button', { name: /add todo/i }))
    await user.type(screen.getByPlaceholderText(/title/i), 'New Todo')
    await user.selectOptions(screen.getByRole('combobox'), 'Work')
    await user.click(screen.getByRole('button', { name: /submit/i }))

    await waitFor(() => {
      const state = store.getState()
      expect(state.todos.todos).toContainEqual(newTodo)
    })
  })

  it('should display error when adding todo fails', async () => {
    const user = userEvent.setup()
    mockApi.createTodo.mockRejectedValue(new Error('Network error'))

    const { store } = render(<TodoList />, { preloadedState: defaultState })

    await user.click(screen.getByRole('button', { name: /add todo/i }))
    await user.type(screen.getByPlaceholderText(/title/i), 'New Todo')
    await user.click(screen.getByRole('button', { name: /submit/i }))

    await waitFor(() => {
      const state = store.getState()
      expect(state.todos.error).toContain('Failed to add todo')
    })
  })

  it('should render new category input and button', () => {
    render(<TodoList />, { preloadedState: defaultState })

    expect(screen.getByPlaceholderText(/new category/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add category/i })).toBeInTheDocument()
  })

  it('should disable Add Category button when input is empty', () => {
    render(<TodoList />, { preloadedState: defaultState })

    expect(screen.getByRole('button', { name: /add category/i })).toBeDisabled()
  })

  it('should enable Add Category button when input has value', async () => {
    const user = userEvent.setup()
    render(<TodoList />, { preloadedState: defaultState })

    await user.type(screen.getByPlaceholderText(/new category/i), 'New Category')

    expect(screen.getByRole('button', { name: /add category/i })).not.toBeDisabled()
  })

  it('should add new category when Add Category is clicked', async () => {
    const user = userEvent.setup()
    mockApi.createCategory.mockResolvedValue({ message: 'Category added successfully' })

    const { store } = render(<TodoList />, { preloadedState: defaultState })

    await user.type(screen.getByPlaceholderText(/new category/i), 'New Category')
    await user.click(screen.getByRole('button', { name: /add category/i }))

    await waitFor(() => {
      const state = store.getState()
      expect(state.categories.categories).toContain('New Category')
    })
  })

  it('should clear category input after adding category', async () => {
    const user = userEvent.setup()
    mockApi.createCategory.mockResolvedValue({ message: 'Category added successfully' })

    render(<TodoList />, { preloadedState: defaultState })

    await user.type(screen.getByPlaceholderText(/new category/i), 'New Category')
    await user.click(screen.getByRole('button', { name: /add category/i }))

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/new category/i)).toHaveValue('')
    })
  })

  it('should display error when adding category fails', async () => {
    const user = userEvent.setup()
    mockApi.createCategory.mockRejectedValue(new Error('Network error'))

    const { store } = render(<TodoList />, { preloadedState: defaultState })

    await user.type(screen.getByPlaceholderText(/new category/i), 'New Category')
    await user.click(screen.getByRole('button', { name: /add category/i }))

    await waitFor(() => {
      const state = store.getState()
      expect(state.todos.error).toContain('Failed to add category')
    })
  })

  it('should show Delete category button for non-empty categories', async () => {
    mockApi.fetchTodos.mockResolvedValue({ todos: mockTodos })
    mockApi.fetchCategories.mockResolvedValue({ categories: ['Work', 'Personal'] })

    render(<TodoList />, { preloadedState: defaultState })

    await waitFor(() => {
      const deleteButtons = screen.getAllByRole('button', { name: /delete category/i })
      expect(deleteButtons.length).toBeGreaterThan(0)
    })
  })

  it('should not show Delete category button for Uncategorized', async () => {
    const uncategorizedTodo = { ...mockTodos[0], category: '' }
    mockApi.fetchTodos.mockResolvedValue({ todos: [uncategorizedTodo] })
    mockApi.fetchCategories.mockResolvedValue({ categories: [] })

    render(<TodoList />, { preloadedState: defaultState })

    await waitFor(() => {
      expect(screen.getByText('Uncategorized')).toBeInTheDocument()
    })

    const uncategorizedSection = screen.getByText('Uncategorized').closest('div')
    expect(uncategorizedSection?.querySelector('button[class*="bg-red"]')).not.toBeInTheDocument()
  })

  it('should show confirmation dialog when deleting category', async () => {
    const user = userEvent.setup()
    const confirmSpy = jest.spyOn(window, 'confirm')
    mockApi.fetchTodos.mockResolvedValue({ todos: mockTodos })
    mockApi.fetchCategories.mockResolvedValue({ categories: ['Work', 'Personal'] })
    mockApi.deleteCategory.mockResolvedValue({ message: 'Category removed successfully' })

    render(<TodoList />, { preloadedState: defaultState })

    await waitFor(() => {
      expect(screen.getByText('Work')).toBeInTheDocument()
    })

    const deleteButtons = screen.getAllByRole('button', { name: /delete category/i })
    await user.click(deleteButtons[0])

    expect(confirmSpy).toHaveBeenCalled()
  })

  it('should delete category and its todos when confirmed', async () => {
    const user = userEvent.setup()
    mockApi.fetchTodos.mockResolvedValue({ todos: mockTodos })
    mockApi.fetchCategories.mockResolvedValue({ categories: ['Work', 'Personal'] })
    mockApi.deleteCategory.mockResolvedValue({ message: 'Category removed successfully' })

    const { store } = render(<TodoList />, { preloadedState: defaultState })

    await waitFor(() => {
      expect(screen.getByText('Work')).toBeInTheDocument()
    })

    const workSection = screen.getByText('Work').closest('div')?.parentElement
    const deleteButton = workSection?.querySelector('button[class*="bg-red"]')
    await user.click(deleteButton!)

    await waitFor(() => {
      const state = store.getState()
      expect(state.categories.categories).not.toContain('Work')
      expect(state.todos.todos.filter(t => t.category === 'Work')).toHaveLength(0)
    })
  })

  it('should not delete category when confirmation is cancelled', async () => {
    const user = userEvent.setup()
    jest.spyOn(window, 'confirm').mockImplementation(() => false)
    mockApi.fetchTodos.mockResolvedValue({ todos: mockTodos })
    mockApi.fetchCategories.mockResolvedValue({ categories: ['Work', 'Personal'] })

    const { store } = render(<TodoList />, { preloadedState: defaultState })

    await waitFor(() => {
      expect(screen.getByText('Work')).toBeInTheDocument()
    })

    const deleteButtons = screen.getAllByRole('button', { name: /delete category/i })
    await user.click(deleteButtons[0])

    expect(mockApi.deleteCategory).not.toHaveBeenCalled()
    expect(store.getState().categories.categories).toContain('Work')
  })

  it('should display error when deleting category fails', async () => {
    const user = userEvent.setup()
    mockApi.fetchTodos.mockResolvedValue({ todos: mockTodos })
    mockApi.fetchCategories.mockResolvedValue({ categories: ['Work', 'Personal'] })
    mockApi.deleteCategory.mockRejectedValue(new Error('Network error'))

    const { store } = render(<TodoList />, { preloadedState: defaultState })

    await waitFor(() => {
      expect(screen.getByText('Work')).toBeInTheDocument()
    })

    const deleteButtons = screen.getAllByRole('button', { name: /delete category/i })
    await user.click(deleteButtons[0])

    await waitFor(() => {
      const state = store.getState()
      expect(state.todos.error).toContain('Failed to delete category')
    })
  })

  it('should display empty categories that have no todos', async () => {
    mockApi.fetchTodos.mockResolvedValue({ todos: [] })
    mockApi.fetchCategories.mockResolvedValue({ categories: ['EmptyCategory'] })

    render(<TodoList />, { preloadedState: defaultState })

    await waitFor(() => {
      expect(screen.getByText('EmptyCategory')).toBeInTheDocument()
    })
  })
})
