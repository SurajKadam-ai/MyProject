import React, { useState, useMemo, useRef, useCallback } from 'react'
import 'react-resizable/css/styles.css'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Resizable } from 'react-resizable'
import { DndProvider, useDrag, useDrop } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import ColumnSettingsPanel from '@/components/candidates/ColumnSettingsPanel'
import {
  Eye,
  Sparkles,
  Edit,
  SquarePen,
  Trash2,
  Building,
  MapPin,
  Calendar,
  Clock,
  Users,
  DollarSign,
  Briefcase,
  Star,
  AlertCircle,
  CheckCircle,
  XCircle,
  Pause,
  Settings2,
  GripVertical
} from 'lucide-react'

const ConfigurableJobsTable = ({
  jobs = [],
  loading = false,
  userPermissions = { canEdit: false, canDelete: false }
}) => {
  // Define all available columns
  const allColumns = [
    {
      id: 'jobId',
      label: 'Job ID',
      defaultVisible: true,
      width: 120,
      minWidth: 80
    },
    {
      id: 'jobTitle',
      label: 'Job Title',
      defaultVisible: true,
      width: 200,
      minWidth: 150
    },
    {
      id: 'department',
      label: 'Department',
      defaultVisible: true,
      width: 150,
      minWidth: 100
    },
    {
      id: 'location',
      label: 'Location',
      defaultVisible: true,
      width: 120,
      minWidth: 100
    },
    {
      id: 'jobType',
      label: 'Job Type',
      defaultVisible: true,
      width: 100,
      minWidth: 80
    },
    {
      id: 'employmentCategory',
      label: 'Employment Type',
      defaultVisible: true,
      width: 120,
      minWidth: 100
    },
    {
      id: 'priority',
      label: 'Priority',
      defaultVisible: true,
      width: 100,
      minWidth: 80
    },
    {
      id: 'numberOfPositions',
      label: 'Positions',
      defaultVisible: true,
      width: 80,
      minWidth: 60
    },
    {
      id: 'requisitionDate',
      label: 'Posted Date',
      defaultVisible: true,
      width: 120,
      minWidth: 100
    },
    {
      id: 'expectedJoiningDate',
      label: 'Expected Start',
      defaultVisible: false,
      width: 120,
      minWidth: 100
    },
    {
      id: 'requisitionStatus',
      label: 'Status',
      defaultVisible: true,
      width: 120,
      minWidth: 100
    },
    {
      id: 'candidatesMapped',
      label: 'Applicants',
      defaultVisible: true,
      width: 100,
      minWidth: 80
    },
    {
      id: 'requisitionOwner',
      label: 'Owner',
      defaultVisible: false,
      width: 150,
      minWidth: 120
    },
    {
      id: 'recruiterAssigned',
      label: 'Recruiter',
      defaultVisible: false,
      width: 150,
      minWidth: 120
    },
    {
      id: 'salaryRange',
      label: 'Salary Range',
      defaultVisible: false,
      width: 160,
      minWidth: 120
    },
    {
      id: 'lastUpdatedDate',
      label: 'Last Updated',
      defaultVisible: false,
      width: 120,
      minWidth: 100
    },
    {
      id: 'actions',
      label: 'Actions',
      defaultVisible: true,
      width: 120,
      minWidth: 80
    }
  ]

  // Initialize visible columns from localStorage or defaults
  const [visibleColumns, setVisibleColumns] = useState(() => {
    const saved = localStorage.getItem('jobs-visible-columns')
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
    const saved = localStorage.getItem('jobs-column-order')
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
    const saved = localStorage.getItem('jobs-column-widths')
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

  const getStatusConfig = (status) => {
    const configs = {
      'Approved': {
        variant: 'default',
        icon: CheckCircle,
        label: 'Open',
        color: 'bg-green-100 text-green-800 border-green-200'
      },
      'Draft': {
        variant: 'secondary',
        icon: AlertCircle,
        label: 'Draft',
        color: 'bg-gray-100 text-gray-800 border-gray-200'
      },
      'Pending Approval': {
        variant: 'outline',
        icon: Clock,
        label: 'Pending',
        color: 'bg-blue-100 text-blue-800 border-blue-200'
      },
      'On Hold': {
        variant: 'destructive',
        icon: Pause,
        label: 'On Hold',
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200'
      },
      'Cancelled': {
        variant: 'destructive',
        icon: XCircle,
        label: 'Closed',
        color: 'bg-red-100 text-red-800 border-red-200'
      },
      'Rejected': {
        variant: 'destructive',
        icon: XCircle,
        label: 'Rejected',
        color: 'bg-red-100 text-red-800 border-red-200'
      }
    }
    return configs[status] || configs['Draft']
  }

  const getPriorityConfig = (priority) => {
    const configs = {
      'High': {
        color: 'bg-red-100 text-red-800 border-red-200',
        indicator: 'bg-red-500'
      },
      'Medium': {
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        indicator: 'bg-yellow-500'
      },
      'Low': {
        color: 'bg-gray-100 text-gray-800 border-gray-200',
        indicator: 'bg-gray-400'
      }
    }
    return configs[priority] || configs['Medium']
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatSalary = (min, max) => {
    if (!min && !max) return 'Not specified'
    if (min && max) return `$${min?.toLocaleString()} - $${max?.toLocaleString()}`
    if (min) return `From $${min?.toLocaleString()}`
    if (max) return `Up to $${max?.toLocaleString()}`
    return 'Not specified'
  }

  const canDeleteJob = (job) => {
    return userPermissions.canDelete && (job.candidatesMapped === 0 || !job.candidatesMapped)
  }

  // Handle column visibility changes
  const handleVisibilityChange = (columnId) => {
    const newVisibleColumns = visibleColumns.includes(columnId)
      ? visibleColumns.filter(id => id !== columnId)
      : [...visibleColumns, columnId]

    setVisibleColumns(newVisibleColumns)
    localStorage.setItem('jobs-visible-columns', JSON.stringify(newVisibleColumns))
  }

  // Handle column reordering
  const handleColumnReorder = (newOrder) => {
    const newColumnOrder = newOrder.map(col => col.id)
    setColumnOrder(newColumnOrder)
    localStorage.setItem('jobs-column-order', JSON.stringify(newColumnOrder))
  }

  // Handle column resize
  const handleColumnResize = useCallback((columnId, newWidth) => {
    const column = allColumns.find(col => col.id === columnId)
    const minWidth = column?.minWidth || 60
    const finalWidth = Math.max(newWidth, minWidth)

    setColumnWidths(prev => {
      const newWidths = { ...prev, [columnId]: finalWidth }
      localStorage.setItem('jobs-column-widths', JSON.stringify(newWidths))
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

    localStorage.removeItem('jobs-visible-columns')
    localStorage.removeItem('jobs-column-order')
    localStorage.removeItem('jobs-column-widths')
  }

  // Check if device supports touch (mobile/tablet)
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0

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
          localStorage.setItem('jobs-column-order', JSON.stringify(newOrder))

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
            <span className="truncate">{column.label}</span>
          </div>
        </TableHead>
      </ResizableWrapper>
    )
  }

  // Render cell content based on column type
  const renderCell = (job, column) => {
    const statusConfig = getStatusConfig(job.requisitionStatus)
    const priorityConfig = getPriorityConfig(job.priority)
    const StatusIcon = statusConfig.icon

    switch (column.id) {
      case 'jobId':
        return (
          <div className="font-mono text-sm text-muted-foreground">
            {job.id?.slice(-8)}
          </div>
        )

      case 'jobTitle':
        return (
          <div className="space-y-1">
            <Link
              to={`/jobs/${job.id}`}
              className="font-medium text-primary hover:underline"
            >
              {job.jobTitle}
            </Link>
          </div>
        )

      case 'department':
        return (
          <div className="flex items-center gap-2">
            <Building className="h-4 w-4 text-muted-foreground" />
            {job.department}
          </div>
        )

      case 'location':
        return (
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            {job.location}
          </div>
        )

      case 'jobType':
        return (
          <Badge variant="outline" className="text-xs">
            {job.jobType}
          </Badge>
        )

      case 'employmentCategory':
        return (
          <Badge variant="outline" className="text-xs">
            {job.employmentCategory}
          </Badge>
        )

      case 'priority':
        return (
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${priorityConfig.indicator}`} />
            <span className="text-sm">{job.priority}</span>
          </div>
        )

      case 'numberOfPositions':
        return (
          <div className="text-center">
            <Badge variant="outline" className="text-xs">
              {job.numberOfPositions}
            </Badge>
          </div>
        )

      case 'requisitionDate':
        return (
          <div className="text-sm">
            {formatDate(job.requisitionDate)}
          </div>
        )

      case 'expectedJoiningDate':
        return (
          <div className="text-sm">
            {formatDate(job.expectedJoiningDate)}
          </div>
        )

      case 'requisitionStatus':
        return (
          <Badge className={statusConfig.color}>
            <StatusIcon className="mr-1 h-3 w-3" />
            {statusConfig.label}
          </Badge>
        )

      case 'candidatesMapped':
        return (
          <div className="text-center">
            {job.candidatesMapped > 0 ? (
              <Badge variant="secondary" className="text-xs">
                {job.candidatesMapped}
              </Badge>
            ) : (
              <span className="text-muted-foreground text-sm">0</span>
            )}
          </div>
        )

      case 'requisitionOwner':
        return (
          <div className="text-sm">
            {job.requisitionOwner || '-'}
          </div>
        )

      case 'recruiterAssigned':
        return (
          <div className="text-sm">
            {job.recruiterAssigned || '-'}
          </div>
        )

      case 'salaryRange':
        return (
          <div className="text-sm">
            {formatSalary(job.salaryMin, job.salaryMax)}
          </div>
        )

      case 'lastUpdatedDate':
        return (
          <div className="text-sm">
            {formatDate(job.lastUpdatedDate)}
          </div>
        )

      case 'actions':
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            >
              <Link to={`/jobs/${job.id}`}>
                <Sparkles className="h-4 w-4" />
              </Link>
            </Button>
            {userPermissions.canEdit && (
              <Button
                variant="ghost"
                size="sm"
                asChild
                className="text-amber-600 hover:text-amber-700 hover:bg-amber-50"
              >
                <Link to={`/jobs/${job.id}/edit`}>
                  <SquarePen className="h-4 w-4" />
                </Link>
              </Button>
            )}
            {canDeleteJob(job) && (
              <Button
                variant="ghost"
                size="sm"
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        )

      default:
        return null
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-3">Loading jobs...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Column Settings Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold">Job Listings</h3>
          <Badge variant="secondary">
            {jobs.length} {jobs.length === 1 ? 'job' : 'jobs'}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Showing {visibleColumns.length} of {allColumns.length} columns
          </span>
          <ColumnSettingsPanel
            allColumns={orderedColumns}
            visibleColumns={visibleColumns}
            onVisibilityChange={handleVisibilityChange}
            onColumnReorder={handleColumnReorder}
            onReset={handleReset}
          />
        </div>
      </div>

      {/* Jobs Table */}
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
                  {jobs.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={visibleColumns.length}
                        className="text-center py-12"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <Briefcase className="h-12 w-12 text-muted-foreground" />
                          <h3 className="text-lg font-semibold">No jobs found</h3>
                          <p className="text-muted-foreground">
                            No job listings match your current filters.
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    jobs.map((job) => (
                      <TableRow key={job.id} className="hover:bg-muted/25">
                        {orderedColumns.map((column) =>
                          visibleColumns.includes(column.id) && (
                            <TableCell
                              key={`${job.id}-${column.id}`}
                              style={{
                                width: columnWidths[column.id] || column.width,
                                minWidth: column.minWidth || 60
                              }}
                            >
                              {renderCell(job, column)}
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

export default ConfigurableJobsTable