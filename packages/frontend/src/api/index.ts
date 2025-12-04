import type { Todo } from "../store/todoSlice"

const BASE_URL = 'http://localhost:3000'

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json()
  if (res.status >= 400) {
    throw new Error(data.message)
  }
  return data
}

export function fetchTodos() {
  return fetch(`${BASE_URL}/todos`).then(handleResponse<{ todos: Todo[] }>)
}

export function createTodo(todo: {
  category: string,
  title: string,
  description: string,
  dueDate: number
}) {
  return fetch(`${BASE_URL}/todos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(todo),
  }).then(handleResponse<{ todo: Todo }>)
}

export function deleteTodo(id: number) {
  return fetch(`${BASE_URL}/todos/${id}`, {
    method: 'DELETE',
  }).then(handleResponse<{ message: string }>)
}

export function updateTodo(id: number, todo: {
  category: string
  title: string
  description: string
  dueDate: number
  complete: boolean
}) {
  return fetch(`${BASE_URL}/todos/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(todo),
  }).then(handleResponse<{ message: string }>)
}

export function fetchCategories() {
  return fetch(`${BASE_URL}/categories`).then(handleResponse<{ categories: string[] }>)
}

export function createCategory(category: string) {
  return fetch(`${BASE_URL}/categories`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ category }),
  }).then(handleResponse<{ message: string }>)
}

export function deleteCategory(category: string) {
  return fetch(`${BASE_URL}/categories/${encodeURIComponent(category)}`, {
    method: 'DELETE',
  }).then(handleResponse<{ message: string }>)
}

