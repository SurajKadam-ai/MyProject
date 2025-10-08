import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    console.log('API Request - Token from localStorage:', token)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
      console.log('API Request - Authorization header set:', config.headers.Authorization)
    } else {
      console.log('API Request - No token found in localStorage')
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Only redirect to login for auth-related endpoints or if no token exists
      const isAuthEndpoint = error.config?.url?.includes('/auth/')
      const hasToken = localStorage.getItem('token')

      if (isAuthEndpoint || !hasToken) {
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
  changePassword: (passwordData) => api.put('/auth/change-password', passwordData),
  logout: () => api.post('/auth/logout'),
}

// Jobs API
export const jobsAPI = {
  getJobs: (params) => api.get('/jobs', { params }),
  getJob: (id) => api.get(`/jobs/${id}`),
  createJob: (jobData) => api.post('/jobs', jobData),
  updateJob: (id, jobData) => api.put(`/jobs/${id}`, jobData),
  deleteJob: (id) => api.delete(`/jobs/${id}`),
  duplicateJob: (id) => api.post(`/jobs/${id}/duplicate`),
  getPublicJobs: (params) => api.get('/jobs/public', { params }),
}

// Job Requisitions API
export const jobRequisitionsAPI = {
  getJobRequisitions: (params) => api.get('/job-requisitions', { params }),
  getJobRequisition: (id) => api.get(`/job-requisitions/${id}`),
  createJobRequisition: (jobData) => api.post('/job-requisitions', jobData),
  updateJobRequisition: (id, jobData) => api.put(`/job-requisitions/${id}`, jobData),
  deleteJobRequisition: (id) => api.delete(`/job-requisitions/${id}`),
  updateJobRequisitionStatus: (id, statusData) => api.put(`/job-requisitions/${id}/status`, statusData),
}

// Candidates API
export const candidatesAPI = {
  getCandidates: (params) => api.get('/candidates', { params }),
  getCandidate: (id) => api.get(`/candidates/${id}`),
  createCandidate: (candidateData) => api.post('/candidates', candidateData),
  updateCandidate: (id, candidateData) => api.put(`/candidates/${id}`, candidateData),
  deleteCandidate: (id, cascade = false) => api.delete(`/candidates/${id}${cascade ? '?cascade=true' : ''}`),
  addTag: (id, tag) => api.post(`/candidates/${id}/tags`, { tag }),
  removeTag: (id, tag) => api.delete(`/candidates/${id}/tags/${tag}`),
  importCandidates: (candidates) => api.post('/candidates/import', { candidates }),
}

// Applications API
export const applicationsAPI = {
  getApplications: (params) => api.get('/applications', { params }),
  getApplication: (id) => api.get(`/applications/${id}`),
  createApplication: (applicationData) => api.post('/applications', applicationData),
  updateApplicationStatus: (id, statusData) => api.put(`/applications/${id}/status`, statusData),
  addNote: (id, noteData) => api.post(`/applications/${id}/notes`, noteData),
  setRating: (id, rating) => api.put(`/applications/${id}/rating`, { rating }),
  getJobPipeline: (jobId) => api.get(`/applications/jobs/${jobId}/pipeline`),

  // Candidate Mapping API
  getMappings: (params) => api.get('/applications/mappings', { params }),
  mapCandidates: (mappingData) => api.post('/applications/map-candidates', mappingData),
  getJobMappings: (jobRequisitionId) => api.get(`/applications/job/${jobRequisitionId}/mappings`),
  deleteMapping: (applicationId) => api.delete(`/applications/mappings/${applicationId}`),
}

// Interviews API
export const interviewsAPI = {
  getInterviews: (params) => api.get('/interviews', { params }),
  getInterview: (id) => api.get(`/interviews/${id}`),
  createInterview: (interviewData) => api.post('/interviews', interviewData),
  updateInterview: (id, interviewData) => api.put(`/interviews/${id}`, interviewData),
  addFeedback: (id, feedback) => api.post(`/interviews/${id}/feedback`, feedback),
  rescheduleInterview: (id, newDate, reason) => api.put(`/interviews/${id}/reschedule`, { newDate, reason }),
}

// Reports API
export const reportsAPI = {
  // Dashboard and Core Stats
  getDashboardStats: () => api.get('/reports/dashboard'),
  getHiringFunnel: (params) => api.get('/reports/hiring-funnel', { params }),
  getInterviewStats: (params) => api.get('/reports/interview-stats', { params }),
  getRecentActivity: (params) => api.get('/reports/recent-activity', { params }),

  // Detailed Reports
  getRecruitmentFunnel: (params) => api.get('/reports/recruitment-funnel', { params }),
  getTimeToHire: (params) => api.get('/reports/time-to-hire', { params }),
  getSourceEffectiveness: (params) => api.get('/reports/source-effectiveness', { params }),
  getRecruiterPerformance: (params) => api.get('/reports/recruiter-performance', { params }),
  getInterviewFeedback: (params) => api.get('/reports/interview-feedback', { params }),
  getOfferEngagement: (params) => api.get('/reports/offer-engagement', { params }),
  getComplianceAudit: (params) => api.get('/reports/compliance-audit', { params }),

  // Export functions
  exportReport: (reportType, params) => api.get(`/reports/${reportType}/export`, {
    params,
    responseType: 'blob'
  }),
}

// Admin API
export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  createUser: (userData) => api.post('/admin/users', userData),
  updateUser: (id, userData) => api.put(`/admin/users/${id}`, userData),
  toggleUserStatus: (id) => api.put(`/admin/users/${id}/toggle-status`),
}

// Audit API
export const auditAPI = {
  getLogs: (params) => api.get('/audit/logs', { params }),
  getAuditTrail: (entityType, entityId) => api.get(`/audit/trail/${entityType}/${entityId}`),
  getStats: (params) => api.get('/audit/stats', { params }),
}

export default api