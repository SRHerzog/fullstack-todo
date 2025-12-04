import categoryReducer, {
  initialLoadCategories,
  addCategory,
  removeCategory,
  selectCategories,
} from './categorySlice'

describe('categorySlice', () => {
  const initialState = {
    categories: [],
  }

  describe('reducers', () => {
    it('should return initial state', () => {
      expect(categoryReducer(undefined, { type: 'unknown' })).toEqual(initialState)
    })

    it('should load categories with initialLoadCategories', () => {
      const categories = ['Work', 'Personal', 'Shopping']
      const state = categoryReducer(initialState, initialLoadCategories(categories))
      expect(state.categories).toEqual(['Work', 'Personal', 'Shopping'])
    })

    it('should add a category', () => {
      const state = categoryReducer(initialState, addCategory('Work'))
      expect(state.categories).toEqual(['Work'])
    })

    it('should add multiple categories', () => {
      let state = categoryReducer(initialState, addCategory('Work'))
      state = categoryReducer(state, addCategory('Personal'))
      expect(state.categories).toEqual(['Work', 'Personal'])
    })

    it('should remove a category', () => {
      const stateWithCategories = {
        categories: ['Work', 'Personal'],
      }
      const state = categoryReducer(stateWithCategories, removeCategory('Work'))
      expect(state.categories).toEqual(['Personal'])
    })

    it('should not affect state when removing non-existent category', () => {
      const stateWithCategories = {
        categories: ['Work', 'Personal'],
      }
      const state = categoryReducer(stateWithCategories, removeCategory('Shopping'))
      expect(state.categories).toEqual(['Work', 'Personal'])
    })
  })

  describe('selectors', () => {
    it('selectCategories should return categories', () => {
      const rootState = {
        todos: {
          todos: [],
          currentFilter: 'all' as const,
          error: null,
          sortBy: 'createdAt' as const,
        },
        categories: {
          categories: ['Work', 'Personal'],
        },
      }
      expect(selectCategories(rootState)).toEqual(['Work', 'Personal'])
    })
  })
})
