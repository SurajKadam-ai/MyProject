import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { reportsAPI } from '../../services/api'

const initialState = {
  dashboardStats: null,
  hiringFunnel: null,
  loading: false,
  error: null,
}

export const fetchDashboardStats = createAsyncThunk(
  'reports/fetchDashboardStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await reportsAPI.getDashboardStats()
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch dashboard stats')
    }
  }
)

export const fetchHiringFunnel = createAsyncThunk(
  'reports/fetchHiringFunnel',
  async (params, { rejectWithValue }) => {
    try {
      const response = await reportsAPI.getHiringFunnel(params)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch hiring funnel')
    }
  }
)

const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.loading = false
        state.dashboardStats = action.payload
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchHiringFunnel.fulfilled, (state, action) => {
        state.hiringFunnel = action.payload
      })
  },
})

export const { clearError } = reportsSlice.actions
export default reportsSlice.reducer