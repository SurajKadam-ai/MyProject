import { useState, useEffect, useMemo, useCallback } from 'react'
import 'react-resizable/css/styles.css'
import { Resizable } from 'react-resizable'
import { DndProvider, useDrag, useDrop } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Plus,
  Calendar,
  Video,
  Phone,
  Users,
  Star,
  Upload,
  Download,
  Save,
  Send,
  CheckCircle,
  XCircle,
  Clock,
  MessageSquare,
  FileText,
  User,
  ArrowUpDown,
  GripVertical
} from 'lucide-react'

const InterviewsTab = ({ application }) => {
  // Define column configurations for the Round History table
  const allColumns = [
    {
      id: 'round',
      label: 'Round',
      width: 100,
      minWidth: 80,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'interviewer',
      label: 'Interviewer',
      width: 180,
      minWidth: 120,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'datetime',
      label: 'Date & Time',
      width: 160,
      minWidth: 140,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'status',
      label: 'Status',
      width: 120,
      minWidth: 100,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'decision',
      label: 'Decision',
      width: 120,
      minWidth: 100,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'rating',
      label: 'Rating',
      width: 140,
      minWidth: 120,
      sortable: true,
      defaultVisible: true
    }
  ]

  // State for table configuration
  const [columnWidths, setColumnWidths] = useState(() => {
    try {
      const saved = localStorage.getItem('interviews-column-widths')
      const savedWidths = saved ? JSON.parse(saved) : {}
      const defaultWidths = {}
      allColumns.forEach(col => {
        defaultWidths[col.id] = col.width
      })
      return { ...defaultWidths, ...savedWidths }
    } catch (error) {
      console.error('Failed to load column widths:', error)
      const defaultWidths = {}
      allColumns.forEach(col => {
        defaultWidths[col.id] = col.width
      })
      return defaultWidths
    }
  })

  const [visibleColumns, setVisibleColumns] = useState(() => {
    try {
      const saved = localStorage.getItem('interviews-visible-columns')
      return saved ? JSON.parse(saved) : allColumns.filter(col => col.defaultVisible).map(col => col.id)
    } catch (error) {
      console.error('Failed to load visible columns:', error)
      return allColumns.filter(col => col.defaultVisible).map(col => col.id)
    }
  })

  const [columnOrder, setColumnOrder] = useState(() => {
    try {
      const saved = localStorage.getItem('interviews-column-order')
      return saved ? JSON.parse(saved) : allColumns.map(col => col.id)
    } catch (error) {
      console.error('Failed to load column order:', error)
      return allColumns.map(col => col.id)
    }
  })

  const [sortColumn, setSortColumn] = useState('')
  const [sortDirection, setSortDirection] = useState('asc')

  // Save state to localStorage
  const saveColumnWidths = useCallback((widths) => {
    try {
      localStorage.setItem('interviews-column-widths', JSON.stringify(widths))
    } catch (error) {
      console.error('Failed to save column widths:', error)
    }
  }, [])

  const saveVisibleColumns = useCallback((columns) => {
    try {
      localStorage.setItem('interviews-visible-columns', JSON.stringify(columns))
    } catch (error) {
      console.error('Failed to save visible columns:', error)
    }
  }, [])

  const saveColumnOrder = useCallback((order) => {
    try {
      localStorage.setItem('interviews-column-order', JSON.stringify(order))
    } catch (error) {
      console.error('Failed to save column order:', error)
    }
  }, [])

  // Handle column resizing
  const handleResize = useCallback((columnId, newWidth) => {
    const updatedWidths = { ...columnWidths, [columnId]: Math.max(newWidth, 80) }
    setColumnWidths(updatedWidths)
    saveColumnWidths(updatedWidths)
  }, [columnWidths, saveColumnWidths])

  // Handle column reordering
  const moveColumn = useCallback((dragIndex, dropIndex) => {
    const newOrder = [...columnOrder]
    const draggedColumn = newOrder[dragIndex]
    newOrder.splice(dragIndex, 1)
    newOrder.splice(dropIndex, 0, draggedColumn)
    setColumnOrder(newOrder)
    saveColumnOrder(newOrder)
  }, [columnOrder, saveColumnOrder])

  // Get ordered columns
  const orderedColumns = useMemo(() => {
    return columnOrder.map(id => allColumns.find(col => col.id === id)).filter(Boolean)
  }, [columnOrder])

  // Handle sorting
  const handleSort = useCallback((columnId) => {
    if (sortColumn === columnId) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(columnId)
      setSortDirection('asc')
    }
  }, [sortColumn])

  // Check if device is mobile/touch
  const isMobile = useMemo(() => {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0
  }, [])

  // ResizableWrapper component for mobile compatibility
  const ResizableWrapper = ({ children, width, onResize, disabled }) => {
    if (disabled || isMobile) {
      return <div style={{ width }}>{children}</div>
    }
    return (
      <Resizable
        width={width}
        height={0}
        onResize={(e, { size }) => onResize(size.width)}
        draggableOpts={{ enableUserSelectHack: false }}
        resizeHandles={['e']}
        handle={<div className="table-resize-handle" />}
      >
        <div style={{ width }}>{children}</div>
      </Resizable>
    )
  }

  // DraggableHeader component
  const DraggableHeader = ({ column, index, onSort, sortColumn, sortDirection, onResize, onMove, width }) => {
    const [{ isDragging }, drag, preview] = useDrag({
      type: 'column',
      item: { index, columnId: column.id },
      collect: (monitor) => ({
        isDragging: monitor.isDragging()
      })
    })

    const [{ isOver }, drop] = useDrop({
      accept: 'column',
      hover: (item) => {
        if (item.index !== index) {
          onMove(item.index, index)
          item.index = index
        }
      },
      collect: (monitor) => ({
        isOver: monitor.isOver()
      })
    })

    const headerContent = (
      <TableHead
        ref={(node) => drag(drop(node))}
        className={`relative select-none ${isDragging ? 'opacity-50' : ''} ${isOver ? 'bg-blue-50' : ''}`}
        style={{ width: width || column.width }}
      >
        <div className="flex items-center justify-between h-full">
          <div className="flex items-center gap-1">
            <GripVertical className="h-3 w-3 text-gray-400 cursor-move" />
            {column.sortable ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onSort(column.id)}
                className="h-auto p-0 font-medium hover:bg-transparent"
              >
                {column.label}
                {sortColumn === column.id && (
                  <ArrowUpDown className={`ml-1 h-3 w-3 ${sortDirection === 'desc' ? 'rotate-180' : ''}`} />
                )}
              </Button>
            ) : (
              <span className="font-medium">{column.label}</span>
            )}
          </div>
        </div>
      </TableHead>
    )

    return (
      <ResizableWrapper
        width={width || column.width}
        onResize={(newWidth) => onResize(column.id, newWidth)}
        disabled={isMobile}
      >
        {headerContent}
      </ResizableWrapper>
    )
  }

  // Sample users for dropdowns
  const sampleInterviewers = [
    { id: '1', name: 'John Smith', role: 'Senior Developer' },
    { id: '2', name: 'Sarah Johnson', role: 'Tech Lead' },
    { id: '3', name: 'Mike Wilson', role: 'Engineering Manager' },
    { id: '4', name: 'Lisa Chen', role: 'Product Manager' },
    { id: '5', name: 'David Kim', role: 'CTO' }
  ]

  const [interviewData, setInterviewData] = useState({
    rounds: [
      {
        id: 1,
        roundNumber: 1,
        status: 'scheduled', // scheduled, completed, cancelled
        // Setup data (Recruiter)
        interviewer: '',
        interviewDate: '',
        interviewTime: '',
        mode: 'video',
        feedbackFormUrl: '',
        // Feedback data (Interviewer)
        overallRating: 0,
        feedback: '',
        recommendation: '',
        uploadedFeedbackUrl: '',
        recommendedNextInterviewer: '',
        // Post-feedback
        recruiterNotes: ''
      }
    ],
    currentStage: 'Interview Round 1',
    applicationStatus: application?.status || 'interviewed'
  })

  const [nextRoundId, setNextRoundId] = useState(2)

  // Star Rating Component
  const StarRating = ({ rating, onRatingChange, size = 'h-5 w-5', readOnly = false }) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => !readOnly && onRatingChange(star)}
            disabled={readOnly}
            className={`text-yellow-400 ${!readOnly ? 'hover:text-yellow-500' : ''} transition-colors`}
          >
            <Star
              className={`${size} ${
                star <= rating ? 'fill-current' : 'stroke-current fill-transparent'
              }`}
            />
          </button>
        ))}
        <span className="ml-2 text-sm text-muted-foreground">
          {rating > 0 ? `${rating}/5` : 'Not rated'}
        </span>
      </div>
    )
  }

  // Update round data
  const updateRound = (roundId, field, value) => {
    setInterviewData(prev => ({
      ...prev,
      rounds: prev.rounds.map(round =>
        round.id === roundId ? { ...round, [field]: value } : round
      )
    }))
  }

  // Add new interview round
  const addNextRound = () => {
    const newRound = {
      id: nextRoundId,
      roundNumber: nextRoundId,
      status: 'scheduled',
      interviewer: '',
      interviewDate: '',
      interviewTime: '',
      mode: 'video',
      feedbackFormUrl: '',
      overallRating: 0,
      feedback: '',
      recommendation: '',
      uploadedFeedbackUrl: '',
      recommendedNextInterviewer: '',
      recruiterNotes: ''
    }

    setInterviewData(prev => ({
      ...prev,
      rounds: [...prev.rounds, newRound],
      currentStage: `Interview Round ${nextRoundId}`
    }))
    setNextRoundId(prev => prev + 1)
  }

  // Save round feedback
  const saveRoundFeedback = (roundId) => {
    const round = interviewData.rounds.find(r => r.id === roundId)
    console.log('Saving feedback for round:', roundId, round)
    // API call to save feedback
    updateRound(roundId, 'status', 'completed')
  }

  // Submit all rounds
  const handleSubmitInterviews = () => {
    console.log('Submitting all interview data:', interviewData)
    // API call to submit final interview results
  }

  // Get status badge
  const getStatusBadge = (status) => {
    const colors = {
      'scheduled': 'bg-blue-100 text-blue-800',
      'completed': 'bg-green-100 text-green-800',
      'cancelled': 'bg-red-100 text-red-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  // Get recommendation badge
  const getRecommendationBadge = (recommendation) => {
    const colors = {
      'select': 'bg-green-100 text-green-800',
      'hold': 'bg-yellow-100 text-yellow-800',
      'reject': 'bg-red-100 text-red-800'
    }
    return colors[recommendation] || 'bg-gray-100 text-gray-800'
  }

  // Render round setup section
  const renderRoundSetup = (round) => (
    <Card className="border-l-4 border-l-blue-500">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-blue-600" />
          Setup - Round {round.roundNumber}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Interviewer */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Interviewer <span className="text-red-500">*</span>
            </label>
            <Select
              value={round.interviewer}
              onValueChange={(value) => updateRound(round.id, 'interviewer', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select interviewer" />
              </SelectTrigger>
              <SelectContent>
                {sampleInterviewers.map(interviewer => (
                  <SelectItem key={interviewer.id} value={interviewer.id}>
                    {interviewer.name} - {interviewer.role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Interview Mode */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Interview Mode
            </label>
            <Select
              value={round.mode}
              onValueChange={(value) => updateRound(round.id, 'mode', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="in-person">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    In-Person
                  </div>
                </SelectItem>
                <SelectItem value="video">
                  <div className="flex items-center gap-2">
                    <Video className="h-4 w-4" />
                    Video Call
                  </div>
                </SelectItem>
                <SelectItem value="phone">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Phone Call
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date & Time */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Interview Date & Time
            </label>
            <Input
              type="datetime-local"
              value={`${round.interviewDate}T${round.interviewTime}`}
              onChange={(e) => {
                const [date, time] = e.target.value.split('T')
                updateRound(round.id, 'interviewDate', date)
                updateRound(round.id, 'interviewTime', time)
              }}
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Status
            </label>
            <Badge className={getStatusBadge(round.status)}>
              {round.status.charAt(0).toUpperCase() + round.status.slice(1)}
            </Badge>
          </div>
        </div>

        {/* Feedback Form */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Attach Feedback Form
          </label>
          <div className="flex gap-2">
            <Input
              placeholder="Feedback form URL or file path"
              value={round.feedbackFormUrl}
              onChange={(e) => updateRound(round.id, 'feedbackFormUrl', e.target.value)}
            />
            <Button variant="outline" size="sm">
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  // Render feedback section
  const renderRoundFeedback = (round) => (
    <Card className="border-l-4 border-l-green-500">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-green-600" />
          Feedback - Round {round.roundNumber}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Rating */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Overall Rating
          </label>
          <StarRating
            rating={round.overallRating}
            onRatingChange={(rating) => updateRound(round.id, 'overallRating', rating)}
          />
        </div>

        {/* Feedback Comments */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Feedback/Comments
          </label>
          <Textarea
            placeholder="Detailed interview feedback..."
            value={round.feedback}
            onChange={(e) => updateRound(round.id, 'feedback', e.target.value)}
            rows={4}
          />
        </div>

        {/* Recommendation */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Recommendation
          </label>
          <div className="flex gap-4">
            {[
              { value: 'select', label: 'Select', icon: CheckCircle, color: 'text-green-600' },
              { value: 'hold', label: 'Hold', icon: Clock, color: 'text-yellow-600' },
              { value: 'reject', label: 'Reject', icon: XCircle, color: 'text-red-600' }
            ].map(option => {
              const Icon = option.icon
              return (
                <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name={`recommendation-${round.id}`}
                    value={option.value}
                    checked={round.recommendation === option.value}
                    onChange={(e) => updateRound(round.id, 'recommendation', e.target.value)}
                    className="sr-only"
                  />
                  <div className={`flex items-center gap-2 px-3 py-2 rounded-md border transition-colors ${
                    round.recommendation === option.value
                      ? `border-current ${option.color} bg-opacity-10`
                      : 'border-gray-300 hover:border-gray-400'
                  }`}>
                    <Icon className={`h-4 w-4 ${
                      round.recommendation === option.value ? option.color : 'text-gray-400'
                    }`} />
                    <span className={`text-sm ${
                      round.recommendation === option.value ? option.color : 'text-gray-600'
                    }`}>
                      {option.label}
                    </span>
                  </div>
                </label>
              )
            })}
          </div>
        </div>

        {/* Upload Feedback Form */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Upload Completed Feedback Form
          </label>
          <div className="flex gap-2">
            <Input
              placeholder="Completed feedback form URL"
              value={round.uploadedFeedbackUrl}
              onChange={(e) => updateRound(round.id, 'uploadedFeedbackUrl', e.target.value)}
            />
            <Button variant="outline" size="sm">
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </Button>
            {round.uploadedFeedbackUrl && (
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            )}
          </div>
        </div>

        {/* Recommended Interviewer for Next Round */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Recommended Interviewer (Next Round)
          </label>
          <Select
            value={round.recommendedNextInterviewer}
            onValueChange={(value) => updateRound(round.id, 'recommendedNextInterviewer', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select recommended interviewer" />
            </SelectTrigger>
            <SelectContent>
              {sampleInterviewers.map(interviewer => (
                <SelectItem key={interviewer.id} value={interviewer.id}>
                  {interviewer.name} - {interviewer.role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          onClick={() => saveRoundFeedback(round.id)}
          className="flex items-center gap-2"
        >
          <Save className="h-4 w-4" />
          Save Feedback
        </Button>
      </CardContent>
    </Card>
  )

  // Render post-feedback section
  const renderPostFeedback = (round) => (
    <Card className="border-l-4 border-l-purple-500">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5 text-purple-600" />
          Post-Feedback Review - Round {round.roundNumber}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <StarRating rating={round.overallRating} readOnly size="h-4 w-4" />
            <div className="text-sm text-muted-foreground mt-1">Rating</div>
          </div>

          {round.recommendation && (
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <Badge className={getRecommendationBadge(round.recommendation)}>
                {round.recommendation.charAt(0).toUpperCase() + round.recommendation.slice(1)}
              </Badge>
              <div className="text-sm text-muted-foreground mt-1">Decision</div>
            </div>
          )}

          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <Badge className={getStatusBadge(round.status)}>
              {round.status}
            </Badge>
            <div className="text-sm text-muted-foreground mt-1">Status</div>
          </div>
        </div>

        {/* Feedback Summary */}
        {round.feedback && (
          <div>
            <label className="block text-sm font-medium mb-2">Interviewer Feedback</label>
            <div className="bg-gray-50 p-3 rounded-md text-sm">
              {round.feedback}
            </div>
          </div>
        )}

        {/* Recruiter Notes */}
        <div>
          <label className="block text-sm font-medium mb-2">Recruiter Notes</label>
          <Textarea
            placeholder="Add recruiter notes and next steps..."
            value={round.recruiterNotes}
            onChange={(e) => updateRound(round.id, 'recruiterNotes', e.target.value)}
            rows={3}
          />
        </div>
      </CardContent>
    </Card>
  )

  // Render cell content based on column type
  const renderCell = (column, round) => {
    const interviewer = sampleInterviewers.find(i => i.id === round.interviewer)

    switch (column.id) {
      case 'round':
        return <span className="font-medium">{round.roundNumber}</span>

      case 'interviewer':
        return interviewer ? interviewer.name : '—'

      case 'datetime':
        return round.interviewDate && round.interviewTime
          ? `${round.interviewDate} ${round.interviewTime}`
          : '—'

      case 'status':
        return (
          <Badge className={getStatusBadge(round.status)}>
            {round.status}
          </Badge>
        )

      case 'decision':
        return round.recommendation ? (
          <Badge className={getRecommendationBadge(round.recommendation)}>
            {round.recommendation}
          </Badge>
        ) : '—'

      case 'rating':
        return round.overallRating > 0 ? (
          <StarRating rating={round.overallRating} readOnly size="h-4 w-4" />
        ) : '—'

      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* Interview Status Header */}
      <Card className="border-l-4 border-l-indigo-500">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="font-medium text-sm text-muted-foreground">Current Stage</div>
              <div className="text-lg font-semibold">{interviewData.currentStage}</div>
            </div>
            <div>
              <div className="font-medium text-sm text-muted-foreground">Application Status</div>
              <Badge className="bg-purple-100 text-purple-800">
                {interviewData.applicationStatus}
              </Badge>
            </div>
            <div>
              <div className="font-medium text-sm text-muted-foreground">Total Rounds</div>
              <div className="text-lg font-semibold">{interviewData.rounds.length}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Interview Rounds */}
      <div className="space-y-8">
        {interviewData.rounds.map((round, index) => (
          <div key={round.id} className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                {round.roundNumber}
              </div>
              <h3 className="text-xl font-semibold">Interview Round {round.roundNumber}</h3>
            </div>

            {/* Setup Phase */}
            {renderRoundSetup(round)}

            {/* Feedback Phase */}
            {renderRoundFeedback(round)}

            {/* Post-Feedback Phase */}
            {round.status === 'completed' && renderPostFeedback(round)}
          </div>
        ))}
      </div>

      {/* Resizable and Reorderable Round History Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-gray-600" />
            Round History
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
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
                          onSort={handleSort}
                          sortColumn={sortColumn}
                          sortDirection={sortDirection}
                          onResize={handleResize}
                          onMove={moveColumn}
                          width={columnWidths[column.id]}
                        />
                      )
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {interviewData.rounds.map((round) => (
                    <TableRow key={round.id} className="hover:bg-muted/25">
                      {orderedColumns.map((column) =>
                        visibleColumns.includes(column.id) && (
                          <TableCell
                            key={column.id}
                            style={{ width: columnWidths[column.id] || column.width }}
                          >
                            {renderCell(column, round)}
                          </TableCell>
                        )
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </DndProvider>
          </div>
        </CardContent>
      </Card>

      {/* Footer Actions */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={addNextRound}
              className="flex items-center gap-2"
              disabled={interviewData.rounds[interviewData.rounds.length - 1]?.status !== 'completed'}
            >
              <Plus className="h-4 w-4" />
              Add Next Round
            </Button>

            <div className="flex gap-2">
              <Button variant="outline" className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                Save Draft
              </Button>
              <Button
                onClick={handleSubmitInterviews}
                className="flex items-center gap-2"
              >
                <Send className="h-4 w-4" />
                Submit Interviews
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default InterviewsTab