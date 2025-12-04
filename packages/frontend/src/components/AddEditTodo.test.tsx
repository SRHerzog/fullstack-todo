import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '../test-utils'
import AddEditTodoForm from './AddEditTodo'

describe('AddEditTodoForm', () => {
  const mockOnClose = jest.fn()
  const mockOnSubmit = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render form with empty fields for new todo', () => {
    render(<AddEditTodoForm onClose={mockOnClose} onSubmit={mockOnSubmit} />, {
      preloadedState: {
        todos: { todos: [], currentFilter: 'all', error: null, sortBy: 'createdAt' },
        categories: { categories: ['Work', 'Personal'] },
      },
    })

    expect(screen.getByPlaceholderText(/title/i)).toHaveValue('')
    expect(screen.getByPlaceholderText(/description/i)).toHaveValue('')
    expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
  })

  it('should render form with initial values for editing', () => {
    const initialValues = {
      title: 'Existing Todo',
      description: 'This is an existing todo item.',
      category: 'Work',
      dueDate: new Date('2025-12-25').getTime(),
    }

    render(
      <AddEditTodoForm
        initialValues={initialValues}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />,
      {
        preloadedState: {
          todos: { todos: [], currentFilter: 'all', error: null, sortBy: 'createdAt' },
          categories: { categories: ['Work', 'Personal'] },
        },
      }
    )

    expect(screen.getByPlaceholderText(/title/i)).toHaveValue('Existing Todo')
    expect(screen.getByPlaceholderText(/description/i)).toHaveValue('This is an existing todo item.')
    expect(screen.getByDisplayValue('2025-12-25')).toBeInTheDocument()
  })

  it('should call onClose when cancel is clicked', async () => {
    const user = userEvent.setup()
    render(<AddEditTodoForm onClose={mockOnClose} onSubmit={mockOnSubmit} />, {
      preloadedState: {
        todos: { todos: [], currentFilter: 'all', error: null, sortBy: 'createdAt' },
        categories: { categories: [] },
      },
    })

    await user.click(screen.getByRole('button', { name: /cancel/i }))
    expect(mockOnClose).toHaveBeenCalled()
  })

  it('should call onSubmit with form values', async () => {
    const user = userEvent.setup()
    mockOnSubmit.mockResolvedValue(undefined)

    render(<AddEditTodoForm onClose={mockOnClose} onSubmit={mockOnSubmit} />, {
      preloadedState: {
        todos: { todos: [], currentFilter: 'all', error: null, sortBy: 'createdAt' },
        categories: { categories: ['Work'] },
      },
    })

    await user.type(screen.getByPlaceholderText(/title/i), 'New Todo')
    await user.type(screen.getByPlaceholderText(/description/i), 'A new description')
    await user.selectOptions(screen.getByRole('combobox'), 'Work')
    await user.click(screen.getByRole('button', { name: /submit/i }))

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith('New Todo', 'Work', 'A new description', expect.any(Number))
    })
  })

  it('should allow editing dueDate', async () => {
    const user = userEvent.setup()
    mockOnSubmit.mockResolvedValue(undefined)

    render(<AddEditTodoForm onClose={mockOnClose} onSubmit={mockOnSubmit} />, {
      preloadedState: {
        todos: { todos: [], currentFilter: 'all', error: null, sortBy: 'createdAt' },
        categories: { categories: ['Work'] },
      },
    })

    await user.type(screen.getByPlaceholderText(/title/i), 'New Todo')
    const dateInput = document.querySelector('input[type="date"]') as HTMLInputElement
    await user.clear(dateInput)
    await user.type(dateInput, '2025-12-31')
    await user.click(screen.getByRole('button', { name: /submit/i }))

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        'New Todo',
        '',
        '',
        new Date('2025-12-31').getTime()
      )
    })
  })

  it('should display category options from store', () => {
    render(<AddEditTodoForm onClose={mockOnClose} onSubmit={mockOnSubmit} />, {
      preloadedState: {
        todos: { todos: [], currentFilter: 'all', error: null, sortBy: 'createdAt' },
        categories: { categories: ['Work', 'Personal', 'Shopping'] },
      },
    })

    const select = screen.getByRole('combobox')
    expect(select).toContainHTML('Work')
    expect(select).toContainHTML('Personal')
    expect(select).toContainHTML('Shopping')
  })
})
