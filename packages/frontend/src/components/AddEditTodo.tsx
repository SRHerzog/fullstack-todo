import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import { selectCategories } from '../store/categorySlice'

interface AddEditTodoFormProps {
  initialValues?: {
    title: string
    category: string
    description: string
    dueDate: number
  }
  onClose: () => void
  onSubmit: (
    title: string,
    category: string,
    description: string,
    dueDate: number
  ) => Promise<void>
}

export default function AddEditTodoForm({ initialValues, onClose, onSubmit }: AddEditTodoFormProps) {
  const [title, setTitle] = useState(initialValues?.title || '')
  const [description, setDescription] = useState(initialValues?.description || '')
  const [category, setCategory] = useState(initialValues?.category || '')
  const [dueDate, setDueDate] = useState(initialValues?.dueDate || 0)
  const [loading, setLoading] = useState(false)
  const categories = useSelector(selectCategories)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    await onSubmit(title, category, description, dueDate)
    setLoading(false)
  }

  return (
    <form className="flex flex-wrap items-center gap-2 mb-4">
      <input
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="px-3 py-1.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <input
        type="text"
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="px-3 py-1.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="px-3 py-1.5 border border-gray-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">Select a category</option>
        {categories.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>
      <input
        type="date"
        value={dueDate ? new Date(dueDate).toISOString().slice(0, 10) : ''}
        onChange={(e) => setDueDate(e.target.value ? new Date(e.target.value).getTime() : 0)}
        className="px-3 py-1.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button
        type="button"
        disabled={loading}
        className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={handleSubmit}
      >
        {loading ? 'Processing…' : 'Submit'}
      </button>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-1.5 bg-gray-500 hover:bg-gray-600 text-white font-medium rounded"
        >
          Cancel
        </button>
      )}
    </form>
  )
}
