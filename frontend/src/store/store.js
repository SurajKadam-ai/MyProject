import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import jobsReducer from './slices/jobsSlice'
import candidatesReducer from './slices/candidatesSlice'
import applicationsReducer from './slices/applicationsSlice'
import interviewsReducer from './slices/interviewsSlice'
import reportsReducer from './slices/reportsSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    jobs: jobsReducer,
    candidates: candidatesReducer,
    applications: applicationsReducer,
    interviews: interviewsReducer,
    reports: reportsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
})

// TypeScript types would be defined in a .ts file
// export type RootState = ReturnType<typeof store.getState>
// export type AppDispatch = typeof store.dispatch