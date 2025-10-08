import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { interviewsAPI } from '@/services/api'

const initialState = {
  interviews: [],
  currentInterview: null,
  loading: false,
  error: null,
}

export const fetchInterviews = createAsyncThunk(
  'interviews/fetchInterviews',
  async (params, { rejectWithValue }) => {
    try {
      const response = await interviewsAPI.getInterviews(params)
      // Extract the nested data property from {success: true, data: [...]}
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch interviews')
    }
  }
)

export const fetchInterviewById = createAsyncThunk(
  'interviews/fetchInterviewById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await interviewsAPI.getInterview(id)
      // Extract the nested data property from {success: true, data: {...}}
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch interview')
    }
  }
)

export const createInterview = createAsyncThunk(
  'interviews/createInterview',
  async (interviewData, { rejectWithValue }) => {
    try {
      const response = await interviewsAPI.createInterview(interviewData)
      // Extract the nested data property from {success: true, data: {...}}
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create interview')
    }
  }
)

export const addFeedback = createAsyncThunk(
  'interviews/addFeedback',
  async ({ id, feedback }, { rejectWithValue }) => {
    try {
      const response = await interviewsAPI.addFeedback(id, feedback)
      // Extract the nested data property from {success: true, data: {...}}
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add feedback')
    }
  }
)

const interviewsSlice = createSlice({
  name: 'interviews',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearCurrentInterview: (state) => {
      state.currentInterview = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInterviews.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchInterviews.fulfilled, (state, action) => {
        state.loading = false
        state.interviews = action.payload
      })
      .addCase(fetchInterviews.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchInterviewById.fulfilled, (state, action) => {
        state.currentInterview = action.payload
      })
      .addCase(createInterview.fulfilled, (state, action) => {
        state.interviews.unshift(action.payload)
      })
      .addCase(addFeedback.fulfilled, (state, action) => {
        const index = state.interviews.findIndex(interview => interview.id === action.payload.id)
        if (index !== -1) {
          state.interviews[index] = action.payload
        }
        if (state.currentInterview?.id === action.payload.id) {
          state.currentInterview = action.payload
        }
      })
  },
})

export const { clearError, clearCurrentInterview } = interviewsSlice.actions
export default interviewsSlice.reducer