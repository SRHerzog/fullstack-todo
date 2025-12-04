import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '../test-utils'
import TodoItem from './Todo'
import * as api from '../api'

jest.mock('../api')

const mockApi = api as jest.Mocked<typeof api>

describe('TodoItem', () => {
  const mockTodo = {
    id: 1,
    title: 'Test Todo',
    description: 'Test description',
    category: 'Work',
    complete: false,
    dueDate: new Date('2025-12-25').getTime(),
    createdAt: Date.now(),
  }

  const defaultState = {
    todos: { todos: [mockTodo], currentFilter: 'all' as const, error: null, sortBy: 'createdAt' as const },
    categories: { categories: ['Work', 'Personal'] },
  }

  beforeEach(() => {
    jest.clearAllMocks()
    jest.spyOn(window, 'confirm').mockImplementation(() => true)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('should render todo with title and description', () => {
    render(<TodoItem todo={mockTodo} />, { preloadedState: defaultState })

    expect(screen.getByText('Test Todo')).toBeInTheDocument()
    expect(screen.getByText('Test description')).toBeInTheDocument()
  })

  it('should render due date', () => {
    render(<TodoItem todo={mockTodo} />, { preloadedState: defaultState })

    expect(screen.getByText(new Date(mockTodo.dueDate).toLocaleDateString())).toBeInTheDocument()
  })

  it('should render checkbox unchecked for incomplete todo', () => {
    render(<TodoItem todo={mockTodo} />, { preloadedState: defaultState })

    const checkbox = screen.getByRole('checkbox')
    expect(checkbox).not.toBeChecked()
  })

  it('should render checkbox checked for complete todo', () => {
    const completeTodo = { ...mockTodo, complete: true }
    render(<TodoItem todo={completeTodo} />, { preloadedState: defaultState })

    const checkbox = screen.getByRole('checkbox')
    expect(checkbox).toBeChecked()
  })

  it('should apply line-through style to completed todo title', () => {
    const completeTodo = { ...mockTodo, complete: true }
    render(<TodoItem todo={completeTodo} />, { preloadedState: defaultState })

    const title = screen.getByText('Test Todo')
    expect(title).toHaveClass('line-through')
  })

  it('should render Edit and Delete buttons', () => {
    render(<TodoItem todo={mockTodo} />, { preloadedState: defaultState })

    expect(screen.getByRole('button', { name: /edit test todo/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /delete test todo/i })).toBeInTheDocument()
  })

  it('should toggle completion when checkbox is clicked', async () => {
    const user = userEvent.setup()
    mockApi.updateTodo.mockResolvedValue({ message: 'Todo updated successfully' })

    const { store } = render(<TodoItem todo={mockTodo} />, { preloadedState: defaultState })

    await user.click(screen.getByRole('checkbox'))

    await waitFor(() => {
      expect(mockApi.updateTodo).toHaveBeenCalledWith(mockTodo.id, {
        ...mockTodo,
        complete: true,
      })
    })

    await waitFor(() => {
      const state = store.getState()
      expect(state.todos.todos[0].complete).toBe(true)
    })
  })

  it('should display error when toggle completion fails', async () => {
    const user = userEvent.setup()
    mockApi.updateTodo.mockRejectedValue(new Error('Network error'))

    const { store } = render(<TodoItem todo={mockTodo} />, { preloadedState: defaultState })

    await user.click(screen.getByRole('checkbox'))

    await waitFor(() => {
      const state = store.getState()
      expect(state.todos.error).toBe('Failed to toggle todo completion.')
    })
  })

  it('should show edit form when Edit button is clicked', async () => {
    const user = userEvent.setup()
    render(<TodoItem todo={mockTodo} />, { preloadedState: defaultState })

    await user.click(screen.getByRole('button', { name: /edit test todo/i }))

    expect(screen.getByPlaceholderText(/title/i)).toBeInTheDocument()
    expect(screen.getByDisplayValue('Test Todo')).toBeInTheDocument()
  })

  it('should hide edit form when cancel is clicked', async () => {
    const user = userEvent.setup()
    render(<TodoItem todo={mockTodo} />, { preloadedState: defaultState })

    await user.click(screen.getByRole('button', { name: /edit test todo/i }))
    // Use getAllByRole and find the actual button element (not the li wrapper)
    const cancelButtons = screen.getAllByRole('button', { name: /cancel/i })
    const cancelButton = cancelButtons.find(btn => btn.tagName === 'BUTTON')
    await user.click(cancelButton!)

    expect(screen.queryByPlaceholderText(/title/i)).not.toBeInTheDocument()
    expect(screen.getByText('Test Todo')).toBeInTheDocument()
  })

  it('should update todo when edit is submitted', async () => {
    const user = userEvent.setup()
    mockApi.updateTodo.mockResolvedValue({ message: 'Todo updated successfully' })

    const { store } = render(<TodoItem todo={mockTodo} />, { preloadedState: defaultState })

    await user.click(screen.getByRole('button', { name: /edit test todo/i }))

    const titleInput = screen.getByPlaceholderText(/title/i)
    await user.clear(titleInput)
    await user.type(titleInput, 'Updated Todo')

    // Use getAllByRole and find the actual button element (not the li wrapper)
    const submitButtons = screen.getAllByRole('button', { name: /submit/i })
    const submitButton = submitButtons.find(btn => btn.tagName === 'BUTTON')
    await user.click(submitButton!)

    await waitFor(() => {
      const state = store.getState()
      expect(state.todos.todos[0].title).toBe('Updated Todo')
    })
  })

  it('should display error when edit fails', async () => {
    const user = userEvent.setup()
    mockApi.updateTodo.mockRejectedValue(new Error('Network error'))

    const { store } = render(<TodoItem todo={mockTodo} />, { preloadedState: defaultState })

    await user.click(screen.getByRole('button', { name: /edit test todo/i }))
    // Use getAllByRole and find the actual button element (not the li wrapper)
    const submitButtons = screen.getAllByRole('button', { name: /submit/i })
    const submitButton = submitButtons.find(btn => btn.tagName === 'BUTTON')
    await user.click(submitButton!)

    await waitFor(() => {
      const state = store.getState()
      expect(state.todos.error).toBe('Failed to edit todo.')
    })
  })

  it('should show confirmation dialog when delete is clicked', async () => {
    const user = userEvent.setup()
    const confirmSpy = jest.spyOn(window, 'confirm')
    mockApi.deleteTodo.mockResolvedValue({ message: 'Todo removed successfully' })

    render(<TodoItem todo={mockTodo} />, { preloadedState: defaultState })

    await user.click(screen.getByRole('button', { name: /delete test todo/i }))

    expect(confirmSpy).toHaveBeenCalledWith('Are you sure you want to delete this todo?')
  })

  it('should delete todo when confirmed', async () => {
    const user = userEvent.setup()
    mockApi.deleteTodo.mockResolvedValue({ message: 'Todo removed successfully' })

    const { store } = render(<TodoItem todo={mockTodo} />, { preloadedState: defaultState })

    await user.click(screen.getByRole('button', { name: /delete test todo/i }))

    await waitFor(() => {
      expect(mockApi.deleteTodo).toHaveBeenCalledWith(mockTodo.id)
    })

    await waitFor(() => {
      const state = store.getState()
      expect(state.todos.todos).toHaveLength(0)
    })
  })

  it('should not delete todo when confirmation is cancelled', async () => {
    const user = userEvent.setup()
    jest.spyOn(window, 'confirm').mockImplementation(() => false)

    const { store } = render(<TodoItem todo={mockTodo} />, { preloadedState: defaultState })

    await user.click(screen.getByRole('button', { name: /delete test todo/i }))

    expect(mockApi.deleteTodo).not.toHaveBeenCalled()
    expect(store.getState().todos.todos).toHaveLength(1)
  })

  it('should display error when delete fails', async () => {
    const user = userEvent.setup()
    mockApi.deleteTodo.mockRejectedValue(new Error('Network error'))

    const { store } = render(<TodoItem todo={mockTodo} />, { preloadedState: defaultState })

    await user.click(screen.getByRole('button', { name: /delete test todo/i }))

    await waitFor(() => {
      const state = store.getState()
      expect(state.todos.error).toBe('Failed to delete todo.')
    })
  })

  it('should show "Deleting..." text while delete is in progress', async () => {
    const user = userEvent.setup()
    let resolveDelete: (value: { message: string }) => void
    mockApi.deleteTodo.mockImplementation(() => new Promise((resolve) => {
      resolveDelete = resolve
    }))

    render(<TodoItem todo={mockTodo} />, { preloadedState: defaultState })

    await user.click(screen.getByRole('button', { name: /delete test todo/i }))

    await waitFor(() => {
      expect(screen.getByText('Deleting…')).toBeInTheDocument()
    })

    // Resolve the promise and wait for the component to update
    await act(async () => {
      resolveDelete!({ message: 'Todo removed successfully' })
    })
  })
})
