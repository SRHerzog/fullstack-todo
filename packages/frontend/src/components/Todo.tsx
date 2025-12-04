import { useCallback, useState } from 'react'
import { useDispatch } from 'react-redux'
import { toggleCompletion, displayError, edit, remove } from '../store/todoSlice'
import type { Todo } from '../store/todoSlice'
import { updateTodo, deleteTodo } from '../api'
import AddEditTodoForm from './AddEditTodo'

interface Props {
  todo: Todo
}

export default function TodoItem({ todo }: Props) {
  const dispatch = useDispatch()
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [editing, setEditing] = useState(false)

  const handleToggle = useCallback(async () => {
    setLoading((prev) => {
      if (prev) return prev
      updateTodo(todo.id, {
        ...todo,
        complete: !todo.complete,
      })
        .then(() => dispatch(toggleCompletion(todo.id)))
        .catch(() => {
          dispatch(displayError('Failed to toggle todo completion.'))
        })
        .finally(() => setLoading(false))
      return true
    })
  }, [todo, dispatch])

  const handleEditSubmit = useCallback(async (
    title: string,
    category: string,
    description: string,
    dueDate: number
  ) => {
    setLoading(true)
    try {
      await updateTodo(todo.id, {
        ...todo,
        title,
        category,
        description,
        dueDate,
      })
      dispatch(edit({ ...todo, title, category, description, dueDate }))
      setEditing(false)
    } catch {
      dispatch(displayError('Failed to edit todo.'))
    } finally {
      setLoading(false)
    }
  }, [todo, dispatch])

  const handleDelete = useCallback(async () => {
    const confirmed = window.confirm('Are you sure you want to delete this todo?')
    if (!confirmed) return
    setDeleting(true)
    try {
      await deleteTodo(todo.id)
      dispatch(remove(todo.id))
    } catch {
      dispatch(displayError('Failed to delete todo.'))
    } finally {
      setDeleting(false)
    }
  }, [todo, dispatch])

  return (
    <li
      role="button"
      aria-pressed={todo.complete}
      className={`flex items-center gap-2 px-3 py-2 select-none rounded hover:bg-gray-100 ${
        loading || deleting ? 'cursor-wait opacity-60' : 'cursor-pointer'
      }`}
    >
      {!editing && (
        <>
          <input type="checkbox"
            checked={todo.complete}
            readOnly
            className="cursor-pointer w-4 h-4"
            onClick={handleToggle}
          />
          <div className="flex flex-col items-start">
            <p className={todo.complete ? 'line-through text-gray-500' : ''}>{todo.title}</p>
            <p className="text-gray-400 text-sm">{todo.description}</p>
          </div>
          <span className="text-gray-400 text-sm ml-2">{new Date(todo.dueDate).toLocaleDateString()}</span>
          <div className="ml-auto flex">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setEditing(true);
              }}
              disabled={loading || deleting}
              aria-label={`Edit ${todo.title}`}
              className="mr-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Edit
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                void handleDelete();
              }}
              disabled={loading || deleting}
              aria-label={`Delete ${todo.title}`}
              className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </>
      )}
      {editing && (
        <AddEditTodoForm
          initialValues={todo}
          onClose={() => setEditing(false)}
          onSubmit={handleEditSubmit}
        />
      )}
    </li>
  );
}
