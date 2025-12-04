import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from './'

interface CategoryState {
  categories: string[]
}

const initialState: CategoryState = {
  categories: [],
}

export const categorySlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    initialLoadCategories: (state, action: PayloadAction<string[]>) => {
      state.categories = action.payload
    },
    addCategory: (state, action: PayloadAction<string>) => {
      state.categories.push(action.payload)
    },
    removeCategory: (state, action: PayloadAction<string>) => {
      state.categories = state.categories.filter((category: string) => category !== action.payload)
    },
  },
})

export const { initialLoadCategories, addCategory, removeCategory } = categorySlice.actions
export const selectCategories = (state: RootState) => state.categories.categories

export default categorySlice.reducer
