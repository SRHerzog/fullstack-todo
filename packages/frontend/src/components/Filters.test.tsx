import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '../test-utils'
import TodoFilters from './Filters'

describe('TodoFilters', () => {
  it('should render filter and sort dropdowns', () => {
    render(<TodoFilters />)
    expect(screen.getByLabelText(/filter/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/sort by/i)).toBeInTheDocument()
  })

  it('should display current filter value', () => {
    render(<TodoFilters />, {
      preloadedState: {
        todos: {
          todos: [],
          currentFilter: 'complete',
          error: null,
          sortBy: 'createdAt',
        },
        categories: { categories: [] },
      },
    })
    expect(screen.getByLabelText(/filter/i)).toHaveValue('complete')
  })

  it('should update filter when changed', async () => {
    const user = userEvent.setup()
    const { store } = render(<TodoFilters />)

    await user.selectOptions(screen.getByLabelText(/filter/i), 'incomplete')
    expect(store.getState().todos.currentFilter).toBe('incomplete')
  })

  it('should display current sort value', () => {
    render(<TodoFilters />, {
      preloadedState: {
        todos: {
          todos: [],
          currentFilter: 'all',
          error: null,
          sortBy: 'dueDate',
        },
        categories: { categories: [] },
      },
    })
    expect(screen.getByLabelText(/sort by/i)).toHaveValue('dueDate')
  })

  it('should update sort when changed', async () => {
    const user = userEvent.setup()
    const { store } = render(<TodoFilters />)

    await user.selectOptions(screen.getByLabelText(/sort by/i), 'dueDate')
    expect(store.getState().todos.sortBy).toBe('dueDate')
  })
})
