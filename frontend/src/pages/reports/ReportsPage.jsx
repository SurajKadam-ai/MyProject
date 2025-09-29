import { Routes, Route, Navigate } from 'react-router-dom'
import ReportsDashboard from './ReportsDashboard'
import TestReports from './TestReports'
import RecruitmentFunnelReport from './RecruitmentFunnelReport'
import TimeToHireReport from './TimeToHireReport'
import SourceEffectivenessReport from './SourceEffectivenessReport'
import RecruiterPerformanceReport from './RecruiterPerformanceReport'
import InterviewFeedbackReport from './InterviewFeedbackReport'
import OfferEngagementReport from './OfferEngagementReport'
import ComplianceAuditReport from './ComplianceAuditReport'

const ReportsPage = () => {
  return (
    <Routes>
      <Route path="/" element={<ReportsDashboard />} />
      <Route path="/dashboard" element={<ReportsDashboard />} />
      <Route path="/recruitment-funnel" element={<RecruitmentFunnelReport />} />
      <Route path="/time-to-hire" element={<TimeToHireReport />} />
      <Route path="/source-effectiveness" element={<SourceEffectivenessReport />} />
      <Route path="/recruiter-performance" element={<RecruiterPerformanceReport />} />
      <Route path="/interview-feedback" element={<InterviewFeedbackReport />} />
      <Route path="/offer-engagement" element={<OfferEngagementReport />} />
      <Route path="/compliance-audit" element={<ComplianceAuditReport />} />
      <Route path="*" element={<Navigate to="/reports" replace />} />
    </Routes>
  )
}

export default ReportsPage