import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import axios from 'axios'
import { showRefreshNotification, REFRESH_MESSAGES } from '@/lib/notifications'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ArrowLeft,
  Users,
  Briefcase,
  User,
  UserPlus,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  MapPin,
  Mail,
  Phone,
  ExternalLink,
  Eye,
  Edit
} from 'lucide-react'

const ViewJobMappingsPage = () => {
  const [jobData, setJobData] = useState(null)
  const [mappings, setMappings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const { jobRequisitionId } = useParams()
  const navigate = useNavigate()
  const { token } = useSelector((state) => state.auth)

  useEffect(() => {
    if (jobRequisitionId) {
      fetchJobMappings()
    }
  }, [jobRequisitionId])

  const fetchJobMappings = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/applications/job/${jobRequisitionId}/mappings`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      setJobData(response.data.data.jobRequisition)
      setMappings(response.data.data.mappings)

      // Show success notification
      showRefreshNotification(REFRESH_MESSAGES.mappings)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch job mappings')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString()
  }

  const getStatusBadge = (status) => {
    const statusColors = {
      applied: 'bg-blue-100 text-blue-800',
      screening: 'bg-yellow-100 text-yellow-800',
      interviewing: 'bg-purple-100 text-purple-800',
      offer: 'bg-orange-100 text-orange-800',
      hired: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      withdrawn: 'bg-gray-100 text-gray-800'
    }

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}>
        {status?.charAt(0).toUpperCase() + status?.slice(1) || 'Unknown'}
      </span>
    )
  }

  const getStageBadge = (stage) => {
    return (
      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">
        {stage || 'Applied'}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading job mappings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={() => navigate('/candidates/mappings')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Mappings
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Job Mappings</h1>
          <p className="text-muted-foreground">
            View all candidates mapped to this job requisition
          </p>
        </div>
        <Button asChild>
          <Link to="/candidates/mappings/create">
            <UserPlus className="mr-2 h-4 w-4" />
            Map More Candidates
          </Link>
        </Button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Job Requisition Details */}
      {jobData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Briefcase className="mr-2 h-5 w-5" />
              Job Requisition Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <h4 className="font-medium text-gray-900">Job Title</h4>
                <p className="text-gray-600">{jobData.jobTitle}</p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Department</h4>
                <p className="text-gray-600">{jobData.department}</p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Status</h4>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  jobData.requisitionStatus === 'Approved' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {jobData.requisitionStatus}
                </span>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Job Requisition ID</h4>
                <p className="text-gray-600 font-mono">{jobData.id}</p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Total Mapped</h4>
                <p className="text-gray-600">{mappings.length} candidate(s)</p>
              </div>
              <div>
                <Button variant="outline" size="sm" asChild>
                  <Link to={`/jobs/${jobData.id}`}>
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View Full Details
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Mapped Candidates */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <Users className="mr-2 h-5 w-5" />
              Mapped Candidates ({mappings.length})
            </CardTitle>
            <Button variant="outline" size="sm" onClick={fetchJobMappings}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {mappings.length === 0 ? (
            <div className="text-center py-8">
              <Users className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No candidates mapped</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                No candidates have been mapped to this job requisition yet.
              </p>
              <div className="mt-6">
                <Button asChild>
                  <Link to="/candidates/mappings/create">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Map Candidates
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {mappings.map((mapping) => (
                <div
                  key={mapping.applicationId}
                  className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <User className="h-6 w-6 text-muted-foreground mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="text-lg font-medium text-gray-900">
                            {mapping.candidate.firstName} {mapping.candidate.lastName}
                          </h4>
                          <div className="flex space-x-2">
                            {getStatusBadge(mapping.status)}
                            {getStageBadge(mapping.currentStage)}
                          </div>
                        </div>

                        <div className="mt-2 space-y-1 text-sm text-gray-600">
                          <div className="flex items-center space-x-1">
                            <Mail className="h-4 w-4" />
                            <span>{mapping.candidate.email}</span>
                          </div>
                          {mapping.candidate.phone && (
                            <div className="flex items-center space-x-1">
                              <Phone className="h-4 w-4" />
                              <span>{mapping.candidate.phone}</span>
                            </div>
                          )}
                          {mapping.candidate.primarySkills && (
                            <div className="mt-2">
                              <strong>Skills:</strong> {mapping.candidate.primarySkills}
                            </div>
                          )}
                        </div>

                        <div className="mt-3 text-xs text-gray-500">
                          <span>Application ID: </span>
                          <span className="font-mono">{mapping.applicationId}</span>
                          <span className="mx-2">•</span>
                          <span>Applied: {formatDate(mapping.appliedDate)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(`/candidates/${mapping.candidate.id}`, '_blank')}
                      >
                        <User className="mr-1 h-4 w-4" />
                        Profile
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(`/applications/${mapping.applicationId}`, '_blank')}
                      >
                        <Eye className="mr-1 h-4 w-4" />
                        Application
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary Stats */}
      {mappings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Application Status Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
              {['applied', 'screening', 'interviewing', 'offer', 'hired', 'rejected', 'withdrawn'].map(status => {
                const count = mappings.filter(m => m.status === status).length
                return (
                  <div key={status} className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{count}</div>
                    <div className="text-sm text-gray-500 capitalize">{status}</div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default ViewJobMappingsPage