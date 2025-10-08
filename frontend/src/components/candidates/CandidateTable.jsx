import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { deleteCandidate } from '@/store/slices/candidatesSlice'
import { canDeleteCandidate, getAllowedActions, formatCandidateName } from './CandidateBusinessRules'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  Eye,
  Sparkles,
  Edit,
  SquarePen,
  Trash2,
  Download,
  ExternalLink,
  MapPin,
  Calendar,
  Clock,
  User,
  Briefcase,
  Mail,
  Phone,
  Building,
  ArrowUpDown
} from 'lucide-react'

const CandidateTable = ({ candidates, loading }) => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [sortField, setSortField] = useState('')
  const [sortDirection, setSortDirection] = useState('asc')

  // Sort handlers
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  // Sort candidates
  const sortedCandidates = [...candidates].sort((a, b) => {
    if (!sortField) return 0

    let aVal = a[sortField]
    let bVal = b[sortField]

    // Handle nested fields
    if (sortField === 'name') {
      aVal = `${a.firstName} ${a.lastName}`
      bVal = `${b.firstName} ${b.lastName}`
    }

    if (sortField === 'location') {
      aVal = a.address?.city || ''
      bVal = b.address?.city || ''
    }

    if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase()
      bVal = bVal.toLowerCase()
    }

    if (sortDirection === 'asc') {
      return aVal > bVal ? 1 : -1
    } else {
      return aVal < bVal ? 1 : -1
    }
  })

  // Status badge styling
  const getStatusBadge = (status) => {
    const statusConfig = {
      'active': { variant: 'default', label: 'Active' },
      'new': { variant: 'secondary', label: 'New' },
      'screening': { variant: 'outline', label: 'Screening' },
      'shortlisted': { variant: 'default', label: 'Shortlisted' },
      'interview-scheduled': { variant: 'default', label: 'Interview Scheduled' },
      'interviewed': { variant: 'default', label: 'Interviewed' },
      'rejected': { variant: 'destructive', label: 'Rejected' },
      'on-hold': { variant: 'secondary', label: 'On Hold' },
      'hired': { variant: 'default', label: 'Hired' },
      'inactive': { variant: 'secondary', label: 'Inactive' }
    }

    const config = statusConfig[status] || statusConfig['new']
    return (
      <Badge variant={config.variant} className="text-xs">
        {config.label}
      </Badge>
    )
  }

  // Source badge styling
  const getSourceBadge = (source) => {
    const sourceColors = {
      'referral': 'bg-green-100 text-green-800',
      'job-board': 'bg-blue-100 text-blue-800',
      'agency': 'bg-purple-100 text-purple-800',
      'career-page': 'bg-orange-100 text-orange-800',
      'linkedin': 'bg-blue-100 text-blue-800',
      'direct': 'bg-gray-100 text-gray-800',
      'social-media': 'bg-pink-100 text-pink-800',
      'career-fair': 'bg-yellow-100 text-yellow-800'
    }

    const colorClass = sourceColors[source] || 'bg-gray-100 text-gray-800'

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
        {source ? source.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Unknown'}
      </span>
    )
  }

  // Format experience
  const formatExperience = (experience) => {
    if (typeof experience === 'number') {
      return `${experience} year${experience !== 1 ? 's' : ''}`
    }
    return experience || 'Not specified'
  }

  // Format skills (show first 3, then +X more)
  const formatSkills = (skills) => {
    if (!skills || skills.length === 0) return 'No skills listed'

    const skillsArray = Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim())

    if (skillsArray.length <= 3) {
      return skillsArray.join(', ')
    }

    const displaySkills = skillsArray.slice(0, 3).join(', ')
    const remainingCount = skillsArray.length - 3
    return `${displaySkills} +${remainingCount} more`
  }

  // Handle actions
  const handleView = (candidateId) => {
    navigate(`/candidates/${candidateId}`)
  }

  const handleEdit = (candidateId) => {
    navigate(`/candidates/${candidateId}/edit`)
  }

  const handleDelete = async (candidate) => {
    const candidateName = formatCandidateName(candidate)
    const deleteCheck = canDeleteCandidate(candidate)

    if (!deleteCheck.canDelete) {
      alert(`Cannot delete candidate: ${deleteCheck.reason}`)
      return
    }

    if (window.confirm(`Are you sure you want to delete candidate "${candidateName}"? This action cannot be undone.`)) {
      try {
        await dispatch(deleteCandidate(candidate.id)).unwrap()
        // Success feedback could be added here
      } catch (error) {
        alert(`Failed to delete candidate: ${error}`)
      }
    }
  }

  const handleResumeDownload = (resumeUrl, candidateName) => {
    if (resumeUrl) {
      // In a real app, this would trigger a secure download
      window.open(resumeUrl, '_blank')
    } else {
      alert(`No resume available for ${candidateName}`)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-2">Loading candidates...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (candidates.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            <User className="mx-auto h-12 w-12 mb-4 opacity-50" />
            <h3 className="font-medium mb-2">No candidates found</h3>
            <p>Try adjusting your search filters or add new candidates.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr className="border-b">
                <th className="text-left p-4 font-medium">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort('id')}
                    className="h-auto p-0 font-medium"
                  >
                    Candidate ID
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </th>
                <th className="text-left p-4 font-medium">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort('name')}
                    className="h-auto p-0 font-medium"
                  >
                    Full Name
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </th>
                <th className="text-left p-4 font-medium">Contact</th>
                <th className="text-left p-4 font-medium">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort('source')}
                    className="h-auto p-0 font-medium"
                  >
                    Source
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </th>
                <th className="text-left p-4 font-medium">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort('status')}
                    className="h-auto p-0 font-medium"
                  >
                    Status
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </th>
                <th className="text-left p-4 font-medium">Job Mappings</th>
                <th className="text-left p-4 font-medium">Experience</th>
                <th className="text-left p-4 font-medium">Skills</th>
                <th className="text-left p-4 font-medium">Location</th>
                <th className="text-left p-4 font-medium">Resume</th>
                <th className="text-left p-4 font-medium">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort('createdAt')}
                    className="h-auto p-0 font-medium"
                  >
                    Date Added
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </th>
                <th className="text-left p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedCandidates.map((candidate) => (
                <tr key={candidate.id} className="border-b hover:bg-muted/25">
                  <td className="p-4">
                    <span className="font-mono text-sm text-muted-foreground">
                      {candidate.candidate_code || candidate.id.slice(-8)}
                    </span>
                  </td>
                  <td className="p-4">
                    <Button
                      variant="link"
                      className="h-auto p-0 text-left font-medium text-primary"
                      onClick={() => handleView(candidate.id)}
                    >
                      {candidate.firstName} {candidate.lastName}
                    </Button>
                  </td>
                  <td className="p-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm">
                        <Mail className="mr-1 h-3 w-3 text-muted-foreground" />
                        {candidate.email}
                      </div>
                      {candidate.phone && (
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Phone className="mr-1 h-3 w-3" />
                          {candidate.phone}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    {getSourceBadge(candidate.source)}
                  </td>
                  <td className="p-4">
                    {getStatusBadge(candidate.status)}
                  </td>
                  <td className="p-4">
                    <div className="space-y-1">
                      {candidate.jobMappings && candidate.jobMappings.length > 0 ? (
                        candidate.jobMappings.slice(0, 2).map((mapping, index) => (
                          <div key={index} className="text-sm">
                            <span className="font-mono text-xs text-muted-foreground">
                              {mapping.jobId.slice(-6)}
                            </span>
                            <span className="ml-1">{mapping.jobTitle}</span>
                          </div>
                        ))
                      ) : (
                        <span className="text-sm text-muted-foreground">No mappings</span>
                      )}
                      {candidate.jobMappings && candidate.jobMappings.length > 2 && (
                        <div className="text-xs text-muted-foreground">
                          +{candidate.jobMappings.length - 2} more
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center text-sm">
                      <Briefcase className="mr-1 h-3 w-3 text-muted-foreground" />
                      {formatExperience(candidate.experience)}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="text-sm max-w-xs">
                      {formatSkills(candidate.skills)}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="space-y-1">
                      {candidate.address && (
                        <div className="flex items-center text-sm">
                          <MapPin className="mr-1 h-3 w-3 text-muted-foreground" />
                          {candidate.address.city}, {candidate.address.state}
                        </div>
                      )}
                      {candidate.preferredLocation && (
                        <div className="text-xs text-muted-foreground">
                          Prefers: {candidate.preferredLocation}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    {candidate.resumeUrl ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleResumeDownload(candidate.resumeUrl, `${candidate.firstName} ${candidate.lastName}`)}
                      >
                        <Download className="h-3 w-3" />
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">No resume</span>
                    )}
                  </td>
                  <td className="p-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm">
                        <Calendar className="mr-1 h-3 w-3 text-muted-foreground" />
                        {new Date(candidate.createdAt).toLocaleDateString()}
                      </div>
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Clock className="mr-1 h-3 w-3" />
                        {new Date(candidate.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleView(candidate.id)}
                        title="View Profile"
                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      >
                        <Sparkles className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(candidate.id)}
                        title="Edit Profile"
                        className="text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                      >
                        <SquarePen className="h-3 w-3" />
                      </Button>
                      {(() => {
                        const allowedActions = getAllowedActions(candidate)
                        const deleteCheck = canDeleteCandidate(candidate)
                        return (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(candidate)}
                            title={deleteCheck.canDelete ? "Delete Candidate" : deleteCheck.reason}
                            disabled={!allowedActions.delete}
                            className={!allowedActions.delete ? 'opacity-50 cursor-not-allowed' : 'text-destructive hover:text-destructive'}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )
                      })()}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

export default CandidateTable