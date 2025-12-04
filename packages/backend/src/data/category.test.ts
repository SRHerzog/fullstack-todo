import {
  getCategories,
  addCategory,
  removeCategory,
  resetCategories,
} from './category'

describe('category data module', () => {
  beforeEach(() => {
    resetCategories()
  })

  describe('getCategories', () => {
    it('should return an empty array initially', () => {
      const categories = getCategories()
      expect(categories).toEqual([])
    })

    it('should return categories after adding them', () => {
      addCategory('Work')
      const categories = getCategories()
      expect(categories).toEqual(['Work'])
    })
  })

  describe('addCategory', () => {
    it('should add a new category', () => {
      addCategory('Work')
      expect(getCategories()).toEqual(['Work'])
    })

    it('should add multiple categories', () => {
      addCategory('Work')
      addCategory('Personal')
      expect(getCategories()).toEqual(['Work', 'Personal'])
    })

    it('should throw error if category already exists', () => {
      addCategory('Work')
      expect(() => addCategory('Work')).toThrow('Category already exists.')
    })
  })

  describe('removeCategory', () => {
    it('should remove an existing category', () => {
      addCategory('Work')
      addCategory('Personal')
      removeCategory('Work')
      expect(getCategories()).toEqual(['Personal'])
    })

    it('should throw error if category not found', () => {
      expect(() => removeCategory('NonExistent')).toThrow('Category not found.')
    })
  })
})
