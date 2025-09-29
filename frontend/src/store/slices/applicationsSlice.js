import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { applicationsAPI } from '@/services/api'

const initialState = {
  applications: [],
  currentApplication: null,
  pipeline: null,
  loading: false,
  error: null,
  pagination: { page: 1, limit: 10, total: 0, pages: 0 },
}

export const fetchApplications = createAsyncThunk(
  'applications/fetchApplications',
  async (params, { rejectWithValue }) => {
    try {
      const response = await applicationsAPI.getApplications(params)
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch applications')
    }
  }
)

export const fetchApplicationById = createAsyncThunk(
  'applications/fetchApplicationById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await applicationsAPI.getApplication(id)
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch application')
    }
  }
)

export const createApplication = createAsyncThunk(
  'applications/createApplication',
  async (applicationData, { rejectWithValue }) => {
    try {
      const response = await applicationsAPI.createApplication(applicationData)
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create application')
    }
  }
)

export const updateApplicationStatus = createAsyncThunk(
  'applications/updateStatus',
  async ({ id, statusData }, { rejectWithValue }) => {
    try {
      const response = await applicationsAPI.updateApplicationStatus(id, statusData)
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update status')
    }
  }
)

export const fetchJobPipeline = createAsyncThunk(
  'applications/fetchJobPipeline',
  async (jobId, { rejectWithValue }) => {
    try {
      const response = await applicationsAPI.getJobPipeline(jobId)
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch pipeline')
    }
  }
)

export const addApplicationNote = createAsyncThunk(
  'applications/addNote',
  async ({ id, noteData }, { rejectWithValue }) => {
    try {
      const response = await applicationsAPI.addNote(id, noteData)
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add note')
    }
  }
)

export const setApplicationRating = createAsyncThunk(
  'applications/setRating',
  async ({ id, rating }, { rejectWithValue }) => {
    try {
      const response = await applicationsAPI.setRating(id, rating)
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to set rating')
    }
  }
)

const applicationsSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearCurrentApplication: (state) => {
      state.currentApplication = null
    },
    clearPipeline: (state) => {
      state.pipeline = null
    },
    setPagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchApplications.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchApplications.fulfilled, (state, action) => {
        state.loading = false
        state.applications = action.payload.applications
        state.pagination = action.payload.pagination
      })
      .addCase(fetchApplications.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchApplicationById.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchApplicationById.fulfilled, (state, action) => {
        state.loading = false
        state.currentApplication = action.payload
      })
      .addCase(fetchApplicationById.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(createApplication.fulfilled, (state, action) => {
        state.applications.unshift(action.payload)
      })
      .addCase(updateApplicationStatus.fulfilled, (state, action) => {
        const index = state.applications.findIndex(app => app.id === action.payload.id)
        if (index !== -1) {
          state.applications[index] = action.payload
        }
        if (state.currentApplication?.id === action.payload.id) {
          state.currentApplication = action.payload
        }
      })
      .addCase(fetchJobPipeline.fulfilled, (state, action) => {
        state.pipeline = action.payload
      })
      .addCase(addApplicationNote.fulfilled, (state, action) => {
        const index = state.applications.findIndex(app => app.id === action.payload.id)
        if (index !== -1) {
          state.applications[index] = action.payload
        }
        if (state.currentApplication?.id === action.payload.id) {
          state.currentApplication = action.payload
        }
      })
      .addCase(setApplicationRating.fulfilled, (state, action) => {
        const index = state.applications.findIndex(app => app.id === action.payload.id)
        if (index !== -1) {
          state.applications[index] = action.payload
        }
        if (state.currentApplication?.id === action.payload.id) {
          state.currentApplication = action.payload
        }
      })
  },
})

export const { clearError, clearCurrentApplication, clearPipeline, setPagination } = applicationsSlice.actions
export default applicationsSlice.reducer