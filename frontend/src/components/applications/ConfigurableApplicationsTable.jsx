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
  Sparkles,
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
  FileText,
  Star,
  MessageSquare,
  DollarSign,
  Target,
  GripVertical,
  Download
} from 'lucide-react'

const ConfigurableApplicationsTable = ({ applications, loading, headerContent }) => {
  const navigate = useNavigate()
  const [sortField, setSortField] = useState('')
  const [sortDirection, setSortDirection] = useState('asc')

  // Advanced features state
  const [selectedRows, setSelectedRows] = useState([])
  const [expandedRows, setExpandedRows] = useState([])
  const [hoveredRow, setHoveredRow] = useState(null)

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

  // Bulk operation handlers
  const handleExportSelected = () => {
    const selectedApplications = applications.filter(app => selectedRows.includes(app.id))

    if (selectedApplications.length === 0) {
      alert('Please select applications to export')
      return
    }

    try {
      // Prepare CSV headers
      const headers = [
        'Application ID',
        'Application Code',
        'Candidate First Name',
        'Candidate Last Name',
        'Candidate Email',
        'Candidate Phone',
        'Job Title',
        'Department',
        'Job Location',
        'Application Status',
        'Current Stage',
        'Applied Date',
        'Last Updated',
        'Source',
        'Score',
        'Experience',
        'Primary Skills',
        'Expected Salary',
        'Notice Period',
        'Notes'
      ]

      // Prepare CSV data
      const csvData = selectedApplications.map(application => [
        application.id || '',
        application.application_code || '',
        application.candidate?.firstName || '',
        application.candidate?.lastName || '',
        application.candidate?.email || '',
        application.candidate?.phone || '',
        application.job?.title || application.jobTitle || '',
        application.job?.department || '',
        application.job?.location || '',
        application.status || '',
        application.currentStage || '',
        application.appliedDate ? new Date(application.appliedDate).toLocaleDateString() : '',
        application.updatedAt ? new Date(application.updatedAt).toLocaleDateString() : '',
        application.source || '',
        application.score || '',
        application.candidate?.totalExperience || '',
        application.candidate?.primarySkills || '',
        application.candidate?.expectedSalary || '',
        application.candidate?.noticePeriod || '',
        application.notes || ''
      ])

      // Convert to CSV format
      const csvContent = [headers, ...csvData]
        .map(row => row.map(field => `"${field}"`).join(','))
        .join('\n')

      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `selected_applications_${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      console.log(`Exported ${selectedApplications.length} applications to CSV`)

      // Clear selection and show success message
      setSelectedRows([])
      alert(`Successfully exported ${selectedApplications.length} application(s) to CSV file!`)
    } catch (error) {
      console.error('Export failed:', error)
      alert(`Failed to export applications: ${error.message}. Please try again.`)
    }
  }

  const handleBulkDelete = async () => {
    if (selectedRows.length === 0) {
      alert('Please select applications to delete')
      return
    }

    const confirmMessage = `Are you sure you want to delete ${selectedRows.length} application(s)?\n\nThis action cannot be undone.`

    if (!confirm(confirmMessage)) {
      return
    }

    let successCount = 0
    let failCount = 0
    const errors = []

    for (const applicationId of selectedRows) {
      try {
        const response = await fetch(`http://localhost:5000/api/v1/applications/${applicationId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        })

        const result = await response.json()

        if (result.success) {
          successCount++
        } else {
          failCount++
          errors.push(`Application ${applicationId}: ${result.message}`)
        }
      } catch (error) {
        failCount++
        errors.push(`Application ${applicationId}: ${error.message}`)
      }
    }

    // Clear selection
    setSelectedRows([])

    // Show results
    let message = `Bulk delete completed:\n✓ ${successCount} deleted successfully`
    if (failCount > 0) {
      message += `\n✗ ${failCount} failed`
      if (errors.length > 0) {
        message += `\n\nErrors:\n${errors.slice(0, 5).join('\n')}`
        if (errors.length > 5) {
          message += `\n... and ${errors.length - 5} more errors`
        }
      }
    }

    alert(message)

    // Refresh the applications list
    window.location.reload()
  }

  // Enhanced status badge styling with colors and icons
  const getStatusBadge = (status) => {
    const statusConfig = {
      'applied': {
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        icon: '📝',
        label: 'Applied'
      },
      'screening': {
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        icon: '🔍',
        label: 'Screening'
      },
      'interviewing': {
        color: 'bg-purple-100 text-purple-800 border-purple-200',
        icon: '💬',
        label: 'Interviewing'
      },
      'interviewed': {
        color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
        icon: '✅',
        label: 'Interviewed'
      },
      'offer': {
        color: 'bg-green-100 text-green-800 border-green-200',
        icon: '🎁',
        label: 'Offer'
      },
      'hired': {
        color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        icon: '🎉',
        label: 'Hired'
      },
      'rejected': {
        color: 'bg-red-100 text-red-800 border-red-200',
        icon: '❌',
        label: 'Rejected'
      },
      'withdrawn': {
        color: 'bg-gray-100 text-gray-800 border-gray-200',
        icon: '🚪',
        label: 'Withdrawn'
      },
      'on_hold': {
        color: 'bg-orange-100 text-orange-800 border-orange-200',
        icon: '⏸️',
        label: 'On Hold'
      }
    }

    const config = statusConfig[status?.toLowerCase()] || statusConfig['applied']
    return (
      <Badge className={`text-xs font-medium border ${config.color}`}>
        <span className="mr-1">{config.icon}</span>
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
        const isHovered = hoveredRow === application.id
        return (
          <div className="flex gap-1 items-center justify-end">
            <div className={`flex gap-1 transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleView(application.id)}
                title="View Application"
                className="h-7 w-7 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleEdit(application.id)}
                title="Edit Application"
                className="h-7 w-7 p-0 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
              >
                <SquarePen className="h-3.5 w-3.5" />
              </Button>
            </div>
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

  // Column settings panel component to be embedded in header
  const columnSettingsSection = (
    <div className="border-t border-border pt-3 mt-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium text-muted-foreground">
              Showing {visibleColumns.length} of {allColumns.length} columns
            </span>
            {visibleColumns.length < allColumns.length && (
              <Badge variant="outline" className="text-xs">
                {allColumns.length - visibleColumns.length} hidden
              </Badge>
            )}
          </div>
        </div>
        <ColumnSettingsPanel
          allColumns={orderedColumns}
          visibleColumns={visibleColumns}
          onVisibilityChange={handleVisibilityChange}
          onColumnReorder={handleColumnReorder}
          onReset={handleReset}
        />
      </div>
    </div>
  )

  return (
    <div className="space-y-4">
      {/* Integrated Header with Column Settings */}
      {headerContent ? (
        <div>
          {React.cloneElement(headerContent, {
            children: (
              <>
                {headerContent.props.children}
                <CardContent className="px-4 pb-4 pt-0">
                  {columnSettingsSection}
                </CardContent>
              </>
            )
          })}
        </div>
      ) : (
        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-3">
            {columnSettingsSection}
          </CardContent>
        </Card>
      )}

      {/* Table */}
      <Card className="overflow-hidden">
        {/* Bulk Actions Bar */}
        {selectedRows.length > 0 && (
          <div className="bg-blue-50 border-b border-blue-200 px-4 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-blue-900">
                {selectedRows.length} application(s) selected
              </span>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleExportSelected}
                className="bg-white hover:bg-blue-50"
              >
                <Download className="mr-1 h-3 w-3" />
                Export Selected
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={handleBulkDelete}
              >
                <Trash2 className="mr-1 h-3 w-3" />
                Delete Selected
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSelectedRows([])}
                className="text-blue-600 hover:text-blue-700"
              >
                Clear
              </Button>
            </div>
          </div>
        )}

        <CardContent className="p-0">
          <div className="overflow-x-auto min-w-full">
            <DndProvider backend={HTML5Backend}>
              <Table className="min-w-full table-auto">
                <TableHeader>
                  <TableRow className="group">
                    {/* Checkbox column for select all */}
                    <TableHead className="w-12 sticky left-0 bg-background z-10 border-r">
                      <input
                        type="checkbox"
                        checked={sortedApplications.length > 0 && selectedRows.length === sortedApplications.length}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedRows(sortedApplications.map(app => app.id))
                          } else {
                            setSelectedRows([])
                          }
                        }}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                    </TableHead>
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
                        colSpan={visibleColumns.length + 1}
                        className="text-center py-12"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <FileText className="h-12 w-12 text-muted-foreground opacity-50" />
                          <h3 className="text-lg font-semibold text-muted-foreground">No applications found</h3>
                          <p className="text-sm text-muted-foreground">
                            Applications will appear here once candidates apply for jobs.
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedApplications.map((application, idx) => (
                      <TableRow
                        key={application.id}
                        className={`
                          transition-colors duration-100
                          ${selectedRows.includes(application.id) ? 'bg-blue-50/50 border-l-2 border-l-blue-500' : ''}
                          ${hoveredRow === application.id ? 'bg-muted/40' : ''}
                          ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}
                          hover:bg-muted/50
                        `}
                        onMouseEnter={() => setHoveredRow(application.id)}
                        onMouseLeave={() => setHoveredRow(null)}
                      >
                        {/* Checkbox column */}
                        <TableCell className="w-12 sticky left-0 bg-inherit z-10 border-r">
                          <input
                            type="checkbox"
                            checked={selectedRows.includes(application.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedRows([...selectedRows, application.id])
                              } else {
                                setSelectedRows(selectedRows.filter(id => id !== application.id))
                              }
                            }}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </TableCell>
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