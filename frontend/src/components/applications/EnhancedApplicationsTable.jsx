import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
  FileText,
  Star,
  MessageSquare,
  DollarSign,
  Target
} from 'lucide-react'

const EnhancedApplicationsTable = ({ applications, loading }) => {
  const navigate = useNavigate()
  const [sortField, setSortField] = useState('')
  const [sortDirection, setSortDirection] = useState('asc')

  // Define all available columns for applications
  const allColumns = [
    {
      id: 'applicationId',
      label: 'Application ID',
      width: 'w-32',
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'candidateName',
      label: 'Candidate Name',
      width: 'w-48',
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'candidateEmail',
      label: 'Candidate Email',
      width: 'w-64',
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'candidatePhone',
      label: 'Phone Number',
      width: 'w-40',
      sortable: false,
      defaultVisible: false
    },
    {
      id: 'jobTitle',
      label: 'Job Title',
      width: 'w-64',
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'jobDepartment',
      label: 'Department',
      width: 'w-32',
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'jobLocation',
      label: 'Job Location',
      width: 'w-32',
      sortable: true,
      defaultVisible: false
    },
    {
      id: 'applicationStatus',
      label: 'Application Status',
      width: 'w-36',
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'currentStage',
      label: 'Current Stage',
      width: 'w-40',
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'appliedDate',
      label: 'Applied Date',
      width: 'w-32',
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'lastUpdated',
      label: 'Last Updated',
      width: 'w-32',
      sortable: true,
      defaultVisible: false
    },
    {
      id: 'source',
      label: 'Application Source',
      width: 'w-36',
      sortable: true,
      defaultVisible: false
    },
    {
      id: 'score',
      label: 'Score/Rating',
      width: 'w-28',
      sortable: true,
      defaultVisible: false
    },
    {
      id: 'experience',
      label: 'Experience',
      width: 'w-28',
      sortable: true,
      defaultVisible: false
    },
    {
      id: 'skills',
      label: 'Key Skills',
      width: 'w-64',
      sortable: false,
      defaultVisible: false
    },
    {
      id: 'salary',
      label: 'Expected Salary',
      width: 'w-32',
      sortable: true,
      defaultVisible: false
    },
    {
      id: 'noticePeriod',
      label: 'Notice Period',
      width: 'w-32',
      sortable: false,
      defaultVisible: false
    },
    {
      id: 'notes',
      label: 'Notes',
      width: 'w-48',
      sortable: false,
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

  // Sort applications
  const sortedApplications = [...applications].sort((a, b) => {
    if (!sortField) return 0

    let aVal = a[sortField]
    let bVal = b[sortField]

    // Handle nested fields
    if (sortField === 'candidateName') {
      aVal = `${a.candidate?.firstName || ''} ${a.candidate?.lastName || ''}`
      bVal = `${b.candidate?.firstName || ''} ${b.candidate?.lastName || ''}`
    }

    if (sortField === 'candidateEmail') {
      aVal = a.candidate?.email || ''
      bVal = b.candidate?.email || ''
    }

    if (sortField === 'jobTitle') {
      aVal = a.job?.title || ''
      bVal = b.job?.title || ''
    }

    if (sortField === 'jobDepartment') {
      aVal = a.job?.department || ''
      bVal = b.job?.department || ''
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
      'applied': { variant: 'secondary', label: 'Applied' },
      'screening': { variant: 'outline', label: 'Screening' },
      'interviewing': { variant: 'default', label: 'Interviewing' },
      'interviewed': { variant: 'default', label: 'Interviewed' },
      'offer': { variant: 'default', label: 'Offer' },
      'hired': { variant: 'default', label: 'Hired' },
      'rejected': { variant: 'destructive', label: 'Rejected' },
      'withdrawn': { variant: 'secondary', label: 'Withdrawn' }
    }

    const config = statusConfig[status] || statusConfig['applied']
    return (
      <Badge variant={config.variant} className="text-xs">
        {config.label}
      </Badge>
    )
  }

  // Source badge styling
  const getSourceBadge = (source) => {
    const sourceColors = {
      'Career Site': 'bg-orange-100 text-orange-800',
      'Job Board': 'bg-blue-100 text-blue-800',
      'Referral': 'bg-green-100 text-green-800',
      'Social Media': 'bg-pink-100 text-pink-800',
      'Agency': 'bg-purple-100 text-purple-800',
      'Direct Application': 'bg-gray-100 text-gray-800'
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

  // Format skills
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

  // Format currency
  const formatSalary = (salary) => {
    if (!salary) return 'Not specified'
    return `$${salary.toLocaleString()}`
  }

  // Handle actions
  const handleView = (applicationId) => {
    navigate(`/applications/${applicationId}`)
  }

  const handleEdit = (applicationId) => {
    navigate(`/applications/${applicationId}/edit`)
  }

  // Cell renderers for each column
  const renderCell = (column, application) => {
    switch (column.id) {
      case 'applicationId':
        return (
          <span className="font-mono text-sm text-muted-foreground">
            {application.application_code || application.id?.slice(-8) || 'N/A'}
          </span>
        )

      case 'candidateName':
        return (
          <Button
            variant="link"
            className="h-auto p-0 text-left font-medium text-primary"
            onClick={() => navigate(`/candidates/${application.candidateId}`)}
          >
            {application.candidate?.firstName} {application.candidate?.lastName}
          </Button>
        )

      case 'candidateEmail':
        return (
          <div className="flex items-center text-sm">
            <Mail className="mr-2 h-3 w-3 text-muted-foreground" />
            <span className="truncate">{application.candidate?.email || 'N/A'}</span>
          </div>
        )

      case 'candidatePhone':
        return application.candidate?.phone ? (
          <div className="flex items-center text-sm">
            <Phone className="mr-2 h-3 w-3 text-muted-foreground" />
            {application.candidate.phone}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">No phone</span>
        )

      case 'jobTitle':
        return (
          <Button
            variant="link"
            className="h-auto p-0 text-left font-medium text-primary"
            onClick={() => navigate(`/jobs/${application.jobRequisitionId}`)}
          >
            {application.job?.title || application.jobTitle || 'N/A'}
          </Button>
        )

      case 'jobDepartment':
        return (
          <div className="flex items-center text-sm">
            <Building className="mr-2 h-3 w-3 text-muted-foreground" />
            {application.job?.department || 'N/A'}
          </div>
        )

      case 'jobLocation':
        return application.job?.location ? (
          <div className="flex items-center text-sm">
            <MapPin className="mr-2 h-3 w-3 text-muted-foreground" />
            {application.job.location}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">Not specified</span>
        )

      case 'applicationStatus':
        return getStatusBadge(application.status)

      case 'currentStage':
        return (
          <div className="flex items-center text-sm">
            <Target className="mr-2 h-3 w-3 text-muted-foreground" />
            {application.currentStage || 'Initial Review'}
          </div>
        )

      case 'appliedDate':
        return application.appliedDate ? (
          <div className="flex items-center text-sm">
            <Calendar className="mr-2 h-3 w-3 text-muted-foreground" />
            {new Date(application.appliedDate).toLocaleDateString()}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">N/A</span>
        )

      case 'lastUpdated':
        return application.updatedAt ? (
          <div className="flex items-center text-sm">
            <Clock className="mr-2 h-3 w-3 text-muted-foreground" />
            {new Date(application.updatedAt).toLocaleDateString()}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">N/A</span>
        )

      case 'source':
        return getSourceBadge(application.source)

      case 'score':
        return application.score ? (
          <div className="flex items-center text-sm">
            <Star className="mr-2 h-3 w-3 text-yellow-500" />
            {application.score}/100
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">Not scored</span>
        )

      case 'experience':
        return (
          <div className="flex items-center text-sm">
            <Briefcase className="mr-2 h-3 w-3 text-muted-foreground" />
            {formatExperience(application.candidate?.totalExperience)}
          </div>
        )

      case 'skills':
        return (
          <div className="text-sm max-w-xs">
            {formatSkills(application.candidate?.primarySkills)}
          </div>
        )

      case 'salary':
        return application.candidate?.expectedSalary ? (
          <div className="flex items-center text-sm">
            <DollarSign className="mr-2 h-3 w-3 text-muted-foreground" />
            {formatSalary(application.candidate.expectedSalary)}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">Not specified</span>
        )

      case 'noticePeriod':
        return (
          <div className="text-sm">
            {application.candidate?.noticePeriod || 'Not specified'}
          </div>
        )

      case 'notes':
        return application.notes ? (
          <div className="flex items-center text-sm">
            <MessageSquare className="mr-2 h-3 w-3 text-muted-foreground" />
            <span className="truncate max-w-xs">{application.notes}</span>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">No notes</span>
        )

      case 'actions':
        return (
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleView(application.id)}
              title="View Application"
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            >
              <Sparkles className="h-3 w-3" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleEdit(application.id)}
              title="Edit Application"
              className="text-amber-600 hover:text-amber-700 hover:bg-amber-50"
            >
              <SquarePen className="h-3 w-3" />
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
            <span className="ml-2">Loading applications...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (applications.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            <FileText className="mx-auto h-12 w-12 mb-4 opacity-50" />
            <h3 className="font-medium mb-2">No applications found</h3>
            <p>Applications will appear here once candidates apply for jobs.</p>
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
            Applications ({applications.length})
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
              {sortedApplications.map((application) => (
                <tr key={application.id} className="border-b hover:bg-muted/25">
                  {visibleColumnsConfig.map((column) => (
                    <td key={column.id} className={`p-4 ${column.width}`}>
                      {renderCell(column, application)}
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

export default EnhancedApplicationsTable