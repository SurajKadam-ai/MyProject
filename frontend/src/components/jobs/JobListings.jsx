import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import ConfigurableJobsTable from './ConfigurableJobsTable'
import {
  Eye,
  Sparkles,
  SquarePen,
  Trash2,
  MoreHorizontal,
  MapPin,
  Calendar,
  Clock,
  Users,
  Building,
  DollarSign,
  Briefcase,
  Star,
  AlertCircle,
  CheckCircle,
  XCircle,
  Pause
} from 'lucide-react'

const JobListings = ({
  jobs = [],
  loading = false,
  pagination = { page: 1, limit: 10, total: 0, pages: 0 },
  onPageChange,
  viewMode = 'table', // 'table' or 'grid'
  onViewModeChange,
  userPermissions = { canEdit: false, canDelete: false }
}) => {
  const navigate = useNavigate()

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

  const canDeleteJob = (job) => {
    return userPermissions.canDelete && (job.candidatesMapped === 0 || !job.candidatesMapped)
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

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-3">Loading job listings...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (jobs.length === 0) {
    return (
      <Card>
        <CardContent className="p-12">
          <div className="text-center">
            <Briefcase className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No job listings found</h3>
            <p className="text-muted-foreground mb-4">
              No jobs match your current filters. Try adjusting your search criteria.
            </p>
            <Button variant="outline" onClick={() => window.location.reload()}>
              Refresh Jobs
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (viewMode === 'grid') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobs.map((job) => {
            const statusConfig = getStatusConfig(job.requisitionStatus)
            const priorityConfig = getPriorityConfig(job.priority)
            const StatusIcon = statusConfig.icon

            return (
              <Card key={job.id} className="hover:shadow-lg transition-shadow duration-200">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <Link
                        to={`/jobs/${job.id}`}
                        className="text-lg font-semibold hover:underline text-primary"
                      >
                        {job.jobTitle}
                      </Link>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Building className="h-4 w-4" />
                        {job.department}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${priorityConfig.indicator}`} />
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => navigate(`/jobs/${job.id}`)} className="text-blue-600">
                            <Sparkles className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          {userPermissions.canEdit && (
                            <DropdownMenuItem onClick={() => navigate(`/jobs/${job.id}/edit`)} className="text-amber-600">
                              <SquarePen className="mr-2 h-4 w-4" />
                              Edit Job
                            </DropdownMenuItem>
                          )}
                          {canDeleteJob(job) && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-red-600">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{job.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{job.numberOfPositions} position{job.numberOfPositions !== 1 ? 's' : ''}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className={statusConfig.color}>
                      <StatusIcon className="mr-1 h-3 w-3" />
                      {statusConfig.label}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {job.jobType}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {job.employmentCategory}
                    </Badge>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>Posted {formatDate(job.requisitionDate)}</span>
                    </div>
                    {job.candidatesMapped > 0 && (
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>{job.candidatesMapped} candidates applied</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex justify-between items-center mt-6">
            <p className="text-sm text-muted-foreground">
              Page {pagination.page} of {pagination.pages} ({pagination.total} total jobs)
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    )
  }

  // Table View - Use ConfigurableJobsTable
  return (
    <div className="space-y-4">
      <ConfigurableJobsTable
        jobs={jobs}
        loading={loading}
        userPermissions={userPermissions}
      />

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-between items-center">
          <p className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.pages} ({pagination.total} total jobs)
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.pages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default JobListings