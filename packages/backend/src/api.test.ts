import request from 'supertest'
import { app } from './index'
import { resetTodos } from './data/todo'
import { resetCategories } from './data/category'

describe('API endpoints', () => {
  beforeEach(() => {
    resetTodos()
    resetCategories()
  })

  describe('GET /todos', () => {
    it('should return empty array initially', async () => {
      const res = await request(app).get('/todos')
      expect(res.status).toBe(200)
      expect(res.body).toEqual({ todos: [] })
    })

    it('should return todos after adding them', async () => {
      await request(app)
        .post('/todos')
        .send({ title: 'Test Todo' })

      const res = await request(app).get('/todos')
      expect(res.status).toBe(200)
      expect(res.body.todos).toHaveLength(1)
      expect(res.body.todos[0].title).toBe('Test Todo')
    })
  })

  describe('POST /todos', () => {
    it('should create a new todo', async () => {
      const res = await request(app)
        .post('/todos')
        .send({ title: 'New Todo', category: 'Work' })

      expect(res.status).toBe(201)
      expect(res.body.message).toBe('Todo added successfully')
      expect(res.body.todo.title).toBe('New Todo')
      expect(res.body.todo.category).toBe('Work')
    })

    it('should return 400 for past due date', async () => {
      const pastDate = Date.now() - 2 * 86400000
      const res = await request(app)
        .post('/todos')
        .send({ title: 'Past Todo', dueDate: pastDate })

      expect(res.status).toBe(400)
      expect(res.body.message).toBe('Due date cannot be in the past.')
    })
  })

  describe('PUT /todos/:id', () => {
    it('should update an existing todo', async () => {
      const createRes = await request(app)
        .post('/todos')
        .send({ title: 'Original' })

      const todoId = createRes.body.todo.id

      const res = await request(app)
        .put(`/todos/${todoId}`)
        .send({ title: 'Updated', complete: true })

      expect(res.status).toBe(200)
      expect(res.body.message).toBe('Todo updated successfully')

      const getRes = await request(app).get('/todos')
      expect(getRes.body.todos[0].title).toBe('Updated')
      expect(getRes.body.todos[0].complete).toBe(true)
    })

    it('should return 400 for non-existent todo', async () => {
      const res = await request(app)
        .put('/todos/99999')
        .send({ title: 'Updated' })

      expect(res.status).toBe(400)
      expect(res.body.message).toBe('Todo not found.')
    })
  })

  describe('DELETE /todos/:id', () => {
    it('should delete an existing todo', async () => {
      const createRes = await request(app)
        .post('/todos')
        .send({ title: 'To Delete' })

      const todoId = createRes.body.todo.id

      const res = await request(app).delete(`/todos/${todoId}`)
      expect(res.status).toBe(200)
      expect(res.body.message).toBe('Todo removed successfully')

      const getRes = await request(app).get('/todos')
      expect(getRes.body.todos).toHaveLength(0)
    })

    it('should return 400 for non-existent todo', async () => {
      const res = await request(app).delete('/todos/99999')
      expect(res.status).toBe(400)
      expect(res.body.message).toBe('Todo not found.')
    })
  })

  describe('GET /categories', () => {
    it('should return empty array initially', async () => {
      const res = await request(app).get('/categories')
      expect(res.status).toBe(200)
      expect(res.body).toEqual({ categories: [] })
    })
  })

  describe('POST /categories', () => {
    it('should create a new category', async () => {
      const res = await request(app)
        .post('/categories')
        .send({ category: 'Work' })

      expect(res.status).toBe(201)
      expect(res.body.message).toBe('Category added successfully')

      const getRes = await request(app).get('/categories')
      expect(getRes.body.categories).toEqual(['Work'])
    })

    it('should return 400 for duplicate category', async () => {
      await request(app).post('/categories').send({ category: 'Work' })

      const res = await request(app)
        .post('/categories')
        .send({ category: 'Work' })

      expect(res.status).toBe(400)
      expect(res.body.message).toBe('Category already exists.')
    })
  })

  describe('DELETE /categories/:category', () => {
    it('should delete a category and its todos', async () => {
      await request(app).post('/categories').send({ category: 'Work' })
      await request(app).post('/todos').send({ title: 'Work Todo', category: 'Work' })
      await request(app).post('/todos').send({ title: 'Personal Todo', category: 'Personal' })

      const res = await request(app).delete('/categories/Work')
      expect(res.status).toBe(200)
      expect(res.body.message).toBe('Category removed successfully')

      const catRes = await request(app).get('/categories')
      expect(catRes.body.categories).toEqual([])

      const todoRes = await request(app).get('/todos')
      expect(todoRes.body.todos).toHaveLength(1)
      expect(todoRes.body.todos[0].category).toBe('Personal')
    })

    it('should return 400 for non-existent category', async () => {
      const res = await request(app).delete('/categories/NonExistent')
      expect(res.status).toBe(400)
      expect(res.body.message).toBe('Category not found.')
    })
  })
})
