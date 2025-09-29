import React, { useState, useMemo, useCallback } from 'react'
import 'react-resizable/css/styles.css'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Resizable } from 'react-resizable'
import { DndProvider, useDrag, useDrop } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import ColumnSettingsPanel from '@/components/candidates/ColumnSettingsPanel'
import {
  Eye,
  Edit,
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
  FileText,
  Star,
  MessageSquare,
  DollarSign,
  Target,
  GripVertical
} from 'lucide-react'

const ConfigurableApplicationsTable = ({ applications, loading }) => {
  const navigate = useNavigate()
  const [sortField, setSortField] = useState('')
  const [sortDirection, setSortDirection] = useState('asc')

  // Define all available columns for applications
  const allColumns = [
    {
      id: 'applicationId',
      label: 'Application ID',
      width: 140,
      minWidth: 100,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'candidateName',
      label: 'Candidate Name',
      width: 200,
      minWidth: 150,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'candidateEmail',
      label: 'Candidate Email',
      width: 220,
      minWidth: 180,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'candidatePhone',
      label: 'Phone Number',
      width: 140,
      minWidth: 120,
      sortable: false,
      defaultVisible: false
    },
    {
      id: 'jobTitle',
      label: 'Job Title',
      width: 200,
      minWidth: 150,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'jobDepartment',
      label: 'Department',
      width: 130,
      minWidth: 100,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'jobLocation',
      label: 'Job Location',
      width: 120,
      minWidth: 100,
      sortable: true,
      defaultVisible: false
    },
    {
      id: 'applicationStatus',
      label: 'Application Status',
      width: 140,
      minWidth: 120,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'currentStage',
      label: 'Current Stage',
      width: 150,
      minWidth: 120,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'appliedDate',
      label: 'Applied Date',
      width: 120,
      minWidth: 100,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'lastUpdated',
      label: 'Last Updated',
      width: 120,
      minWidth: 100,
      sortable: true,
      defaultVisible: false
    },
    {
      id: 'source',
      label: 'Application Source',
      width: 140,
      minWidth: 120,
      sortable: true,
      defaultVisible: false
    },
    {
      id: 'score',
      label: 'Score/Rating',
      width: 110,
      minWidth: 90,
      sortable: true,
      defaultVisible: false
    },
    {
      id: 'experience',
      label: 'Experience',
      width: 110,
      minWidth: 90,
      sortable: true,
      defaultVisible: false
    },
    {
      id: 'skills',
      label: 'Key Skills',
      width: 200,
      minWidth: 150,
      sortable: false,
      defaultVisible: false
    },
    {
      id: 'salary',
      label: 'Expected Salary',
      width: 130,
      minWidth: 110,
      sortable: true,
      defaultVisible: false
    },
    {
      id: 'noticePeriod',
      label: 'Notice Period',
      width: 120,
      minWidth: 100,
      sortable: false,
      defaultVisible: false
    },
    {
      id: 'notes',
      label: 'Notes',
      width: 180,
      minWidth: 150,
      sortable: false,
      defaultVisible: false
    },
    {
      id: 'actions',
      label: 'Actions',
      width: 120,
      minWidth: 80,
      sortable: false,
      defaultVisible: true
    }
  ]

  // Initialize visible columns from localStorage or defaults
  const [visibleColumns, setVisibleColumns] = useState(() => {
    const saved = localStorage.getItem('applications-visible-columns')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch {
        return allColumns.filter(col => col.defaultVisible).map(col => col.id)
      }
    }
    return allColumns.filter(col => col.defaultVisible).map(col => col.id)
  })

  // Initialize column order from localStorage or defaults
  const [columnOrder, setColumnOrder] = useState(() => {
    const saved = localStorage.getItem('applications-column-order')
    if (saved) {
      try {
        const savedOrder = JSON.parse(saved)
        // Ensure all columns are present
        const allColumnIds = allColumns.map(col => col.id)
        const missingColumns = allColumnIds.filter(id => !savedOrder.includes(id))
        return [...savedOrder, ...missingColumns]
      } catch {
        return allColumns.map(col => col.id)
      }
    }
    return allColumns.map(col => col.id)
  })

  // Initialize column widths from localStorage or defaults
  const [columnWidths, setColumnWidths] = useState(() => {
    const saved = localStorage.getItem('applications-column-widths')
    if (saved) {
      try {
        const savedWidths = JSON.parse(saved)
        // Merge with defaults for any missing columns
        const defaultWidths = allColumns.reduce((acc, col) => {
          acc[col.id] = col.width
          return acc
        }, {})
        return { ...defaultWidths, ...savedWidths }
      } catch {
        return allColumns.reduce((acc, col) => {
          acc[col.id] = col.width
          return acc
        }, {})
      }
    }
    return allColumns.reduce((acc, col) => {
      acc[col.id] = col.width
      return acc
    }, {})
  })

  // Track resizing state
  const [resizingColumn, setResizingColumn] = useState(null)

  // Get ordered columns based on current order
  const orderedColumns = useMemo(() => {
    return columnOrder.map(id => allColumns.find(col => col.id === id)).filter(Boolean)
  }, [columnOrder])

  // Check if device supports touch (mobile/tablet)
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0

  // Handle column visibility changes
  const handleVisibilityChange = (columnId) => {
    const newVisibleColumns = visibleColumns.includes(columnId)
      ? visibleColumns.filter(id => id !== columnId)
      : [...visibleColumns, columnId]

    setVisibleColumns(newVisibleColumns)
    localStorage.setItem('applications-visible-columns', JSON.stringify(newVisibleColumns))
  }

  // Handle column reordering
  const handleColumnReorder = (newOrder) => {
    const newColumnOrder = newOrder.map(col => col.id)
    setColumnOrder(newColumnOrder)
    localStorage.setItem('applications-column-order', JSON.stringify(newColumnOrder))
  }

  // Handle column resize
  const handleColumnResize = useCallback((columnId, newWidth) => {
    const column = allColumns.find(col => col.id === columnId)
    const minWidth = column?.minWidth || 60
    const finalWidth = Math.max(newWidth, minWidth)

    setColumnWidths(prev => {
      const newWidths = { ...prev, [columnId]: finalWidth }
      localStorage.setItem('applications-column-widths', JSON.stringify(newWidths))
      return newWidths
    })
  }, [allColumns])

  // Reset columns to defaults
  const handleReset = () => {
    const defaultVisible = allColumns.filter(col => col.defaultVisible).map(col => col.id)
    const defaultOrder = allColumns.map(col => col.id)
    const defaultWidths = allColumns.reduce((acc, col) => {
      acc[col.id] = col.width
      return acc
    }, {})

    setVisibleColumns(defaultVisible)
    setColumnOrder(defaultOrder)
    setColumnWidths(defaultWidths)

    localStorage.removeItem('applications-visible-columns')
    localStorage.removeItem('applications-column-order')
    localStorage.removeItem('applications-column-widths')
  }

  // Column controls
  const toggleColumnVisibility = (columnId) => {
    handleVisibilityChange(columnId)
  }

  const resetColumns = () => {
    handleReset()
  }

  const getVisibleColumns = () => {
    return columnOrder.filter(col => visibleColumns.includes(col.id))
  }

  // Draggable header component for column reordering
  const DraggableHeader = ({ column, index }) => {
    const [{ isDragging }, drag, preview] = useDrag({
      type: 'column',
      item: { index, columnId: column.id },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    })

    const [, drop] = useDrop({
      accept: 'column',
      hover: (draggedItem) => {
        if (draggedItem.index !== index) {
          const newOrder = [...columnOrder]
          const draggedColumn = newOrder[draggedItem.index]
          newOrder.splice(draggedItem.index, 1)
          newOrder.splice(index, 0, draggedColumn)

          setColumnOrder(newOrder)
          localStorage.setItem('applications-column-order', JSON.stringify(newOrder))

          draggedItem.index = index
        }
      },
    })

    const currentWidth = columnWidths[column.id] || column.width

    // Disable resizing on touch devices for better mobile experience
    const ResizableWrapper = isTouchDevice ?
      ({ children }) => children :
      Resizable

    const resizableProps = isTouchDevice ? {} : {
      width: currentWidth,
      height: 0,
      onResize: (e, { size }) => {
        handleColumnResize(column.id, size.width)
      },
      onResizeStart: () => setResizingColumn(column.id),
      onResizeStop: () => setResizingColumn(null),
      draggableOpts: { enableUserSelectHack: false },
      resizeHandles: ['e']
    }

    return (
      <ResizableWrapper {...resizableProps}>
        <TableHead
          ref={(node) => drag(drop(node))}
          style={{
            width: currentWidth,
            minWidth: column.minWidth || 60,
            cursor: isDragging ? 'grabbing' : 'grab',
            userSelect: resizingColumn === column.id ? 'none' : 'auto'
          }}
          className={`
            relative select-none border-r border-border
            ${isDragging ? 'opacity-50' : ''}
            ${resizingColumn === column.id ? 'table-header-resizing' : ''}
          `}
        >
          <div className="flex items-center gap-2">
            <GripVertical className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            {column.sortable ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSort(column.id)}
                className="h-auto p-0 font-medium"
              >
                <span className="truncate">{column.label}</span>
                <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            ) : (
              <span className="truncate">{column.label}</span>
            )}
          </div>
        </TableHead>
      </ResizableWrapper>
    )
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
            >
              <Eye className="h-3 w-3" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleEdit(application.id)}
              title="Edit Application"
            >
              <Edit className="h-3 w-3" />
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
    <div className="space-y-4">
      {/* External Column Controls */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">
            Applications ({applications.length})
          </h3>
          <p className="text-sm text-muted-foreground">
            Showing {visibleColumns.length} of {allColumns.length} columns
          </p>
        </div>

        <ColumnSettingsPanel
          allColumns={orderedColumns}
          visibleColumns={visibleColumns}
          onVisibilityChange={handleVisibilityChange}
          onColumnReorder={handleColumnReorder}
          onReset={handleReset}
        />
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto min-w-full">
            <DndProvider backend={HTML5Backend}>
              <Table className="min-w-full table-auto">
                <TableHeader>
                  <TableRow className="group">
                    {orderedColumns.map((column, index) =>
                      visibleColumns.includes(column.id) && (
                        <DraggableHeader
                          key={column.id}
                          column={column}
                          index={columnOrder.indexOf(column.id)}
                        />
                      )
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedApplications.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={visibleColumns.length}
                        className="text-center py-12"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <FileText className="h-12 w-12 text-muted-foreground" />
                          <h3 className="text-lg font-semibold">No applications found</h3>
                          <p className="text-muted-foreground">
                            Applications will appear here once candidates apply for jobs.
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedApplications.map((application) => (
                      <TableRow key={application.id} className="hover:bg-muted/25">
                        {orderedColumns.map((column) =>
                          visibleColumns.includes(column.id) && (
                            <TableCell
                              key={`${application.id}-${column.id}`}
                              style={{
                                width: columnWidths[column.id] || column.width,
                                minWidth: column.minWidth || 60
                              }}
                            >
                              {renderCell(column, application)}
                            </TableCell>
                          )
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </DndProvider>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ConfigurableApplicationsTable