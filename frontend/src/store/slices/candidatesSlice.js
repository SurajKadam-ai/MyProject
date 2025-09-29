import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { candidatesAPI } from '@/services/api'

const initialState = {
  candidates: [],
  currentCandidate: null,
  loading: false,
  error: null,
  pagination: { page: 1, limit: 10, total: 0, pages: 0 },
  filters: { search: '', skills: '', status: '' },
}

export const fetchCandidates = createAsyncThunk(
  'candidates/fetchCandidates',
  async (params, { rejectWithValue }) => {
    try {
      const response = await candidatesAPI.getCandidates(params)
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch candidates')
    }
  }
)

export const fetchCandidateById = createAsyncThunk(
  'candidates/fetchCandidateById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await candidatesAPI.getCandidate(id)
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch candidate')
    }
  }
)

export const createCandidate = createAsyncThunk(
  'candidates/createCandidate',
  async (candidateData, { rejectWithValue }) => {
    try {
      const response = await candidatesAPI.createCandidate(candidateData)
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create candidate')
    }
  }
)

export const updateCandidate = createAsyncThunk(
  'candidates/updateCandidate',
  async ({ id, candidateData }, { rejectWithValue }) => {
    try {
      const response = await candidatesAPI.updateCandidate(id, candidateData)
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update candidate')
    }
  }
)

export const deleteCandidate = createAsyncThunk(
  'candidates/deleteCandidate',
  async ({ id, cascade = false }, { rejectWithValue }) => {
    try {
      const response = await candidatesAPI.deleteCandidate(id, cascade)
      return { id, message: response.data.message, deletedApplications: response.data.data?.deletedApplications || 0 }
    } catch (error) {
      // Return detailed error data for cascade delete handling
      return rejectWithValue({
        message: error.response?.data?.message || 'Failed to delete candidate',
        data: error.response?.data?.data || null
      })
    }
  }
)

const candidatesSlice = createSlice({
  name: 'candidates',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearCurrentCandidate: (state) => {
      state.currentCandidate = null
    },
    setPagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCandidates.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchCandidates.fulfilled, (state, action) => {
        state.loading = false
        state.candidates = action.payload.candidates
        state.pagination = action.payload.pagination
      })
      .addCase(fetchCandidates.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchCandidateById.fulfilled, (state, action) => {
        state.currentCandidate = action.payload
      })
      .addCase(createCandidate.fulfilled, (state, action) => {
        state.candidates.unshift(action.payload)
      })
      .addCase(updateCandidate.fulfilled, (state, action) => {
        const index = state.candidates.findIndex(c => c.id === action.payload.id)
        if (index !== -1) {
          state.candidates[index] = action.payload
        }
        if (state.currentCandidate?.id === action.payload.id) {
          state.currentCandidate = action.payload
        }
      })
      .addCase(deleteCandidate.fulfilled, (state, action) => {
        state.candidates = state.candidates.filter(c => c.id !== action.payload)
        if (state.currentCandidate?.id === action.payload) {
          state.currentCandidate = null
        }
      })
  },
})

export const { clearError, setFilters, clearCurrentCandidate, setPagination } = candidatesSlice.actions
export default candidatesSlice.reducer