import React, { useState, useMemo, useCallback } from 'react'
import 'react-resizable/css/styles.css'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { deleteCandidate } from '@/store/slices/candidatesSlice'
import { canDeleteCandidate, getAllowedActions, formatCandidateName } from './CandidateBusinessRules'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Resizable } from 'react-resizable'
import { DndProvider, useDrag, useDrop } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import ColumnSettingsPanel from './ColumnSettingsPanel'
import {
  Eye,
  Sparkles,
  SquarePen,
  Trash2,
  Download,
  MapPin,
  Calendar,
  Clock,
  User,
  Briefcase,
  Mail,
  Phone,
  ArrowUpDown,
  FileText,
  GripVertical,
  AlertTriangle
} from 'lucide-react'

const ConfigurableCandidateTable = ({ candidates, loading, headerContent }) => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [sortField, setSortField] = useState('')
  const [sortDirection, setSortDirection] = useState('asc')

  // Cascade delete dialog state
  const [cascadeDialog, setCascadeDialog] = useState({
    isOpen: false,
    candidate: null,
    applications: [],
    applicationCount: 0
  })

  // Advanced features state
  const [selectedRows, setSelectedRows] = useState([])
  const [expandedRows, setExpandedRows] = useState([])
  const [hoveredRow, setHoveredRow] = useState(null)

  // Define all available columns with their configuration
  const allColumns = [
    {
      id: 'candidateId',
      label: 'Candidate ID',
      width: 140,
      minWidth: 100,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'fullName',
      label: 'Full Name',
      width: 200,
      minWidth: 150,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'email',
      label: 'Email',
      width: 220,
      minWidth: 180,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'phone',
      label: 'Contact Number',
      width: 150,
      minWidth: 120,
      sortable: false,
      defaultVisible: true
    },
    {
      id: 'source',
      label: 'Source',
      width: 120,
      minWidth: 100,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'status',
      label: 'Current Status',
      width: 140,
      minWidth: 120,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'jobMappings',
      label: 'Job Requisition(s) Mapped',
      width: 220,
      minWidth: 180,
      sortable: false,
      defaultVisible: true
    },
    {
      id: 'experience',
      label: 'Years of Experience',
      width: 150,
      minWidth: 120,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'skills',
      label: 'Key Skills',
      width: 200,
      minWidth: 150,
      sortable: false,
      defaultVisible: true
    },
    {
      id: 'currentLocation',
      label: 'Current Location',
      width: 180,
      minWidth: 150,
      sortable: true,
      defaultVisible: false
    },
    {
      id: 'preferredLocation',
      label: 'Preferred Location',
      width: 180,
      minWidth: 150,
      sortable: false,
      defaultVisible: false
    },
    {
      id: 'resume',
      label: 'Resume',
      width: 100,
      minWidth: 80,
      sortable: false,
      defaultVisible: true
    },
    {
      id: 'dateAdded',
      label: 'Date Added',
      width: 120,
      minWidth: 100,
      sortable: true,
      defaultVisible: false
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
    const saved = localStorage.getItem('candidates-visible-columns')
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
    // Check version to force reset when column order changes
    const savedVersion = localStorage.getItem('candidates-column-order-version')
    const currentVersion = 'v2-actions-first' // Change this to force reset

    const saved = localStorage.getItem('candidates-column-order')

    // If version mismatch or no saved order, use default with Actions first
    if (savedVersion !== currentVersion || !saved) {
      // Default order with Actions first
      const defaultOrder = allColumns.map(col => col.id)
      const actionsIndex = defaultOrder.indexOf('actions')
      if (actionsIndex > -1) {
        defaultOrder.splice(actionsIndex, 1)
        defaultOrder.unshift('actions')
      }
      // Save the new version
      localStorage.setItem('candidates-column-order-version', currentVersion)
      localStorage.setItem('candidates-column-order', JSON.stringify(defaultOrder))
      return defaultOrder
    }

    // Use saved order if version matches
    try {
      const savedOrder = JSON.parse(saved)
      // Ensure all columns are present
      const allColumnIds = allColumns.map(col => col.id)
      const missingColumns = allColumnIds.filter(id => !savedOrder.includes(id))
      return [...savedOrder, ...missingColumns]
    } catch {
      // Default order with Actions first
      const defaultOrder = allColumns.map(col => col.id)
      const actionsIndex = defaultOrder.indexOf('actions')
      if (actionsIndex > -1) {
        defaultOrder.splice(actionsIndex, 1)
        defaultOrder.unshift('actions')
      }
      return defaultOrder
    }
  })

  // Initialize column widths from localStorage or defaults
  const [columnWidths, setColumnWidths] = useState(() => {
    const saved = localStorage.getItem('candidates-column-widths')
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
    localStorage.setItem('candidates-visible-columns', JSON.stringify(newVisibleColumns))
  }

  // Handle column reordering
  const handleColumnReorder = (newOrder) => {
    const newColumnOrder = newOrder.map(col => col.id)
    setColumnOrder(newColumnOrder)
    localStorage.setItem('candidates-column-order', JSON.stringify(newColumnOrder))
  }

  // Handle column resize
  const handleColumnResize = useCallback((columnId, newWidth) => {
    const column = allColumns.find(col => col.id === columnId)
    const minWidth = column?.minWidth || 60
    const finalWidth = Math.max(newWidth, minWidth)

    setColumnWidths(prev => {
      const newWidths = { ...prev, [columnId]: finalWidth }
      localStorage.setItem('candidates-column-widths', JSON.stringify(newWidths))
      return newWidths
    })
  }, [allColumns])

  // Reset columns to defaults
  const handleReset = () => {
    const defaultVisible = allColumns.filter(col => col.defaultVisible).map(col => col.id)
    // Default order with Actions first
    const defaultOrder = allColumns.map(col => col.id)
    const actionsIndex = defaultOrder.indexOf('actions')
    if (actionsIndex > -1) {
      defaultOrder.splice(actionsIndex, 1)
      defaultOrder.unshift('actions')
    }
    const defaultWidths = allColumns.reduce((acc, col) => {
      acc[col.id] = col.width
      return acc
    }, {})

    setVisibleColumns(defaultVisible)
    setColumnOrder(defaultOrder)
    setColumnWidths(defaultWidths)

    localStorage.removeItem('candidates-visible-columns')
    localStorage.removeItem('candidates-column-order')
    localStorage.removeItem('candidates-column-widths')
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
          localStorage.setItem('candidates-column-order', JSON.stringify(newOrder))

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

  // Sort candidates
  const sortedCandidates = [...candidates].sort((a, b) => {
    if (!sortField) return 0

    let aVal = a[sortField]
    let bVal = b[sortField]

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

  // Component utilities (same as Enhanced version)
  const getStatusBadge = (status) => {
    const statusConfig = {
      'New': {
        variant: 'secondary',
        label: 'New',
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        icon: '🆕'
      },
      'In Progress': {
        variant: 'outline',
        label: 'In Progress',
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        icon: '⏳'
      },
      'Interview Scheduled': {
        variant: 'default',
        label: 'Interview Scheduled',
        color: 'bg-purple-100 text-purple-800 border-purple-200',
        icon: '📅'
      },
      'On Hold': {
        variant: 'secondary',
        label: 'On Hold',
        color: 'bg-orange-100 text-orange-800 border-orange-200',
        icon: '⏸️'
      },
      'Offered': {
        variant: 'default',
        label: 'Offered',
        color: 'bg-green-100 text-green-800 border-green-200',
        icon: '📝'
      },
      'Rejected': {
        variant: 'destructive',
        label: 'Rejected',
        color: 'bg-red-100 text-red-800 border-red-200',
        icon: '❌'
      },
      'Hired': {
        variant: 'default',
        label: 'Hired',
        color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        icon: '✅'
      }
    }

    const config = statusConfig[status] || statusConfig['New']
    return (
      <Badge className={`text-xs font-medium border ${config.color}`}>
        <span className="mr-1">{config.icon}</span>
        {config.label}
      </Badge>
    )
  }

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

  const formatExperience = (experience) => {
    if (typeof experience === 'number') {
      return `${experience} year${experience !== 1 ? 's' : ''}`
    }
    return experience || 'Not specified'
  }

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

  // Action handlers
  const handleView = (candidateId) => {
    navigate(`/candidates/${candidateId}`)
  }

  const handleEdit = (candidateId) => {
    navigate(`/candidates/${candidateId}/edit`)
  }

  const handleDelete = async (candidate, forceCascade = false) => {
    const candidateName = formatCandidateName(candidate)
    const deleteCheck = canDeleteCandidate(candidate)

    if (!deleteCheck.canDelete) {
      alert(`Cannot delete candidate: ${deleteCheck.reason}`)
      return
    }

    if (!forceCascade && window.confirm(`Are you sure you want to delete candidate "${candidateName}"? This action cannot be undone.`)) {
      try {
        await dispatch(deleteCandidate({ id: candidate.id, cascade: false })).unwrap()
        alert('Candidate deleted successfully')
      } catch (error) {
        // Check if error requires cascade delete
        if (error.data?.requiresCascade) {
          // Show cascade confirmation dialog
          setCascadeDialog({
            isOpen: true,
            candidate: candidate,
            applications: error.data.applications || [],
            applicationCount: error.data.applicationCount || 0
          })
        } else {
          alert(`Failed to delete candidate: ${error.message || error}`)
        }
      }
    } else if (forceCascade) {
      // Handle cascade delete confirmation
      try {
        const result = await dispatch(deleteCandidate({ id: candidate.id, cascade: true })).unwrap()
        setCascadeDialog({ isOpen: false, candidate: null, applications: [], applicationCount: 0 })
        alert(result.message || `Candidate deleted successfully along with ${result.deletedApplications} application(s)`)
      } catch (error) {
        alert(`Failed to delete candidate: ${error.message || error}`)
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

  // Handle export selected candidates
  const handleExportSelected = () => {
    try {
      const selectedCandidates = candidates.filter(c => selectedRows.includes(c.id))

      if (selectedCandidates.length === 0) {
        alert('No candidates selected for export')
        return
      }

      // Prepare CSV headers
      const headers = [
        'ID',
        'Candidate Code',
        'First Name',
        'Last Name',
        'Email',
        'Phone',
        'Current Location',
        'Total Experience',
        'Primary Skills',
        'Other Skills',
        'Expected Salary',
        'Notice Period',
        'Source',
        'Status',
        'Created At'
      ]

      // Prepare CSV data
      const csvData = selectedCandidates.map(candidate => [
        candidate.id || '',
        candidate.candidate_code || '',
        candidate.firstName || '',
        candidate.lastName || '',
        candidate.email || '',
        candidate.phone || '',
        candidate.currentLocation || '',
        candidate.totalExperience || '',
        candidate.primarySkills || '',
        candidate.otherSkills || '',
        candidate.expectedSalary || '',
        candidate.noticePeriod || '',
        candidate.source || '',
        candidate.status || '',
        candidate.createdAt ? new Date(candidate.createdAt).toLocaleDateString() : ''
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
      link.setAttribute('download', `selected_candidates_${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      alert(`Successfully exported ${selectedCandidates.length} candidate(s) to CSV file!`)

      // Clear selection after export
      setSelectedRows([])
    } catch (error) {
      console.error('Export failed:', error)
      alert(`Failed to export candidates: ${error.message}. Please try again.`)
    }
  }

  // Handle bulk delete selected candidates
  const handleBulkDelete = async () => {
    if (selectedRows.length === 0) {
      alert('No candidates selected for deletion')
      return
    }

    const confirmMessage = `Are you sure you want to delete ${selectedRows.length} candidate(s)? This action cannot be undone.`

    if (!window.confirm(confirmMessage)) {
      return
    }

    try {
      let successCount = 0
      let failCount = 0
      const errors = []

      for (const candidateId of selectedRows) {
        const candidate = candidates.find(c => c.id === candidateId)
        if (!candidate) continue

        try {
          await dispatch(deleteCandidate({ id: candidateId, cascade: false })).unwrap()
          successCount++
        } catch (error) {
          // If it requires cascade, try with cascade
          if (error.data?.requiresCascade) {
            try {
              await dispatch(deleteCandidate({ id: candidateId, cascade: true })).unwrap()
              successCount++
            } catch (cascadeError) {
              failCount++
              errors.push(`${candidate.firstName} ${candidate.lastName}: ${cascadeError.message}`)
            }
          } else {
            failCount++
            errors.push(`${candidate.firstName} ${candidate.lastName}: ${error.message || error}`)
          }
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
            message += `\n... and ${errors.length - 5} more`
          }
        }
      }
      alert(message)
    } catch (error) {
      alert(`Bulk delete failed: ${error.message}`)
    }
  }

  // Cell renderer (same render logic as Enhanced version)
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
        const isHovered = hoveredRow === candidate.id

        return (
          <div className="flex gap-1 items-center">
            {/* Quick View Badge */}
            {candidate.jobMappings && candidate.jobMappings.length > 0 && (
              <Badge variant="secondary" className="text-xs mr-2">
                {candidate.jobMappings.length} {candidate.jobMappings.length === 1 ? 'Job' : 'Jobs'}
              </Badge>
            )}

            {/* Action Buttons - Show on Hover */}
            <div className={`flex gap-1 transition-opacity ${isHovered ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleView(candidate.id)}
                title="View Profile"
                className="h-7 w-7 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleEdit(candidate.id)}
                title="Edit Profile"
                className="h-7 w-7 p-0 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
              >
                <SquarePen className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleDelete(candidate)}
                title={deleteCheck.canDelete ? "Delete Candidate" : deleteCheck.reason}
                disabled={!allowedActions.delete}
                className={`h-7 w-7 p-0 ${!allowedActions.delete ? 'opacity-50 cursor-not-allowed' : 'text-red-600 hover:text-red-700 hover:bg-red-50'}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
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
          allColumns={columnOrder}
          visibleColumns={visibleColumns}
          onVisibilityChange={toggleColumnVisibility}
          onColumnReorder={handleColumnReorder}
          onReset={resetColumns}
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

      {/* Advanced Table Structure */}
      <Card className="overflow-hidden">
        {/* Bulk Actions Bar */}
        {selectedRows.length > 0 && (
          <div className="bg-blue-50 border-b border-blue-200 px-4 py-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-blue-900">
                  {selectedRows.length} candidate{selectedRows.length > 1 ? 's' : ''} selected
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedRows([])}
                  className="h-7 text-xs"
                >
                  Clear Selection
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  onClick={handleExportSelected}
                >
                  <Download className="h-3 w-3 mr-1" />
                  Export Selected
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs text-red-600 hover:text-red-700"
                  onClick={handleBulkDelete}
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  Delete Selected
                </Button>
              </div>
            </div>
          </div>
        )}

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <DndProvider backend={HTML5Backend}>
              <Table className="min-w-full table-auto">
                <TableHeader>
                  <TableRow className="group bg-muted/50">
                    {/* Checkbox Column */}
                    <TableHead className="w-12 sticky left-0 bg-muted/50 z-10">
                      <div className="flex items-center justify-center">
                        <input
                          type="checkbox"
                          className="w-4 h-4 rounded border-gray-300"
                          checked={selectedRows.length === sortedCandidates.length && sortedCandidates.length > 0}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedRows(sortedCandidates.map(c => c.id))
                            } else {
                              setSelectedRows([])
                            }
                          }}
                        />
                      </div>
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
                  {sortedCandidates.map((candidate, idx) => (
                    <TableRow
                      key={candidate.id}
                      className={`
                        transition-colors duration-150
                        ${selectedRows.includes(candidate.id) ? 'bg-blue-50/50' : ''}
                        ${hoveredRow === candidate.id ? 'bg-muted/40' : 'hover:bg-muted/25'}
                        ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}
                      `}
                      onMouseEnter={() => setHoveredRow(candidate.id)}
                      onMouseLeave={() => setHoveredRow(null)}
                    >
                      {/* Checkbox Column */}
                      <TableCell className="w-12 sticky left-0 bg-inherit z-10">
                        <div className="flex items-center justify-center">
                          <input
                            type="checkbox"
                            className="w-4 h-4 rounded border-gray-300"
                            checked={selectedRows.includes(candidate.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedRows([...selectedRows, candidate.id])
                              } else {
                                setSelectedRows(selectedRows.filter(id => id !== candidate.id))
                              }
                            }}
                          />
                        </div>
                      </TableCell>
                      {orderedColumns.map((column) =>
                        visibleColumns.includes(column.id) && (
                          <TableCell
                            key={column.id}
                            style={{ width: columnWidths[column.id] || column.width }}
                            className="relative"
                          >
                            {renderCell(column, candidate)}
                          </TableCell>
                        )
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </DndProvider>
          </div>

          {/* Empty State */}
          {sortedCandidates.length === 0 && !loading && (
            <div className="text-center py-12">
              <User className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-sm font-medium text-gray-900">No candidates found</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Try adjusting your search filters or add new candidates.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cascade Delete Confirmation Dialog */}
      <Dialog open={cascadeDialog.isOpen} onOpenChange={(open) => !open && setCascadeDialog({ isOpen: false, candidate: null, applications: [], applicationCount: 0 })}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <DialogTitle>Candidate Has Applications</DialogTitle>
            </div>
            <DialogDescription className="pt-3">
              This candidate has <strong>{cascadeDialog.applicationCount}</strong> existing application(s).
              To delete this candidate, all related applications must also be deleted.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="bg-amber-50 border border-amber-200 rounded-md p-3">
              <h4 className="text-sm font-semibold text-amber-900 mb-2">Applications to be deleted:</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {cascadeDialog.applications.map((app, index) => (
                  <div key={index} className="flex items-center justify-between text-sm bg-white p-2 rounded border border-amber-100">
                    <div>
                      <div className="font-medium text-gray-900">{app.jobTitle || 'Unknown Job'}</div>
                      <div className="text-xs text-gray-500">ID: {app.id}</div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {app.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-md p-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-red-800">
                  <strong>Warning:</strong> This action cannot be undone. All application data,
                  interview records, and related information will be permanently deleted.
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setCascadeDialog({ isOpen: false, candidate: null, applications: [], applicationCount: 0 })}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => cascadeDialog.candidate && handleDelete(cascadeDialog.candidate, true)}
            >
              Delete Candidate & {cascadeDialog.applicationCount} Application(s)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ConfigurableCandidateTable