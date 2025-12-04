import './App.css'
import TodoList from './components/TodoList'
import TodoFilters from './components/Filters'
import ErrorMessage from './components/ErrorMessage'
import { Provider } from 'react-redux'
import { store } from './store'

function App() {
  return (
    <Provider store={store}>
      <h1 className="text-xl my-12">Todo App</h1>
        <TodoFilters />
        <TodoList />
        <ErrorMessage />
    </Provider>
  )
}

export default App
