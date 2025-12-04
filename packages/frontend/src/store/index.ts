import { configureStore } from '@reduxjs/toolkit'
import categories from './categorySlice'
import todos from './todoSlice'

export const store = configureStore({
  reducer: {
    categories,
    todos,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
