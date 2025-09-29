import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchJobs, setPagination } from '../../store/slices/jobsSlice'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import JobFilters from '../../components/jobs/JobFilters'
import JobListings from '../../components/jobs/JobListings'
import { Plus, Search, LayoutGrid, LayoutList, Briefcase, Users, FileText, TrendingUp } from 'lucide-react'

const JobsPage = () => {
  const dispatch = useDispatch()
  const {
    jobs = [],
    loading = false,
    error = null,
    pagination = { page: 1, limit: 10, total: 0, pages: 0 }
  } = useSelector((state) => state.jobs || {})
  const { user } = useSelector((state) => state.auth)

  const [filters, setFilters] = useState({
    jobTitle: '',
    department: '',
    location: '',
    jobType: '',
    employmentCategory: '',
    requisitionStatus: '',
    priority: '',
    requisitionDateFrom: '',
    requisitionDateTo: '',
    expectedJoiningDateFrom: '',
    expectedJoiningDateTo: ''
  })

  const [viewMode, setViewMode] = useState('table') // 'table' or 'grid'
  const [filtersCollapsed, setFiltersCollapsed] = useState(false)

  useEffect(() => {
    dispatch(fetchJobs({
      page: pagination.page,
      limit: pagination.limit,
      ...filters
    }))
  }, [dispatch, pagination.page, pagination.limit, filters])

  const canCreateJob = ['admin', 'hr_manager'].includes(user?.role)
  const canEdit = ['admin', 'hr_manager'].includes(user?.role)
  const canDelete = ['admin', 'hr_manager'].includes(user?.role)

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved': return 'default'
      case 'Draft': return 'secondary'
      case 'Pending Approval': return 'outline'
      case 'On Hold': return 'destructive'
      case 'Cancelled': return 'destructive'
      case 'Rejected': return 'destructive'
      default: return 'outline'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'destructive'
      case 'Medium': return 'default'
      case 'Low': return 'secondary'
      default: return 'outline'
    }
  }

  const handleFilterChange = (field, value) => {
    // Convert "all" values to empty strings for API calls
    const apiValue = value === 'all' ? '' : value
    const newFilters = { ...filters, [field]: apiValue }

    setFilters(newFilters)
    dispatch(setPagination({ page: 1 }))
    dispatch(fetchJobs({
      page: 1,
      limit: pagination.limit,
      ...newFilters
    }))
  }

  const handleClearFilters = () => {
    const clearedFilters = {
      jobTitle: '',
      department: '',
      location: '',
      jobType: '',
      employmentCategory: '',
      requisitionStatus: '',
      priority: '',
      requisitionDateFrom: '',
      requisitionDateTo: '',
      expectedJoiningDateFrom: '',
      expectedJoiningDateTo: ''
    }
    setFilters(clearedFilters)
    dispatch(setPagination({ page: 1 }))
    dispatch(fetchJobs({
      page: 1,
      limit: pagination.limit,
      ...clearedFilters
    }))
  }

  // Pagination handler
  const handlePageChange = (newPage) => {
    dispatch(setPagination({ page: newPage }))
    dispatch(fetchJobs({
      page: newPage,
      limit: pagination.limit,
      ...filters
    }))
  }

  // Server-side pagination and filtering - jobs are already filtered and paginated by the backend
  const paginatedJobs = jobs

  const canDeleteJob = (job) => {
    return canDelete && job.candidatesMapped === 0
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading jobs...</div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Job Requisitions</h1>
          <p className="text-muted-foreground">Manage job openings and requisitions</p>
        </div>
        <div className="flex gap-2">
          <div className="flex items-center border rounded-lg p-1">
            <Button
              variant={viewMode === 'table' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('table')}
            >
              <LayoutList className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
          {canCreateJob && (
            <Button asChild>
              <Link to="/jobs/create">
                <Plus className="mr-2 h-4 w-4" />
                Create Job Requisition
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pagination.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              All job requisitions
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Positions</CardTitle>
            <Badge variant="default" className="text-xs">Active</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {jobs.filter(job => job.requisitionStatus === 'Approved').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Currently hiring
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Applications</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {jobs.reduce((sum, job) => sum + (job.candidatesMapped || 0), 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total candidates applied
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Priority</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {jobs.filter(job => job.priority === 'High').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Urgent positions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Error Display */}
      {error && (
        <Card className="border-destructive">
          <CardContent className="p-4">
            <div className="text-destructive">
              <strong>Error:</strong> {error}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Enhanced Filters */}
      <JobFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
        totalJobs={pagination.total}
        isCollapsed={filtersCollapsed}
        onToggleCollapse={() => setFiltersCollapsed(!filtersCollapsed)}
      />

      {/* Enhanced Job Listings */}
      <JobListings
        jobs={jobs}
        loading={loading}
        pagination={pagination}
        onPageChange={handlePageChange}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        userPermissions={{
          canEdit: canEdit,
          canDelete: canDelete
        }}
      />
    </div>
  )
}

export default JobsPage