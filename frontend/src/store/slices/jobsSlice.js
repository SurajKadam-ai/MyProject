import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { jobsAPI } from '../../services/api'

const initialState = {
  jobs: [],
  currentJob: null,
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  },
  filters: {
    status: '',
    department: '',
    search: '',
  },
}

export const fetchJobs = createAsyncThunk(
  'jobs/fetchJobs',
  async (params, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.getJobs(params)
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch jobs')
    }
  }
)

export const fetchJobById = createAsyncThunk(
  'jobs/fetchJobById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.getJob(id)
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch job')
    }
  }
)

export const createJob = createAsyncThunk(
  'jobs/createJob',
  async (jobData, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.createJob(jobData)
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create job')
    }
  }
)

export const updateJob = createAsyncThunk(
  'jobs/updateJob',
  async ({ id, jobData }, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.updateJob(id, jobData)
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update job')
    }
  }
)

export const deleteJob = createAsyncThunk(
  'jobs/deleteJob',
  async (id, { rejectWithValue }) => {
    try {
      await jobsAPI.deleteJob(id)
      return id
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete job')
    }
  }
)

export const duplicateJob = createAsyncThunk(
  'jobs/duplicateJob',
  async (id, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.getJob(id)
      const originalJob = response.data.data

      // Create a new job with modified data for duplication
      const duplicateData = {
        ...originalJob,
        jobTitle: `${originalJob.jobTitle} (Copy)`,
        requisitionStatus: 'Draft',
        requisitionDate: new Date().toISOString().split('T')[0]
      }

      // Remove the ID so a new one is generated
      delete duplicateData.id
      delete duplicateData.createdAt
      delete duplicateData.updatedAt

      const createResponse = await jobsAPI.createJob(duplicateData)
      return createResponse.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to duplicate job')
    }
  }
)

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearCurrentJob: (state) => {
      state.currentJob = null
    },
    setPagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Jobs
      .addCase(fetchJobs.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        state.loading = false
        state.jobs = action.payload.jobs
        state.pagination = action.payload.pagination
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch Job by ID
      .addCase(fetchJobById.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchJobById.fulfilled, (state, action) => {
        state.loading = false
        state.currentJob = action.payload
      })
      .addCase(fetchJobById.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Create Job
      .addCase(createJob.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createJob.fulfilled, (state, action) => {
        state.loading = false
        state.jobs.unshift(action.payload)
      })
      .addCase(createJob.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Update Job
      .addCase(updateJob.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateJob.fulfilled, (state, action) => {
        state.loading = false
        const index = state.jobs.findIndex(job => job.id === action.payload.id)
        if (index !== -1) {
          state.jobs[index] = action.payload
        }
        if (state.currentJob?.id === action.payload.id) {
          state.currentJob = action.payload
        }
      })
      .addCase(updateJob.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Delete Job
      .addCase(deleteJob.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deleteJob.fulfilled, (state, action) => {
        state.loading = false
        state.jobs = state.jobs.filter(job => job.id !== action.payload)
        if (state.currentJob?.id === action.payload) {
          state.currentJob = null
        }
      })
      .addCase(deleteJob.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Duplicate Job
      .addCase(duplicateJob.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(duplicateJob.fulfilled, (state, action) => {
        state.loading = false
        state.jobs.unshift(action.payload)
      })
      .addCase(duplicateJob.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { clearError, setFilters, clearCurrentJob, setPagination } = jobsSlice.actions
export default jobsSlice.reducer