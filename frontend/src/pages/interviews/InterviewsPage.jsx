import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { fetchInterviews } from '@/store/slices/interviewsSlice'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Plus, Calendar, Search, Filter, Clock, CheckCircle, XCircle } from 'lucide-react'
import { format } from 'date-fns'

const InterviewsPage = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { interviews, loading } = useSelector((state) => state.interviews)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    dispatch(fetchInterviews())
  }, [dispatch])

  const handleRowClick = (interview) => {
    if (interview.applicationId) {
      // Navigate to application detail page with interviews tab
      navigate(`/applications/${interview.applicationId}?tab=interviews`)
    }
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      scheduled: { variant: 'default', icon: Clock, color: 'text-blue-600' },
      completed: { variant: 'success', icon: CheckCircle, color: 'text-green-600' },
      cancelled: { variant: 'destructive', icon: XCircle, color: 'text-red-600' },
      rescheduled: { variant: 'secondary', icon: Calendar, color: 'text-orange-600' },
    }

    const config = statusConfig[status?.toLowerCase()] || statusConfig.scheduled
    const Icon = config.icon

    return (
      <Badge variant={config.variant} className="flex items-center gap-1 w-fit">
        <Icon className={`h-3 w-3 ${config.color}`} />
        {status}
      </Badge>
    )
  }

  const getInterviewTypeBadge = (type) => {
    const typeColors = {
      phone: 'bg-blue-100 text-blue-800',
      video: 'bg-purple-100 text-purple-800',
      technical: 'bg-green-100 text-green-800',
      panel: 'bg-orange-100 text-orange-800',
      onsite: 'bg-red-100 text-red-800',
    }

    return (
      <span className={`px-2 py-1 rounded-md text-xs font-medium ${typeColors[type?.toLowerCase()] || 'bg-gray-100 text-gray-800'}`}>
        {type}
      </span>
    )
  }

  const filteredInterviews = interviews?.filter((interview) => {
    const matchesSearch =
      interview.candidateName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      interview.jobTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      interview.type?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === 'all' || interview.status?.toLowerCase() === statusFilter.toLowerCase()

    return matchesSearch && matchesStatus
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading interviews...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Interviews</h1>
          <p className="text-muted-foreground">
            Schedule and manage interviews - {filteredInterviews?.length || 0} total
          </p>
        </div>
        <Button asChild>
          <Link to="/interviews/create">
            <Plus className="mr-2 h-4 w-4" />
            Schedule Interview
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search by candidate, job, or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[200px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="rescheduled">Rescheduled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Interviews Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="mr-2 h-5 w-5" />
            All Interviews ({filteredInterviews?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!filteredInterviews || filteredInterviews.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Calendar className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p className="text-lg font-medium">No interviews found</p>
              <p className="text-sm mt-1">
                {searchTerm || statusFilter !== 'all'
                  ? 'Try adjusting your filters'
                  : 'Schedule your first interview to get started'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Candidate</TableHead>
                    <TableHead>Job Position</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInterviews.map((interview) => (
                    <TableRow
                      key={interview.id}
                      className="hover:bg-muted/50 cursor-pointer"
                      onClick={() => handleRowClick(interview)}
                    >
                      <TableCell>
                        <div>
                          <div className="font-medium">{interview.candidateName || 'N/A'}</div>
                          <div className="text-xs text-muted-foreground">
                            ID: {interview.applicationId?.slice(0, 8) || 'N/A'}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{interview.jobTitle || 'N/A'}</div>
                      </TableCell>
                      <TableCell>{getInterviewTypeBadge(interview.type)}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {interview.scheduledDate
                              ? format(new Date(interview.scheduledDate), 'MMM dd, yyyy')
                              : 'Not scheduled'}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {interview.scheduledDate
                              ? format(new Date(interview.scheduledDate), 'hh:mm a')
                              : ''}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3 text-gray-400" />
                          {interview.duration || 0} min
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{interview.location || 'N/A'}</div>
                      </TableCell>
                      <TableCell>{getStatusBadge(interview.status)}</TableCell>
                      <TableCell>
                        {interview.rating ? (
                          <div className="flex items-center gap-1">
                            <span className="text-yellow-500">★</span>
                            <span className="font-medium">{interview.rating}/5</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">No rating</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation() // Prevent row click
                            handleRowClick(interview)
                          }}
                        >
                          View Application
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default InterviewsPage