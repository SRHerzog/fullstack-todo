import { useDispatch, useSelector } from 'react-redux'
import { setFilter, selectCurrentFilter, selectSortBy, setSortBy } from '../store/todoSlice'
import type { FilterType, SortType } from '../store/todoSlice'

export default function TodoFilters() {
  const dispatch = useDispatch()
  const currentFilter = useSelector(selectCurrentFilter)
  const sortBy = useSelector(selectSortBy)

  return (
    <div className="flex gap-6 mb-4">
      <div className="flex items-center gap-2">
        <label htmlFor="filter" className="font-medium text-gray-700">Filter:</label>
        <select
          id="filter"
          value={currentFilter}
          onChange={(e) => dispatch(setFilter(e.target.value as FilterType))}
          className="px-3 py-1.5 border border-gray-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">all</option>
          <option value="incomplete">incomplete</option>
          <option value="complete">complete</option>
        </select>
      </div>
      <div className="flex items-center gap-2">
        <label htmlFor="sort" className="font-medium text-gray-700">Sort by:</label>
        <select
          id="sort"
          value={sortBy}
          onChange={(e) => dispatch(setSortBy(e.target.value as SortType))}
          className="px-3 py-1.5 border border-gray-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="createdAt">Created At</option>
          <option value="dueDate">Due Date</option>
        </select>
      </div>
    </div>
  )
}
