import { useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCandidateById, clearCurrentCandidate } from '@/store/slices/candidatesSlice'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  SquarePen,
  Download,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Calendar,
  DollarSign,
  Clock,
  User,
  Building
} from 'lucide-react'

const CandidateDetailsPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { currentCandidate, loading, error } = useSelector((state) => state.candidates || {})

  useEffect(() => {
    if (id) {
      dispatch(fetchCandidateById(id))
    }
    return () => {
      dispatch(clearCurrentCandidate())
    }
  }, [dispatch, id])

  const handleEdit = () => {
    navigate(`/candidates/${id}/edit`)
  }

  const handleResumeDownload = () => {
    if (currentCandidate?.resumeUrl) {
      window.open(currentCandidate.resumeUrl, '_blank')
    } else {
      alert('No resume available for this candidate')
    }
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      'New': { variant: 'secondary', color: 'bg-blue-100 text-blue-800' },
      'In Progress': { variant: 'default', color: 'bg-yellow-100 text-yellow-800' },
      'Interview Scheduled': { variant: 'default', color: 'bg-green-100 text-green-800' },
      'On Hold': { variant: 'secondary', color: 'bg-gray-100 text-gray-800' },
      'Offered': { variant: 'default', color: 'bg-purple-100 text-purple-800' },
      'Rejected': { variant: 'destructive', color: 'bg-red-100 text-red-800' },
      'Hired': { variant: 'default', color: 'bg-green-100 text-green-800' }
    }
    const config = statusConfig[status] || statusConfig['New']
    return (
      <Badge variant={config.variant} className={`${config.color}`}>
        {status}
      </Badge>
    )
  }

  const formatSalary = (salary) => {
    if (!salary) return 'Not specified'
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(salary)
  }

  const formatSkills = (skills) => {
    if (!skills) return []
    if (typeof skills === 'string') {
      return skills.split(',').map(skill => skill.trim()).filter(Boolean)
    }
    return Array.isArray(skills) ? skills : []
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/candidates')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Candidates
          </Button>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <span className="ml-2">Loading candidate details...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/candidates')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Candidates
          </Button>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-destructive">
              <h3 className="font-medium mb-2">Error Loading Candidate</h3>
              <p>{error}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!currentCandidate) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/candidates')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Candidates
          </Button>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-muted-foreground">
              <User className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <h3 className="font-medium mb-2">Candidate Not Found</h3>
              <p>The candidate you're looking for doesn't exist or has been removed.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/candidates')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Candidates
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {currentCandidate.firstName} {currentCandidate.lastName}
            </h1>
            <p className="text-muted-foreground">{currentCandidate.email}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {currentCandidate.resumeUrl && (
            <Button variant="outline" onClick={handleResumeDownload}>
              <Download className="h-4 w-4 mr-2" />
              Download Resume
            </Button>
          )}
          <Button onClick={handleEdit} className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600">
            <SquarePen className="h-4 w-4 mr-2" />
            Edit Profile
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Personal Information */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Email</p>
                    <p className="text-sm text-muted-foreground">{currentCandidate.email}</p>
                  </div>
                </div>
                {currentCandidate.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Phone</p>
                      <p className="text-sm text-muted-foreground">{currentCandidate.phone}</p>
                    </div>
                  </div>
                )}
                {currentCandidate.currentLocation && (
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Location</p>
                      <p className="text-sm text-muted-foreground">{currentCandidate.currentLocation}</p>
                    </div>
                  </div>
                )}
                {currentCandidate.source && (
                  <div className="flex items-center gap-3">
                    <Building className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Source</p>
                      <p className="text-sm text-muted-foreground">{currentCandidate.source}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Professional Information */}
          <Card>
            <CardHeader>
              <CardTitle>Professional Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentCandidate.totalExperience !== undefined && (
                  <div className="flex items-center gap-3">
                    <Briefcase className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Experience</p>
                      <p className="text-sm text-muted-foreground">
                        {currentCandidate.totalExperience} year{currentCandidate.totalExperience !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                )}
                {currentCandidate.expectedSalary && (
                  <div className="flex items-center gap-3">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Expected Salary</p>
                      <p className="text-sm text-muted-foreground">
                        {formatSalary(currentCandidate.expectedSalary)}
                      </p>
                    </div>
                  </div>
                )}
                {currentCandidate.noticePeriod && (
                  <div className="flex items-center gap-3">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Notice Period</p>
                      <p className="text-sm text-muted-foreground">{currentCandidate.noticePeriod}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Skills */}
              {(currentCandidate.primarySkills || currentCandidate.otherSkills) && (
                <div className="space-y-3">
                  {currentCandidate.primarySkills && (
                    <div>
                      <p className="text-sm font-medium mb-2">Primary Skills</p>
                      <div className="flex flex-wrap gap-2">
                        {formatSkills(currentCandidate.primarySkills).map((skill, index) => (
                          <Badge key={index} variant="secondary">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {currentCandidate.otherSkills && (
                    <div>
                      <p className="text-sm font-medium mb-2">Other Skills</p>
                      <div className="flex flex-wrap gap-2">
                        {formatSkills(currentCandidate.otherSkills).map((skill, index) => (
                          <Badge key={index} variant="outline">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Notes */}
              {(currentCandidate.recruiterNotes || currentCandidate.notes) && (
                <div>
                  <p className="text-sm font-medium mb-2">Notes</p>
                  <p className="text-sm text-muted-foreground">
                    {currentCandidate.recruiterNotes || currentCandidate.notes}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Status & Actions */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Current Status</p>
                  {getStatusBadge(currentCandidate.status)}
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Candidate ID</p>
                  <p className="text-sm font-mono text-muted-foreground">
                    {currentCandidate.candidate_code || currentCandidate.id}
                  </p>
                </div>
                {currentCandidate.createdAt && (
                  <div>
                    <p className="text-sm font-medium mb-2">Added Date</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {new Date(currentCandidate.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full" onClick={handleEdit}>
                <Edit className="h-4 w-4 mr-2" />
                Edit Profile
              </Button>
              {currentCandidate.resumeUrl && (
                <Button variant="outline" className="w-full" onClick={handleResumeDownload}>
                  <Download className="h-4 w-4 mr-2" />
                  Download Resume
                </Button>
              )}
              <Button variant="outline" className="w-full" asChild>
                <Link to="/candidates/mappings">
                  <Building className="h-4 w-4 mr-2" />
                  Job Mappings
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default CandidateDetailsPage