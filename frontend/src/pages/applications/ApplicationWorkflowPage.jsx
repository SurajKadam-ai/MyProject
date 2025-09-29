import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ArrowLeft,
  User,
  Briefcase,
  Calendar,
  MapPin,
  UserCheck,
  MessageSquare,
  Clock,
  Star,
  Gift,
  Users,
  FileText,
  Shield
} from 'lucide-react'
import { fetchApplicationById } from '@/store/slices/applicationsSlice'
import ScreeningTab from '@/components/workflow/ScreeningTab'
import InterviewsTab from '@/components/workflow/InterviewsTab'
import OfferTab from '@/components/workflow/OfferTab'
import CandidateEngagementTab from '@/components/workflow/CandidateEngagementTab'
import PreOnboardingTab from '@/components/workflow/PreOnboardingTab'
import AuditTrailTab from '@/components/workflow/AuditTrailTab'

const ApplicationWorkflowPage = () => {
  const { id } = useParams()
  const dispatch = useDispatch()
  const { currentApplication: application, loading } = useSelector((state) => state.applications)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    if (id) {
      dispatch(fetchApplicationById(id))
    }
  }, [dispatch, id])

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getStatusBadge = (status) => {
    const statusColors = {
      'applied': 'bg-blue-100 text-blue-800',
      'screening': 'bg-yellow-100 text-yellow-800',
      'interviewed': 'bg-purple-100 text-purple-800',
      'assessment': 'bg-indigo-100 text-indigo-800',
      'offer': 'bg-green-100 text-green-800',
      'hired': 'bg-emerald-100 text-emerald-800',
      'rejected': 'bg-red-100 text-red-800',
      'withdrawn': 'bg-gray-100 text-gray-800'
    }

    return (
      <Badge className={statusColors[status] || 'bg-gray-100 text-gray-800'}>
        {status?.charAt(0).toUpperCase() + status?.slice(1)}
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading application workflow...</div>
      </div>
    )
  }

  if (!application) {
    return (
      <div className="text-center py-8">
        <h2 className="text-2xl font-bold mb-4">Application Not Found</h2>
        <Link to="/applications">
          <Button>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Applications
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Navigation Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/applications">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Applications
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Application Workflow</h1>
            <p className="text-muted-foreground">Complete candidate workflow from screening to onboarding</p>
          </div>
        </div>
      </div>

      {/* Header Section - Always Visible */}
      <Card className="border-l-4 border-l-blue-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-blue-600" />
            Application Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {/* Application ID */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Application ID</span>
              </div>
              <div className="text-lg font-semibold font-mono text-primary">
                {application.application_code || application.id?.slice(-8)}
              </div>
              <div className="text-sm text-muted-foreground">
                Status: {getStatusBadge(application.status)}
              </div>
            </div>

            {/* Candidate Information */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Candidate</span>
              </div>
              <Link
                to={`/candidates/${application.candidateId}`}
                className="text-lg font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                {application.candidate?.firstName} {application.candidate?.lastName}
              </Link>
              <div className="text-sm text-muted-foreground">
                {application.candidate?.email}
              </div>
              <div className="text-sm text-muted-foreground">
                ID: {application.candidate?.candidate_code || application.candidateId?.slice(-8)}
              </div>
            </div>

            {/* Job Information */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Job Requisition</span>
              </div>
              <Link
                to={`/jobs/${application.jobRequisitionId}`}
                className="text-lg font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                {application.job?.jobTitle}
              </Link>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="h-3 w-3" />
                {application.job?.location}
              </div>
              <div className="text-sm text-muted-foreground font-mono">
                ID: {application.job?.job_code || application.jobRequisitionId}
              </div>
            </div>

            {/* Workflow Stage */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Workflow Stage</span>
              </div>
              <div className="text-lg font-semibold">
                {application.currentStage?.replace('-', ' ') || 'Application'}
              </div>
              <div className="text-sm text-muted-foreground">
                Department: {application.job?.department}
              </div>
            </div>

            {/* Last Updated Date */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Last Updated</span>
              </div>
              <div className="text-lg font-semibold">
                {formatDate(application.updatedAt || application.appliedDate)}
              </div>
              <div className="text-sm text-muted-foreground">
                Applied: {formatDate(application.appliedDate)}
              </div>
              <div className="text-sm text-muted-foreground">
                Recruiter: {application.job?.recruiterAssigned || 'Not Assigned'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Workflow Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="screening" className="flex items-center gap-2">
            <Star className="h-4 w-4" />
            Screening
          </TabsTrigger>
          <TabsTrigger value="interviews" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Interviews
          </TabsTrigger>
          <TabsTrigger value="offer" className="flex items-center gap-2">
            <Gift className="h-4 w-4" />
            Offer
          </TabsTrigger>
          <TabsTrigger value="engagement" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Candidate Engagement
          </TabsTrigger>
          <TabsTrigger value="onboarding" className="flex items-center gap-2">
            <UserCheck className="h-4 w-4" />
            Pre-Onboarding & Joining
          </TabsTrigger>
          <TabsTrigger value="audit" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            History / Audit Trail
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Overview Tab Content - Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Candidate Details Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Candidate Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <span className="font-medium">Name:</span>{' '}
                  <Link to={`/candidates/${application.candidateId}`} className="text-blue-600 hover:underline">
                    {application.candidate?.firstName} {application.candidate?.lastName}
                  </Link>
                </div>
                <div>
                  <span className="font-medium">Email:</span> {application.candidate?.email}
                </div>
                <div>
                  <span className="font-medium">Phone:</span> {application.candidate?.phone || 'Not provided'}
                </div>
                <div>
                  <span className="font-medium">Location:</span> {application.candidate?.currentLocation || 'Not specified'}
                </div>
                <div>
                  <span className="font-medium">Experience:</span> {application.candidate?.totalExperience || 0} years
                </div>
                <div>
                  <span className="font-medium">Skills:</span> {application.candidate?.primarySkills || 'Not specified'}
                </div>
                <div>
                  <span className="font-medium">Expected Salary:</span> ${application.candidate?.expectedSalary?.toLocaleString() || 'Not specified'}
                </div>
                <div>
                  <span className="font-medium">Notice Period:</span> {application.candidate?.noticePeriod || 'Not specified'}
                </div>
              </CardContent>
            </Card>

            {/* Job Requisition Details Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Job Requisition Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <span className="font-medium">Job Title:</span>{' '}
                  <Link to={`/jobs/${application.jobRequisitionId}`} className="text-blue-600 hover:underline">
                    {application.job?.jobTitle}
                  </Link>
                </div>
                <div>
                  <span className="font-medium">Department:</span> {application.job?.department}
                </div>
                <div>
                  <span className="font-medium">Location:</span> {application.job?.location}
                </div>
                <div>
                  <span className="font-medium">Job Type:</span> {application.job?.jobType}
                </div>
                <div>
                  <span className="font-medium">Employment Category:</span> {application.job?.employmentCategory}
                </div>
                <div>
                  <span className="font-medium">Salary Range:</span> ${application.job?.salaryMin?.toLocaleString()} - ${application.job?.salaryMax?.toLocaleString()}
                </div>
                <div>
                  <span className="font-medium">Experience Required:</span> {application.job?.experienceRequired} years
                </div>
                <div>
                  <span className="font-medium">Required Skills:</span> {application.job?.requiredSkills}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Application Status Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Application Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <span className="font-medium">Current Status:</span> {getStatusBadge(application.status)}
                </div>
                <div>
                  <span className="font-medium">Current Stage:</span> {application.currentStage || 'Application'}
                </div>
                <div>
                  <span className="font-medium">Source:</span> {application.source || 'Direct'}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <span className="font-medium">Applied Date:</span> {formatDate(application.appliedDate)}
                </div>
                <div>
                  <span className="font-medium">Last Updated:</span> {formatDate(application.updatedAt || application.appliedDate)}
                </div>
                <div>
                  <span className="font-medium">Score:</span> {application.score || 'Not scored'}
                </div>
              </div>
              {application.notes && (
                <div>
                  <span className="font-medium">Notes:</span>
                  <p className="text-sm text-muted-foreground mt-1">{application.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="screening" className="space-y-6">
          <ScreeningTab application={application} />
        </TabsContent>

        <TabsContent value="interviews" className="space-y-6">
          <InterviewsTab application={application} />
        </TabsContent>

        <TabsContent value="offer" className="space-y-6">
          <OfferTab application={application} />
        </TabsContent>

        <TabsContent value="engagement" className="space-y-6">
          <CandidateEngagementTab application={application} />
        </TabsContent>

        <TabsContent value="onboarding" className="space-y-6">
          <PreOnboardingTab application={application} />
        </TabsContent>

        <TabsContent value="audit" className="space-y-6">
          <AuditTrailTab application={application} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default ApplicationWorkflowPage