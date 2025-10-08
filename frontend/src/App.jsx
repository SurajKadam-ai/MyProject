import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchUserProfile } from './store/slices/authSlice'

import Layout from './components/Layout'
import LoginPage from './pages/auth/LoginPage'
import Dashboard from './pages/Dashboard'
import JobsPage from './pages/jobs/JobsPage'
import JobDetailsPage from './pages/jobs/JobDetailsPage'
import CreateJobPage from './pages/jobs/CreateJobPage'
import CandidatesPage from './pages/candidates/CandidatesPage'
import CandidateDetailsPage from './pages/candidates/CandidateDetailsPage'
import CreateCandidatePage from './pages/candidates/CreateCandidatePage'
import CandidateMappingPage from './pages/candidates/CandidateMappingPage'
import CreateMappingPage from './pages/candidates/CreateMappingPage'
import ViewJobMappingsPage from './pages/candidates/ViewJobMappingsPage'
import ApplicationsPage from './pages/applications/ApplicationsPage'
import ApplicationDetailsPage from './pages/applications/ApplicationDetailsPage'
import ApplicationWorkflowPage from './pages/applications/ApplicationWorkflowPage'
import PipelinePage from './pages/applications/PipelinePage'
import InterviewsPage from './pages/interviews/InterviewsPage'
import InterviewDetailsPage from './pages/interviews/InterviewDetailsPage'
import CreateInterviewPage from './pages/interviews/CreateInterviewPage'
import ReportsPage from './pages/reports/ReportsPage'
import AuditLogReport from './pages/reports/AuditLogReport'
import AdminPage from './pages/admin/AdminPage'
import AuditPage from './pages/audit/AuditPage'
import ProfilePage from './pages/profile/ProfilePage'
import NotFoundPage from './pages/NotFoundPage'

function App() {
  const dispatch = useDispatch()
  const { isAuthenticated, token, user, loading } = useSelector((state) => state.auth)

  useEffect(() => {
    if (token && !user) {
      dispatch(fetchUserProfile())
    }
  }, [dispatch, token, user])

  if (token && !user && loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!token || !isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Jobs Management */}
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/jobs/create" element={<CreateJobPage />} />
        <Route path="/jobs/:id" element={<JobDetailsPage />} />
        <Route path="/jobs/:id/edit" element={<CreateJobPage />} />



        {/* Candidate Management */}
        <Route path="/candidates" element={<CandidatesPage />} />
        <Route path="/candidates/create" element={<CreateCandidatePage />} />
        <Route path="/candidates/:id" element={<CandidateDetailsPage />} />
        <Route path="/candidates/:id/edit" element={<CreateCandidatePage />} />

        {/* Candidate Mapping */}
        <Route path="/candidates/mappings" element={<CandidateMappingPage />} />
        <Route path="/candidates/mappings/create" element={<CreateMappingPage />} />
        <Route path="/candidates/mappings/job/:jobRequisitionId" element={<ViewJobMappingsPage />} />

        {/* Application Workflow */}
        <Route path="/applications" element={<ApplicationsPage />} />
        <Route path="/applications/:id" element={<ApplicationDetailsPage />} />
        <Route path="/applications/:id/workflow" element={<ApplicationWorkflowPage />} />
        <Route path="/jobs/:jobId/pipeline" element={<PipelinePage />} />

        {/* Interview Management */}
        <Route path="/interviews" element={<InterviewsPage />} />
        <Route path="/interviews/create" element={<CreateInterviewPage />} />
        <Route path="/interviews/:id" element={<InterviewDetailsPage />} />

        {/* Reports & Analytics */}
        <Route path="/reports/*" element={<ReportsPage />} />
        <Route path="/reports/audit-logs" element={<AuditLogReport />} />

        {/* Administration & Configuration */}
        <Route path="/admin" element={<AdminPage />} />

        {/* Compliance & Audit Trail */}
        <Route path="/audit" element={<AuditPage />} />
        <Route path="/audit/compliance-report" element={<AuditLogReport />} />

        {/* Profile */}
        <Route path="/profile" element={<ProfilePage />} />

        {/* Redirect */}
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  )
}

export default App