import { useDispatch, useSelector } from "react-redux";
import { selectError, clearError } from "../store/todoSlice";

export default function ErrorMessage() {
  const dispatch = useDispatch()
  const error = useSelector(selectError)
  if (!error) return null

  return (
    <div className="flex items-center justify-between gap-4 p-4 mt-8 bg-red-100 border border-red-400 text-red-700 rounded">
      <p>{error}</p>
      <button
        onClick={() => dispatch(clearError())}
        className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded"
      >
        Dismiss
      </button>
    </div>
  )
}
