import { useState, useEffect } from 'react'
import { useParams, Link, useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ArrowLeft,
  User,
  Briefcase,
  Calendar,
  Clock,
  FileText,
  MessageSquare,
  Star,
  ChevronRight,
  Edit,
  SquarePen,
  Plus,
  History,
  X,
  Save,
  Users,
  CheckCircle,
  Gift,
  UserCheck,
  MapPin,
  Shield,
  Target
} from 'lucide-react'
import { fetchApplicationById, updateApplicationStatus, addApplicationNote, setApplicationRating } from '@/store/slices/applicationsSlice'
import QuickActions from '@/components/QuickActions'
import ScreeningTab from '@/components/workflow/ScreeningTab'
import InterviewsTab from '@/components/workflow/InterviewsTab'
import OfferTab from '@/components/workflow/OfferTab'
import CandidateEngagementTab from '@/components/workflow/CandidateEngagementTab'
import PreOnboardingTab from '@/components/workflow/PreOnboardingTab'
import AuditTrailTab from '@/components/workflow/AuditTrailTab'

const ApplicationDetailsPage = () => {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const dispatch = useDispatch()
  const { currentApplication: application, loading } = useSelector((state) => state.applications)

  // Get tab from URL query parameter, default to 'overview'
  const initialTab = searchParams.get('tab') || 'overview'
  const [activeTab, setActiveTab] = useState(initialTab)
  const [newNote, setNewNote] = useState('')
  const [newRating, setNewRating] = useState(0)
  const [isPrivateNote, setIsPrivateNote] = useState(false)

  // Interview scheduling state
  const [isInterviewModalOpen, setIsInterviewModalOpen] = useState(false)
  const [isSchedulingInterview, setIsSchedulingInterview] = useState(false)
  const [localInterviews, setLocalInterviews] = useState([])
  const [interviewData, setInterviewData] = useState({
    interviewType: 'phone-screen',
    interviewDate: '',
    interviewTime: '',
    duration: '60',
    interviewer: '',
    interviewLocation: '',
    notes: '',
    isVirtual: true
  })

  // Screening state
  const [isSavingScreening, setIsSavingScreening] = useState(false)
  const [screeningResults, setScreeningResults] = useState(null)

  // Edit Application state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editFormData, setEditFormData] = useState({
    status: '',
    currentStage: '',
    source: '',
    score: '',
    notes: ''
  })

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FileText },
    { id: 'screening', label: 'Screening', icon: Star },
    { id: 'interviews', label: 'Interviews', icon: MessageSquare },
    { id: 'offer', label: 'Offer', icon: Gift },
    { id: 'engagement', label: 'Candidate Engagement', icon: Users },
    { id: 'pre-onboarding', label: 'Pre-Onboarding & Joining', icon: UserCheck },
    { id: 'history', label: 'History / Audit Trail', icon: Shield }
  ]

  const statusOptions = [
    { value: 'applied', label: 'Applied', color: 'bg-blue-100 text-blue-800' },
    { value: 'screening', label: 'Screening', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'interviewed', label: 'Interviewed', color: 'bg-purple-100 text-purple-800' },
    { value: 'assessment', label: 'Assessment', color: 'bg-indigo-100 text-indigo-800' },
    { value: 'offer', label: 'Offer', color: 'bg-green-100 text-green-800' },
    { value: 'hired', label: 'Hired', color: 'bg-emerald-100 text-emerald-800' },
    { value: 'rejected', label: 'Rejected', color: 'bg-red-100 text-red-800' },
    { value: 'withdrawn', label: 'Withdrawn', color: 'bg-gray-100 text-gray-800' }
  ]

  const stageOptions = [
    { value: 'application', label: 'Application' },
    { value: 'phone-screen', label: 'Phone Screen' },
    { value: 'technical-interview', label: 'Technical Interview' },
    { value: 'final-interview', label: 'Final Interview' },
    { value: 'background-check', label: 'Background Check' },
    { value: 'offer-negotiation', label: 'Offer Negotiation' }
  ]

  useEffect(() => {
    if (id) {
      dispatch(fetchApplicationById(id))
    }
  }, [dispatch, id])

  // Update active tab when URL query parameter changes
  useEffect(() => {
    const tabParam = searchParams.get('tab')
    if (tabParam) {
      setActiveTab(tabParam)
    }
  }, [searchParams])

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusBadge = (status) => {
    const statusConfig = statusOptions.find(opt => opt.value === status)
    return (
      <Badge className={statusConfig?.color || 'bg-gray-100 text-gray-800'}>
        {statusConfig?.label || status}
      </Badge>
    )
  }

  const handleStatusUpdate = async (newStatus, rejectionReason = null) => {
    try {
      await dispatch(updateApplicationStatus({
        id: application.id,
        statusData: { status: newStatus, rejectionReason }
      })).unwrap()

      // Refresh the application
      dispatch(fetchApplicationById(id))
    } catch (error) {
      console.error('Failed to update status:', error)
    }
  }

  const handleAddNote = async (content, isPrivate = false) => {
    if (!content?.trim() && !newNote.trim()) return

    const noteContent = content?.trim() || newNote.trim()

    try {
      await dispatch(addApplicationNote({
        id: application.id,
        noteData: {
          content: noteContent,
          isPrivate: isPrivate || isPrivateNote
        }
      })).unwrap()

      setNewNote('')
      setIsPrivateNote(false)

      // Refresh the application to show the new note
      dispatch(fetchApplicationById(id))
    } catch (error) {
      console.error('Failed to add note:', error)
    }
  }

  const handleSetRating = async (rating) => {
    const ratingToSet = rating || newRating
    if (ratingToSet < 1 || ratingToSet > 5) return

    try {
      await dispatch(setApplicationRating({
        id: application.id,
        rating: ratingToSet
      })).unwrap()

      // Refresh the application to show the new rating
      dispatch(fetchApplicationById(id))
    } catch (error) {
      console.error('Failed to set rating:', error)
    }
  }

  // Interview scheduling handlers
  const generateInterviewId = () => {
    const timestamp = Date.now()
    const random = Math.floor(Math.random() * 1000)
    return `INT-${timestamp.toString().slice(-6)}${random.toString().padStart(3, '0')}`
  }

  const updateInterviewField = (field, value) => {
    setInterviewData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleScheduleInterview = () => {
    setIsInterviewModalOpen(true)
  }

  const handleCreateInterview = async () => {
    if (!interviewData.interviewDate || !interviewData.interviewTime || !interviewData.interviewer) {
      alert('Please fill in all required fields: Date, Time, and Interviewer.')
      return
    }

    setIsSchedulingInterview(true)

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000))

      const newInterview = {
        id: generateInterviewId(),
        ...interviewData,
        applicationId: application.id,
        candidateId: application.candidateId,
        status: 'scheduled',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      // Add the interview to local state
      setLocalInterviews(prev => [...prev, newInterview])

      // In a real app, this would be an API call
      console.log('Creating interview:', newInterview)

      // Show success message
      alert(`✅ Interview Scheduled Successfully!\n\nInterview ID: ${newInterview.id}\nType: ${newInterview.interviewType.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}\nDate: ${new Date(newInterview.interviewDate).toLocaleDateString()}\nTime: ${newInterview.interviewTime}\nInterviewer: ${newInterview.interviewer}\n\nThe interview has been added to the schedule.`)

      // Reset form and close modal
      setInterviewData({
        interviewType: 'phone-screen',
        interviewDate: '',
        interviewTime: '',
        duration: '60',
        interviewer: '',
        interviewLocation: '',
        notes: '',
        isVirtual: true
      })
      setIsInterviewModalOpen(false)

      // In real app: This would update the application's interviews array via API

    } catch (error) {
      console.error('Error scheduling interview:', error)
      alert('❌ Error scheduling interview. Please try again.')
    } finally {
      setIsSchedulingInterview(false)
    }
  }

  // Screening handlers
  const handleSaveScreeningResults = async () => {
    if (!newRating || newRating < 1 || newRating > 5) {
      alert('⚠️ Please select a rating between 1 and 5 before saving.')
      return
    }

    if (!newNote.trim()) {
      alert('⚠️ Please add screening notes before saving.')
      return
    }

    setIsSavingScreening(true)

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000))

      const screeningData = {
        rating: newRating,
        notes: newNote.trim(),
        screenedBy: 'Current User', // In real app, get from auth
        screenedAt: new Date().toISOString(),
        applicationId: application.id
      }

      // Save screening results locally
      setScreeningResults(screeningData)

      // Also set the rating via the existing handler
      await dispatch(setApplicationRating({
        id: application.id,
        rating: newRating
      })).unwrap()

      // Add screening notes
      if (newNote.trim()) {
        await dispatch(addApplicationNote({
          id: application.id,
          noteData: {
            content: `Screening Evaluation:\nRating: ${newRating}/5\nNotes: ${newNote.trim()}`,
            isPrivate: false
          }
        })).unwrap()
      }

      // Show success message
      alert(`✅ Screening Results Saved Successfully!\n\nRating: ${newRating}/5\nNotes Added: Yes\nScreened By: Current User\nDate: ${new Date().toLocaleString()}\n\nThe screening evaluation has been recorded.`)

      // Clear form
      setNewRating(0)
      setNewNote('')

      // Refresh the application data
      dispatch(fetchApplicationById(id))

    } catch (error) {
      console.error('Error saving screening results:', error)
      alert('❌ Error saving screening results. Please try again.')
    } finally {
      setIsSavingScreening(false)
    }
  }

  // Edit Application handlers
  const handleOpenEditModal = () => {
    setEditFormData({
      status: application.status || '',
      currentStage: application.currentStage || '',
      source: application.source || '',
      score: application.score || '',
      notes: application.notes || ''
    })
    setIsEditModalOpen(true)
  }

  const handleEditFormChange = (field, value) => {
    setEditFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSaveEditApplication = async () => {
    try {
      // Update application via Redux
      await dispatch(updateApplicationStatus({
        id: application.id,
        statusData: {
          status: editFormData.status,
          currentStage: editFormData.currentStage,
          source: editFormData.source,
          score: editFormData.score ? parseInt(editFormData.score) : null,
          notes: editFormData.notes
        }
      })).unwrap()

      // Close modal and refresh
      setIsEditModalOpen(false)
      dispatch(fetchApplicationById(id))
      alert('✅ Application updated successfully!')
    } catch (error) {
      console.error('Failed to update application:', error)
      alert('❌ Failed to update application. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading application details...</div>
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
    <div className="space-y-4">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/applications">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-1 h-3 w-3" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Application Details</h1>
            <p className="text-xs text-muted-foreground">ID: {application.application_code || application.id}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleOpenEditModal}
            size="sm"
            className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
          >
            <SquarePen className="mr-1 h-3 w-3" />
            Edit
          </Button>
        </div>
      </div>

      {/* Application Header Info */}
      <Card className="border-l-4 border-l-blue-500">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <UserCheck className="h-4 w-4 text-blue-600" />
            Application Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Application ID */}
            <div>
              <div className="flex items-center gap-1 mb-1">
                <FileText className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs font-medium">Application ID</span>
              </div>
              <div className="text-sm font-semibold font-mono text-primary">
                {application.application_code || application.id?.slice(-8)}
              </div>
              <div className="text-xs text-muted-foreground">
                {getStatusBadge(application.status)}
              </div>
            </div>

            {/* Candidate Information */}
            <div>
              <div className="flex items-center gap-1 mb-1">
                <User className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs font-medium">Candidate</span>
              </div>
              <Link
                to={`/candidates/${application.candidateId}`}
                className="text-sm font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                {application.candidate?.firstName} {application.candidate?.lastName}
              </Link>
              <div className="text-xs text-muted-foreground">
                {application.candidate?.email}
              </div>
              <div className="text-xs text-muted-foreground">
                ID: {application.candidate?.candidate_code || application.candidateId?.slice(-8)}
              </div>
            </div>

            {/* Job Information */}
            <div>
              <div className="flex items-center gap-1 mb-1">
                <Briefcase className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs font-medium">Job Requisition</span>
              </div>
              <Link
                to={`/jobs/${application.jobRequisitionId}`}
                className="text-sm font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                {application.job?.jobTitle}
              </Link>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                {application.job?.location}
              </div>
              <div className="text-xs text-muted-foreground font-mono">
                ID: {application.job?.job_code || application.jobRequisitionId}
              </div>
            </div>

            {/* Workflow Stage */}
            <div>
              <div className="flex items-center gap-1 mb-1">
                <Clock className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs font-medium">Workflow Stage</span>
              </div>
              <div className="text-sm font-semibold">
                {application.currentStage?.replace('-', ' ') || 'Application'}
              </div>
              <div className="text-xs text-muted-foreground">
                Dept: {application.job?.department}
              </div>
            </div>

            {/* Last Updated Date */}
            <div>
              <div className="flex items-center gap-1 mb-1">
                <Calendar className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs font-medium">Last Updated</span>
              </div>
              <div className="text-sm font-semibold">
                {formatDate(application.updatedAt || application.appliedDate)}
              </div>
              <div className="text-xs text-muted-foreground">
                Applied: {formatDate(application.appliedDate)}
              </div>
              <div className="text-xs text-muted-foreground">
                Recruiter: {application.job?.recruiterAssigned || 'Not Assigned'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Workflow Progress - Compact */}
      <Card className="border-l-4 border-l-purple-500">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Target className="h-4 w-4 text-purple-600" />
              Workflow Progress
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {(() => {
                  const currentIndex = stageOptions.findIndex(s => s.value === application.stage)
                  const progress = currentIndex >= 0 ? Math.round(((currentIndex + 1) / stageOptions.length) * 100) : 0
                  return `${progress}%`
                })()}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveTab('history')}
                className="h-7 text-xs"
              >
                <History className="h-3 w-3 mr-1" />
                History
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {/* Compact Progress Bar */}
          <div className="mb-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 h-2 rounded-full transition-all duration-500"
                style={{
                  width: `${(() => {
                    const currentIndex = stageOptions.findIndex(s => s.value === application.stage)
                    return currentIndex >= 0 ? ((currentIndex + 1) / stageOptions.length) * 100 : 0
                  })()}%`
                }}
              />
            </div>
          </div>

          {/* Compact Timeline View */}
          <div className="relative">
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 -z-10" />
            <div className="grid grid-cols-6 gap-1">
              {stageOptions.map((stage, index) => {
                const currentStageIndex = stageOptions.findIndex(s => s.value === application.stage)
                const isActive = currentStageIndex === index
                const isPassed = currentStageIndex > index

                return (
                  <div key={stage.value} className="flex flex-col items-center">
                    <button
                      onClick={() => console.log('Stage clicked:', stage.value)}
                      className={`
                        w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                        transition-all duration-200 hover:scale-105 relative z-10
                        ${isActive
                          ? 'bg-blue-600 text-white ring-2 ring-blue-200'
                          : isPassed
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-300 text-gray-600'
                        }
                      `}
                    >
                      {isPassed ? <CheckCircle className="h-4 w-4" /> : <span>{index + 1}</span>}
                    </button>
                    <div className={`mt-1 text-[10px] font-medium text-center ${isActive ? 'text-blue-600' : isPassed ? 'text-green-600' : 'text-gray-500'}`}>
                      {stage.label.split(' ')[0]}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Compact Info Bar */}
          <div className="mt-4 pt-3 border-t flex items-center justify-between text-xs">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3 text-blue-600" />
                <span className="font-medium">{stageOptions.find(s => s.value === application.stage)?.label || 'Not Set'}</span>
              </div>
              <div className="flex items-center gap-1">
                <CheckCircle className="h-3 w-3 text-green-600" />
                <span>{stageOptions.findIndex(s => s.value === application.stage) + 1}/{stageOptions.length}</span>
              </div>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              {getStatusBadge(application.status)}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <QuickActions
        application={application}
        onStatusUpdate={handleStatusUpdate}
        onAddNote={handleAddNote}
        onSetRating={handleSetRating}
      />

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-7 h-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="flex flex-col items-center gap-1 py-2 px-1 text-xs whitespace-normal h-auto min-h-[60px]"
                title={tab.label}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span className="text-center leading-tight">{tab.label}</span>
              </TabsTrigger>
            )
          })}
        </TabsList>
        <TabsContent value="overview" className="space-y-4">
          {/* Overview Tab Content - Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Candidate Details Card */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <User className="h-4 w-4" />
                  Candidate Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-0 text-sm">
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
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Briefcase className="h-4 w-4" />
                  Job Requisition Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-0 text-sm">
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
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="h-4 w-4" />
                Application Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm">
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

        <TabsContent value="engagement" className="space-y-6">
          <CandidateEngagementTab application={application} />
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <AuditTrailTab application={application} />
        </TabsContent>

        <TabsContent value="offer" className="space-y-6">
          <OfferTab application={application} />
        </TabsContent>

        <TabsContent value="pre-onboarding" className="space-y-6">
          <PreOnboardingTab application={application} />
        </TabsContent>
      </Tabs>

      {/* Interview Scheduling Modal */}
      <Dialog open={isInterviewModalOpen} onOpenChange={setIsInterviewModalOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Schedule Interview
              </DialogTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsInterviewModalOpen(false)}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <DialogDescription>
              Schedule a new interview round for this candidate
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Interview Type */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Interview Type <span className="text-red-500">*</span>
              </label>
              <Select
                value={interviewData.interviewType}
                onValueChange={(value) => updateInterviewField('interviewType', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select interview type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="phone-screen">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      Phone Screen
                    </div>
                  </SelectItem>
                  <SelectItem value="technical-interview">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Technical Interview
                    </div>
                  </SelectItem>
                  <SelectItem value="behavioral-interview">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Behavioral Interview
                    </div>
                  </SelectItem>
                  <SelectItem value="final-interview">
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4" />
                      Final Interview
                    </div>
                  </SelectItem>
                  <SelectItem value="panel-interview">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Panel Interview
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Interview Date <span className="text-red-500">*</span>
                </label>
                <Input
                  type="date"
                  value={interviewData.interviewDate}
                  onChange={(e) => updateInterviewField('interviewDate', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Interview Time <span className="text-red-500">*</span>
                </label>
                <Input
                  type="time"
                  value={interviewData.interviewTime}
                  onChange={(e) => updateInterviewField('interviewTime', e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Duration and Interviewer */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Duration (minutes)
                </label>
                <Select
                  value={interviewData.duration}
                  onValueChange={(value) => updateInterviewField('duration', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="45">45 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="90">1.5 hours</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Interviewer <span className="text-red-500">*</span>
                </label>
                <Input
                  placeholder="Enter interviewer name or email"
                  value={interviewData.interviewer}
                  onChange={(e) => updateInterviewField('interviewer', e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Virtual/In-Person Toggle */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Interview Format
              </label>
              <Select
                value={interviewData.isVirtual ? 'virtual' : 'in-person'}
                onValueChange={(value) => updateInterviewField('isVirtual', value === 'virtual')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="virtual">🖥️ Virtual (Online)</SelectItem>
                  <SelectItem value="in-person">🏢 In-Person</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium mb-2">
                {interviewData.isVirtual ? 'Meeting Link/Platform' : 'Location'}
              </label>
              <Input
                placeholder={
                  interviewData.isVirtual
                    ? "e.g., Zoom link, Google Meet, Microsoft Teams"
                    : "e.g., Conference Room A, Office Address"
                }
                value={interviewData.interviewLocation}
                onChange={(e) => updateInterviewField('interviewLocation', e.target.value)}
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Additional Notes
              </label>
              <Textarea
                placeholder="Any special instructions, topics to cover, or additional information..."
                value={interviewData.notes}
                onChange={(e) => updateInterviewField('notes', e.target.value)}
                rows={3}
                className="resize-none"
              />
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t">
            <div className="text-sm text-muted-foreground">
              All interview participants will be notified automatically
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setIsInterviewModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateInterview}
                disabled={!interviewData.interviewDate || !interviewData.interviewTime || !interviewData.interviewer || isSchedulingInterview}
                className="flex items-center gap-2"
              >
                {isSchedulingInterview ? (
                  <>
                    <Clock className="h-4 w-4 animate-spin" />
                    Scheduling...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Schedule Interview
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Application Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <SquarePen className="h-5 w-5" />
                Edit Application
              </DialogTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditModalOpen(false)}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <DialogDescription>
              Update application details and status
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Status */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Status
              </label>
              <Select
                value={editFormData.status}
                onValueChange={(value) => handleEditFormChange('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Current Stage */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Current Stage
              </label>
              <Select
                value={editFormData.currentStage}
                onValueChange={(value) => handleEditFormChange('currentStage', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select stage" />
                </SelectTrigger>
                <SelectContent>
                  {stageOptions.map((stage) => (
                    <SelectItem key={stage.value} value={stage.value}>
                      {stage.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Source */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Source
              </label>
              <Select
                value={editFormData.source}
                onValueChange={(value) => handleEditFormChange('source', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="direct">Direct Application</SelectItem>
                  <SelectItem value="referral">Referral</SelectItem>
                  <SelectItem value="job-board">Job Board</SelectItem>
                  <SelectItem value="social-media">Social Media</SelectItem>
                  <SelectItem value="career-fair">Career Fair</SelectItem>
                  <SelectItem value="recruiter-mapping">Recruiter Mapping</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Score */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Score (0-100)
              </label>
              <Input
                type="number"
                min="0"
                max="100"
                value={editFormData.score}
                onChange={(e) => handleEditFormChange('score', e.target.value)}
                placeholder="Enter score"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Notes
              </label>
              <Textarea
                value={editFormData.notes}
                onChange={(e) => handleEditFormChange('notes', e.target.value)}
                placeholder="Enter any notes or comments..."
                rows={4}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => setIsEditModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveEditApplication}
              className="flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ApplicationDetailsPage