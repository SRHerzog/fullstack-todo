import { Router, Request, Response } from 'express'
import { getTodos, addTodo, removeTodo, removeTodosByCategory, updateTodo } from '../data/todo'
import { getCategories, addCategory, removeCategory } from '../data/category'

const router = Router()

// Todo routes
router.get('/todos', (req: Request, res: Response) => {
  res.json({ todos: getTodos() })
})

router.post('/todos', (req: Request, res: Response) => {
  const todo = req.body
  try {
    const newTodo = addTodo(todo)
    res.status(201).json({ message: 'Todo added successfully', todo: newTodo })
  } catch (error: unknown) {
    res.status(400).json({ message: error instanceof Error ? error.message : 'Unknown error' })
  }
})

router.put('/todos/:id', (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10)
  const updatedTodo = req.body
  try {
    updateTodo(id, updatedTodo)
    res.json({ message: 'Todo updated successfully' })
  } catch (error: unknown) {
    res.status(400).json({ message: error instanceof Error ? error.message : 'Unknown error' })
  }
})

router.delete('/todos/:id', (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10)
  try {
    removeTodo(id)
    res.json({ message: 'Todo removed successfully' })
  } catch (error: unknown) {
    res.status(400).json({ message: error instanceof Error ? error.message : 'Unknown error' })
  }
})

// Category routes
router.get('/categories', (req: Request, res: Response) => {
  res.json({ categories: getCategories() })
})

router.post('/categories', (req: Request, res: Response) => {
  const category = req.body.category
  try {
    addCategory(category)
    res.status(201).json({ message: 'Category added successfully' })
  } catch (error: unknown) {
    res.status(400).json({ message: error instanceof Error ? error.message : 'Unknown error' })
  }
})

router.delete('/categories/:category', (req: Request, res: Response) => {
  const category = req.params.category
  try {
    removeCategory(category)
    removeTodosByCategory(category)
    res.json({ message: 'Category removed successfully' })
  } catch (error: unknown) {
    res.status(400).json({ message: error instanceof Error ? error.message : 'Unknown error' })
  }
})

export default router
