import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '../test-utils'
import ErrorMessage from './ErrorMessage'

describe('ErrorMessage', () => {
  it('should not render when there is no error', () => {
    render(<ErrorMessage />)
    expect(screen.queryByRole('button', { name: /dismiss/i })).not.toBeInTheDocument()
  })

  it('should render error message when error exists', () => {
    render(<ErrorMessage />, {
      preloadedState: {
        todos: {
          todos: [],
          currentFilter: 'all',
          error: 'Something went wrong',
          sortBy: 'createdAt',
        },
        categories: { categories: [] },
      },
    })
    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /dismiss/i })).toBeInTheDocument()
  })

  it('should clear error when dismiss button is clicked', async () => {
    const user = userEvent.setup()
    const { store } = render(<ErrorMessage />, {
      preloadedState: {
        todos: {
          todos: [],
          currentFilter: 'all',
          error: 'Test error',
          sortBy: 'createdAt',
        },
        categories: { categories: [] },
      },
    })

    await user.click(screen.getByRole('button', { name: /dismiss/i }))
    expect(store.getState().todos.error).toBeNull()
  })
})
