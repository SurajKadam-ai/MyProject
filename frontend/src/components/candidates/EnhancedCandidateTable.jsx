import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { deleteCandidate } from '@/store/slices/candidatesSlice'
import { canDeleteCandidate, getAllowedActions, formatCandidateName } from './CandidateBusinessRules'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu'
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
  ArrowUpDown,
  Settings,
  ChevronDown,
  FileText
} from 'lucide-react'

const EnhancedCandidateTable = ({ candidates, loading }) => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [sortField, setSortField] = useState('')
  const [sortDirection, setSortDirection] = useState('asc')

  // Define all available columns with their configuration
  const allColumns = [
    {
      id: 'candidateId',
      label: 'Candidate ID',
      width: 'w-32',
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'fullName',
      label: 'Full Name',
      width: 'w-48',
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'email',
      label: 'Email',
      width: 'w-64',
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'phone',
      label: 'Contact Number',
      width: 'w-40',
      sortable: false,
      defaultVisible: true
    },
    {
      id: 'source',
      label: 'Source',
      width: 'w-32',
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'status',
      label: 'Current Status',
      width: 'w-36',
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'jobMappings',
      label: 'Job Requisition(s) Mapped',
      width: 'w-64',
      sortable: false,
      defaultVisible: true
    },
    {
      id: 'experience',
      label: 'Years of Experience',
      width: 'w-36',
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'skills',
      label: 'Key Skills',
      width: 'w-64',
      sortable: false,
      defaultVisible: true
    },
    {
      id: 'currentLocation',
      label: 'Current Location',
      width: 'w-48',
      sortable: true,
      defaultVisible: false
    },
    {
      id: 'preferredLocation',
      label: 'Preferred Location',
      width: 'w-48',
      sortable: false,
      defaultVisible: false
    },
    {
      id: 'resume',
      label: 'Resume',
      width: 'w-24',
      sortable: false,
      defaultVisible: true
    },
    {
      id: 'dateAdded',
      label: 'Date Added',
      width: 'w-32',
      sortable: true,
      defaultVisible: false
    },
    {
      id: 'lastUpdated',
      label: 'Last Updated',
      width: 'w-32',
      sortable: true,
      defaultVisible: false
    },
    {
      id: 'actions',
      label: 'Actions',
      width: 'w-32',
      sortable: false,
      defaultVisible: true
    }
  ]

  // Column visibility state
  const [visibleColumns, setVisibleColumns] = useState(() => {
    // Initialize with default visible columns
    return allColumns.filter(col => col.defaultVisible).map(col => col.id)
  })

  // Toggle column visibility
  const toggleColumnVisibility = (columnId) => {
    setVisibleColumns(prev => {
      if (prev.includes(columnId)) {
        return prev.filter(id => id !== columnId)
      } else {
        return [...prev, columnId]
      }
    })
  }

  // Get visible columns configuration
  const getVisibleColumns = () => {
    return allColumns.filter(col => visibleColumns.includes(col.id))
  }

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
    if (sortField === 'fullName') {
      aVal = `${a.firstName} ${a.lastName}`
      bVal = `${b.firstName} ${b.lastName}`
    }

    if (sortField === 'currentLocation') {
      aVal = a.currentLocation || ''
      bVal = b.currentLocation || ''
    }

    if (sortField === 'experience') {
      aVal = parseFloat(a.totalExperience) || 0
      bVal = parseFloat(b.totalExperience) || 0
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
      'New': { variant: 'secondary', label: 'New' },
      'In Progress': { variant: 'outline', label: 'In Progress' },
      'Interview Scheduled': { variant: 'default', label: 'Interview Scheduled' },
      'On Hold': { variant: 'secondary', label: 'On Hold' },
      'Offered': { variant: 'default', label: 'Offered' },
      'Rejected': { variant: 'destructive', label: 'Rejected' },
      'Hired': { variant: 'default', label: 'Hired' }
    }

    const config = statusConfig[status] || statusConfig['New']
    return (
      <Badge variant={config.variant} className="text-xs">
        {config.label}
      </Badge>
    )
  }

  // Source badge styling
  const getSourceBadge = (source) => {
    const sourceColors = {
      'Referral': 'bg-green-100 text-green-800',
      'Career Site': 'bg-orange-100 text-orange-800',
      'Job Board': 'bg-blue-100 text-blue-800',
      'Social Media': 'bg-pink-100 text-pink-800',
      'Campus': 'bg-yellow-100 text-yellow-800',
      'Agency': 'bg-purple-100 text-purple-800',
      'Other': 'bg-gray-100 text-gray-800'
    }

    const colorClass = sourceColors[source] || 'bg-gray-100 text-gray-800'

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
        {source || 'Unknown'}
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
    if (!skills) return 'No skills listed'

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
      } catch (error) {
        alert(`Failed to delete candidate: ${error}`)
      }
    }
  }

  const handleResumeDownload = (resumeUrl, candidateName) => {
    if (resumeUrl) {
      window.open(resumeUrl, '_blank')
    } else {
      alert(`No resume available for ${candidateName}`)
    }
  }

  // Cell renderers for each column
  const renderCell = (column, candidate) => {
    switch (column.id) {
      case 'candidateId':
        return (
          <span className="font-mono text-sm text-muted-foreground">
            {candidate.candidate_code || candidate.id?.slice(-8) || 'N/A'}
          </span>
        )

      case 'fullName':
        return (
          <Button
            variant="link"
            className="h-auto p-0 text-left font-medium text-primary"
            onClick={() => handleView(candidate.id)}
          >
            {candidate.firstName} {candidate.lastName}
          </Button>
        )

      case 'email':
        return (
          <div className="flex items-center text-sm">
            <Mail className="mr-2 h-3 w-3 text-muted-foreground" />
            <span className="truncate">{candidate.email}</span>
          </div>
        )

      case 'phone':
        return candidate.phone ? (
          <div className="flex items-center text-sm">
            <Phone className="mr-2 h-3 w-3 text-muted-foreground" />
            {candidate.phone}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">No phone</span>
        )

      case 'source':
        return getSourceBadge(candidate.source)

      case 'status':
        return getStatusBadge(candidate.status)

      case 'jobMappings':
        return (
          <div className="space-y-1">
            {candidate.jobMappings && candidate.jobMappings.length > 0 ? (
              candidate.jobMappings.slice(0, 2).map((mapping, index) => (
                <div key={index} className="text-sm">
                  <span className="font-mono text-xs text-muted-foreground">
                    {mapping.jobId?.slice(-6)}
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
        )

      case 'experience':
        return (
          <div className="flex items-center text-sm">
            <Briefcase className="mr-2 h-3 w-3 text-muted-foreground" />
            {formatExperience(candidate.totalExperience)}
          </div>
        )

      case 'skills':
        return (
          <div className="text-sm max-w-xs">
            {formatSkills(candidate.primarySkills)}
          </div>
        )

      case 'currentLocation':
        return candidate.currentLocation ? (
          <div className="flex items-center text-sm">
            <MapPin className="mr-2 h-3 w-3 text-muted-foreground" />
            {candidate.currentLocation}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">Not specified</span>
        )

      case 'preferredLocation':
        return candidate.preferredLocation ? (
          <div className="text-sm">
            {candidate.preferredLocation}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">Not specified</span>
        )

      case 'resume':
        return candidate.resumeUrl ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleResumeDownload(candidate.resumeUrl, `${candidate.firstName} ${candidate.lastName}`)}
            title="Download Resume"
          >
            <FileText className="h-3 w-3" />
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">No resume</span>
        )

      case 'dateAdded':
        return candidate.createdAt ? (
          <div className="flex items-center text-sm">
            <Calendar className="mr-2 h-3 w-3 text-muted-foreground" />
            {new Date(candidate.createdAt).toLocaleDateString()}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">N/A</span>
        )

      case 'lastUpdated':
        return candidate.updatedAt ? (
          <div className="flex items-center text-sm">
            <Clock className="mr-2 h-3 w-3 text-muted-foreground" />
            {new Date(candidate.updatedAt).toLocaleDateString()}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">N/A</span>
        )

      case 'actions':
        const allowedActions = getAllowedActions(candidate)
        const deleteCheck = canDeleteCandidate(candidate)
        return (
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
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleDelete(candidate)}
              title={deleteCheck.canDelete ? "Delete Candidate" : deleteCheck.reason}
              disabled={!allowedActions.delete}
              className={!allowedActions.delete ? 'opacity-50 cursor-not-allowed' : 'text-red-600 hover:text-red-700 hover:bg-red-50'}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        )

      default:
        return null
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

  const visibleColumnsConfig = getVisibleColumns()

  return (
    <Card>
      {/* Column Controls */}
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">
            Candidates ({candidates.length})
          </CardTitle>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Settings className="mr-2 h-4 w-4" />
                Columns ({visibleColumns.length})
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Toggle Columns</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {allColumns.map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  checked={visibleColumns.includes(column.id)}
                  onCheckedChange={() => toggleColumnVisibility(column.id)}
                >
                  {column.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr className="border-b">
                {visibleColumnsConfig.map((column) => (
                  <th key={column.id} className={`text-left p-4 font-medium ${column.width}`}>
                    {column.sortable ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSort(column.id)}
                        className="h-auto p-0 font-medium"
                      >
                        {column.label}
                        <ArrowUpDown className="ml-1 h-3 w-3" />
                      </Button>
                    ) : (
                      column.label
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedCandidates.map((candidate) => (
                <tr key={candidate.id} className="border-b hover:bg-muted/25">
                  {visibleColumnsConfig.map((column) => (
                    <td key={column.id} className={`p-4 ${column.width}`}>
                      {renderCell(column, candidate)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

export default EnhancedCandidateTable