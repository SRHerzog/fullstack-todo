import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { displayError, selectTodosGroupedAndSorted, removeTodosByCategory, add, initialLoadTodos } from '../store/todoSlice'
import TodoItem from './Todo'
import { createTodo, createCategory, deleteCategory, fetchTodos, fetchCategories } from '../api'
import { addCategory, removeCategory, initialLoadCategories, selectCategories } from '../store/categorySlice'
import AddEditTodoForm from './AddEditTodo'

export default function TodoList() {
  const dispatch = useDispatch()
  const todosGrouped = useSelector(selectTodosGroupedAndSorted)
  const categories = useSelector(selectCategories)
  const [newCategory, setNewCategory] = useState('')
  const [addingTodo, setAddingTodo] = useState(false)

  const emptyCategories = categories.filter((category) => !(category in todosGrouped))

  const allCategories = Array.from(new Set([...Object.keys(todosGrouped), ...emptyCategories]))

  useEffect(() => {
    const loadData = async () => {
      try {
        const { todos } = await fetchTodos()
        const { categories } = await fetchCategories()
        dispatch(initialLoadTodos(todos))
        dispatch(initialLoadCategories(categories))
      } catch (err) {
        dispatch(displayError(`Failed to load data. ${err instanceof Error ? err.message : ''}`))
      }
    }
    loadData()
  }, [dispatch])

  const handleAddTodo = async (
    title: string,
    category: string,
    description: string,
    dueDate: number
  ) => {
    try {
      const { todo: newTodo } = await createTodo({ title, category, description, dueDate })
      dispatch(add(newTodo))
      setAddingTodo(false)
    } catch (err) {
      dispatch(displayError(`Failed to add todo. ${err instanceof Error ? err.message : ''}`))
    }
  }

  const handleAddCategory = async () => {
    try {
      await createCategory(newCategory)
      setNewCategory('')
      dispatch(addCategory(newCategory))
    } catch (err) {
      dispatch(displayError(`Failed to add category. ${err instanceof Error ? err.message : ''}`))
    }
  }

  const handleDeleteCategory = async (category: string) => {
    const confirmed = window.confirm(`Are you sure you want to delete the category "${category}"? This will also delete all todos in this category.`)
    if (!confirmed) return
    try {
      await deleteCategory(category)
      dispatch(removeCategory(category))
      dispatch(removeTodosByCategory(category))
    } catch (err) {
      dispatch(displayError(`Failed to delete category. ${err instanceof Error ? err.message : ''}`))
    }
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center justify-around w-full flex-wrap gap-4">
        {allCategories.map((category) => (
          <div key={category} className="bg-white rounded-lg shadow p-4 min-w-md mr-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-gray-800">{category || "Uncategorized"}</h2>
              {!!category && (
                <button
                  onClick={() => handleDeleteCategory(category)}
                  className="px-3 py-1 text-sm bg-red-500 hover:bg-red-600 text-white font-medium rounded"
                >
                  Delete category
                </button>
              )}
            </div>
            <ul className="space-y-1">
              {(todosGrouped[category] || []).map((todo) => (
                <TodoItem key={todo.id} todo={todo} />
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="pt-4 border-t border-gray-200">
        {addingTodo ? (
          <AddEditTodoForm
            onClose={() => setAddingTodo(false)}
            onSubmit={handleAddTodo}
          />
        ) : (
          <button
            onClick={() => setAddingTodo(true)}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded"
          >
            Add Todo
          </button>
        )}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="text"
          placeholder="New category"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          className="px-3 py-1.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          disabled={!newCategory}
          onClick={handleAddCategory}
          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Add Category
        </button>
      </div>
    </div>
  )
}
