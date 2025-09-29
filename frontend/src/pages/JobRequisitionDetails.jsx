import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import axios from 'axios'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import ApprovalWorkflow from '@/components/ApprovalWorkflow'
import {
  ArrowLeft,
  Edit,
  Download,
  MapPin,
  Users,
  Calendar,
  Briefcase,
  DollarSign,
  Clock,
  FileText,
  User,
  Building,
  Target,
  MessageSquare
} from 'lucide-react'

const JobRequisitionDetails = () => {
  const [requisition, setRequisition] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { id } = useParams()
  const navigate = useNavigate()
  const { token, user } = useSelector((state) => state.auth)

  useEffect(() => {
    fetchJobRequisition()
  }, [id])

  const fetchJobRequisition = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/job-requisitions/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )
      setRequisition(response.data.data)
    } catch (err) {
      console.error('Error fetching job requisition:', err)
      setError(err.response?.data?.message || 'Failed to fetch job requisition')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = (updatedRequisition) => {
    setRequisition(updatedRequisition)
  }

  const canEdit = () => {
    if (!requisition) return false
    return ['admin', 'hr_manager'].includes(user?.role) || requisition.createdBy === user?.id
  }

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'Draft':
        return 'outline'
      case 'Pending Approval':
        return 'default'
      case 'Approved':
        return 'default'
      case 'Rejected':
        return 'destructive'
      case 'On Hold':
        return 'secondary'
      case 'Cancelled':
        return 'destructive'
      default:
        return 'outline'
    }
  }

  const getPriorityBadgeVariant = (priority) => {
    switch (priority) {
      case 'High':
        return 'destructive'
      case 'Medium':
        return 'default'
      case 'Low':
        return 'secondary'
      default:
        return 'outline'
    }
  }

  const formatSalary = (min, max) => {
    if (!min && !max) return 'Not specified'
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`
    if (min) return `From $${min.toLocaleString()}`
    if (max) return `Up to $${max.toLocaleString()}`
    return 'Not specified'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading job requisition...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={() => navigate('/job-requisitions')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </div>
        <div className="bg-destructive/15 border border-destructive/20 rounded-lg p-4">
          <p className="text-destructive">{error}</p>
        </div>
      </div>
    )
  }

  if (!requisition) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Job requisition not found</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={() => navigate('/job-requisitions')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-3xl font-bold tracking-tight">{requisition.jobTitle}</h1>
              <Badge variant={getStatusBadgeVariant(requisition.requisitionStatus)}>
                {requisition.requisitionStatus}
              </Badge>
            </div>
            <p className="text-muted-foreground">
              Job Requisition Details • ID: {requisition.id}
            </p>
          </div>
        </div>
        {canEdit() && (
          <Button asChild>
            <Link to={`/job-requisitions/${requisition.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Department</div>
                  <div className="flex items-center gap-2">
                    <Building className="h-4 w-4" />
                    {requisition.department}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Priority</div>
                  <Badge variant={getPriorityBadgeVariant(requisition.priority)}>
                    {requisition.priority}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Location</div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {requisition.location}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Positions</div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    {requisition.numberOfPositions}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Job Type</div>
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4" />
                    {requisition.jobType}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Category</div>
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    {requisition.employmentCategory}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Experience Required</div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    {requisition.experienceRequired} years
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Salary Range</div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    {formatSalary(requisition.salaryMin, requisition.salaryMax)}
                  </div>
                </div>
              </div>

              {requisition.expectedJoiningDate && (
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Expected Joining Date</div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    {new Date(requisition.expectedJoiningDate).toLocaleDateString()}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Job Description */}
          <Card>
            <CardHeader>
              <CardTitle>Job Description</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="whitespace-pre-wrap text-sm">
                {requisition.jobDescription}
              </div>
            </CardContent>
          </Card>

          {/* Required Skills */}
          <Card>
            <CardHeader>
              <CardTitle>Required Skills</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="whitespace-pre-wrap text-sm">
                {requisition.requiredSkills}
              </div>
            </CardContent>
          </Card>

          {/* Additional Information */}
          {(requisition.projectClientName || requisition.recommendedInterviewPanel || requisition.comments) && (
            <Card>
              <CardHeader>
                <CardTitle>Additional Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {requisition.projectClientName && (
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-muted-foreground">Project/Client Name</div>
                    <div>{requisition.projectClientName}</div>
                  </div>
                )}
                {requisition.recommendedInterviewPanel && (
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-muted-foreground">Recommended Interview Panel</div>
                    <div>{requisition.recommendedInterviewPanel}</div>
                  </div>
                )}
                {requisition.comments && (
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-muted-foreground">Comments</div>
                    <div className="flex items-start gap-2">
                      <MessageSquare className="h-4 w-4 mt-0.5" />
                      <div className="whitespace-pre-wrap text-sm">{requisition.comments}</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Attachments */}
          {requisition.attachments && requisition.attachments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Attachments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {requisition.attachments.map((attachment, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        <span className="text-sm">{attachment.originalName || attachment.name}</span>
                        {attachment.size && (
                          <span className="text-xs text-muted-foreground">
                            ({(attachment.size / 1024 / 1024).toFixed(2)} MB)
                          </span>
                        )}
                      </div>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Approval Workflow */}
          <ApprovalWorkflow
            requisition={requisition}
            onStatusUpdate={handleStatusUpdate}
          />

          {/* Metadata */}
          <Card>
            <CardHeader>
              <CardTitle>Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground">Requisition Date</div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {new Date(requisition.requisitionDate).toLocaleDateString()}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground">Requisition Owner</div>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  {requisition.ownerName || 'Unknown'}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground">Created By</div>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  {requisition.createdByName || 'Unknown'}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground">Created At</div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {new Date(requisition.createdAt).toLocaleDateString()}
                </div>
              </div>

              {requisition.lastUpdatedDate && (
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Last Updated</div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    {new Date(requisition.lastUpdatedDate).toLocaleDateString()}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground">Candidates Mapped</div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  {requisition.candidatesMapped || 0}
                </div>
              </div>

              {requisition.recruiterAssigned && (
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Assigned Recruiter</div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    {requisition.recruiterName || 'Unknown'}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default JobRequisitionDetails