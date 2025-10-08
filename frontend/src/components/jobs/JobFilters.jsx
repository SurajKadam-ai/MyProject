import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Search,
  Filter,
  X,
  Calendar,
  MapPin,
  Building,
  Clock,
  Users,
  ChevronDown,
  RefreshCw
} from 'lucide-react'

const JobFilters = ({
  filters,
  searchInput = '',
  onFilterChange,
  onClearFilters,
  totalJobs = 0,
  isCollapsed = false,
  onToggleCollapse
}) => {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false)

  const departments = [
    'Engineering',
    'Human Resources',
    'Sales',
    'Marketing',
    'Finance',
    'Operations',
    'Data',
    'Product',
    'Design',
    'Legal',
    'Security',
    'Customer Success'
  ]

  const locations = [
    'USA',
    'India',
    'Remote',
    'Hybrid',
    'San Francisco, CA',
    'New York, NY',
    'Austin, TX',
    'Seattle, WA',
    'Boston, MA',
    'Chicago, IL',
    'Los Angeles, CA',
    'Bangalore, India',
    'Mumbai, India',
    'Hyderabad, India'
  ]

  const jobTypes = [
    { id: 'Full-time', label: 'Full Time' },
    { id: 'Part-time', label: 'Part Time' },
    { id: 'Hourly', label: 'Hourly' }
  ]

  const employmentTypes = [
    { id: 'Employee', label: 'Employee' },
    { id: 'Contract', label: 'Contract' },
    { id: 'Internship', label: 'Internship' }
  ]

  const statuses = [
    { id: 'Approved', label: 'Open', color: 'bg-green-100 text-green-800' },
    { id: 'On Hold', label: 'On Hold', color: 'bg-yellow-100 text-yellow-800' },
    { id: 'Cancelled', label: 'Closed', color: 'bg-red-100 text-red-800' },
    { id: 'Draft', label: 'Draft', color: 'bg-gray-100 text-gray-800' },
    { id: 'Pending Approval', label: 'Pending Approval', color: 'bg-blue-100 text-blue-800' }
  ]

  const priorities = [
    { id: 'High', label: 'High', color: 'bg-red-100 text-red-800' },
    { id: 'Medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
    { id: 'Low', label: 'Low', color: 'bg-gray-100 text-gray-800' }
  ]

  const handleJobTypeChange = (typeId, checked) => {
    const currentTypes = filters.jobType ? filters.jobType.split(',') : []
    let newTypes

    if (checked) {
      newTypes = [...currentTypes, typeId]
    } else {
      newTypes = currentTypes.filter(type => type !== typeId)
    }

    onFilterChange('jobType', newTypes.join(','))
  }

  const handleEmploymentTypeChange = (typeId, checked) => {
    const currentTypes = filters.employmentCategory ? filters.employmentCategory.split(',') : []
    let newTypes

    if (checked) {
      newTypes = [...currentTypes, typeId]
    } else {
      newTypes = currentTypes.filter(type => type !== typeId)
    }

    onFilterChange('employmentCategory', newTypes.join(','))
  }

  const handleStatusChange = (statusId, checked) => {
    const currentStatuses = filters.requisitionStatus ? filters.requisitionStatus.split(',') : []
    let newStatuses

    if (checked) {
      newStatuses = [...currentStatuses, statusId]
    } else {
      newStatuses = currentStatuses.filter(status => status !== statusId)
    }

    onFilterChange('requisitionStatus', newStatuses.join(','))
  }

  const getActiveFiltersCount = () => {
    return Object.values(filters).filter(value => value && value.trim() !== '').length
  }

  const getSelectedJobTypes = () => {
    return filters.jobType ? filters.jobType.split(',').filter(t => t) : []
  }

  const getSelectedEmploymentTypes = () => {
    return filters.employmentCategory ? filters.employmentCategory.split(',').filter(t => t) : []
  }

  const getSelectedStatuses = () => {
    return filters.requisitionStatus ? filters.requisitionStatus.split(',').filter(t => t) : []
  }

  const activeFiltersCount = getActiveFiltersCount()

  if (isCollapsed) {
    return (
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search job titles, keywords, or departments..."
                  value={searchInput}
                  onChange={(e) => onFilterChange('jobTitle', e.target.value)}
                  className="pl-10 pr-4"
                />
              </div>
            </div>
            <Button
              variant="outline"
              onClick={onToggleCollapse}
              className="flex items-center gap-2"
            >
              <Filter className="h-4 w-4" />
              Filters
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
          </div>

          {/* Active Filters Preview */}
          {activeFiltersCount > 1 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {filters.department && (
                <Badge variant="outline" className="text-xs">
                  Dept: {filters.department}
                  <button
                    onClick={() => onFilterChange('department', '')}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {filters.location && (
                <Badge variant="outline" className="text-xs">
                  Location: {filters.location}
                  <button
                    onClick={() => onFilterChange('location', '')}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {filters.priority && (
                <Badge variant="outline" className="text-xs">
                  Priority: {filters.priority}
                  <button
                    onClick={() => onFilterChange('priority', '')}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {activeFiltersCount > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{activeFiltersCount - 3} more
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="mb-6">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-lg">Search & Filter Jobs</CardTitle>
            {totalJobs > 0 && (
              <Badge variant="secondary" className="text-sm">
                {totalJobs} {totalJobs === 1 ? 'job' : 'jobs'}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            {activeFiltersCount > 0 && (
              <Button variant="ghost" size="sm" onClick={onClearFilters}>
                <RefreshCw className="h-4 w-4 mr-1" />
                Clear All
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={onToggleCollapse}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Primary Search */}
        <div className="space-y-2">
          <Label htmlFor="search" className="text-sm font-medium">
            Job Title / Keywords
          </Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              id="search"
              placeholder="Search job titles, keywords, or skills..."
              value={searchInput}
              onChange={(e) => onFilterChange('jobTitle', e.target.value)}
              className="pl-10 pr-4 text-base"
            />
          </div>
        </div>

        {/* Quick Filters Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Department */}
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Building className="h-4 w-4" />
              Department
            </Label>
            <Select value={filters.department || 'all'} onValueChange={(value) => onFilterChange('department', value)}>
              <SelectTrigger>
                <SelectValue placeholder="All Departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map((dept) => (
                  <SelectItem key={dept} value={dept}>
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Location
            </Label>
            <Select value={filters.location || 'all'} onValueChange={(value) => onFilterChange('location', value)}>
              <SelectTrigger>
                <SelectValue placeholder="All Locations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {locations.map((location) => (
                  <SelectItem key={location} value={location}>
                    {location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Priority</Label>
            <Select value={filters.priority || 'all'} onValueChange={(value) => onFilterChange('priority', value)}>
              <SelectTrigger>
                <SelectValue placeholder="All Priorities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                {priorities.map((priority) => (
                  <SelectItem key={priority.id} value={priority.id}>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${
                        priority.id === 'High' ? 'bg-red-500' :
                        priority.id === 'Medium' ? 'bg-yellow-500' :
                        'bg-gray-400'
                      }`} />
                      {priority.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Advanced Toggle */}
          <div className="space-y-2">
            <Label className="text-sm font-medium opacity-0">Advanced</Label>
            <Button
              variant="outline"
              onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
              className="w-full justify-between"
            >
              Advanced Filters
              <ChevronDown className={`h-4 w-4 transition-transform ${isAdvancedOpen ? 'rotate-180' : ''}`} />
            </Button>
          </div>
        </div>

        {/* Advanced Filters */}
        {isAdvancedOpen && (
          <div className="space-y-6 pt-4 border-t">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Job Type */}
              <div className="space-y-3">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Job Type
                </Label>
                <div className="space-y-2">
                  {jobTypes.map((type) => (
                    <div key={type.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`jobType-${type.id}`}
                        checked={getSelectedJobTypes().includes(type.id)}
                        onCheckedChange={(checked) => handleJobTypeChange(type.id, checked)}
                      />
                      <Label
                        htmlFor={`jobType-${type.id}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {type.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Employment Type */}
              <div className="space-y-3">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Employment Type
                </Label>
                <div className="space-y-2">
                  {employmentTypes.map((type) => (
                    <div key={type.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`empType-${type.id}`}
                        checked={getSelectedEmploymentTypes().includes(type.id)}
                        onCheckedChange={(checked) => handleEmploymentTypeChange(type.id, checked)}
                      />
                      <Label
                        htmlFor={`empType-${type.id}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {type.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Status Selection */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Status</Label>
              <div className="flex flex-wrap gap-2">
                {statuses.map((status) => (
                  <div key={status.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`status-${status.id}`}
                      checked={getSelectedStatuses().includes(status.id)}
                      onCheckedChange={(checked) => handleStatusChange(status.id, checked)}
                    />
                    <Label
                      htmlFor={`status-${status.id}`}
                      className="cursor-pointer"
                    >
                      <Badge
                        variant="outline"
                        className={`${status.color} border-current`}
                      >
                        {status.label}
                      </Badge>
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Date Ranges */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Requisition Date Range
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="reqDateFrom" className="text-xs text-muted-foreground">
                      From
                    </Label>
                    <Input
                      id="reqDateFrom"
                      type="date"
                      value={filters.requisitionDateFrom}
                      onChange={(e) => onFilterChange('requisitionDateFrom', e.target.value)}
                      className="text-sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="reqDateTo" className="text-xs text-muted-foreground">
                      To
                    </Label>
                    <Input
                      id="reqDateTo"
                      type="date"
                      value={filters.requisitionDateTo}
                      onChange={(e) => onFilterChange('requisitionDateTo', e.target.value)}
                      className="text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Expected Joining Date Range
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="joinDateFrom" className="text-xs text-muted-foreground">
                      From
                    </Label>
                    <Input
                      id="joinDateFrom"
                      type="date"
                      value={filters.expectedJoiningDateFrom}
                      onChange={(e) => onFilterChange('expectedJoiningDateFrom', e.target.value)}
                      className="text-sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="joinDateTo" className="text-xs text-muted-foreground">
                      To
                    </Label>
                    <Input
                      id="joinDateTo"
                      type="date"
                      value={filters.expectedJoiningDateTo}
                      onChange={(e) => onFilterChange('expectedJoiningDateTo', e.target.value)}
                      className="text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active Filters Display */}
        {activeFiltersCount > 0 && (
          <div className="pt-4 border-t">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              Active Filters ({activeFiltersCount}):
            </div>
            <div className="flex flex-wrap gap-1">
              {filters.jobTitle && (
                <Badge variant="secondary">
                  Search: "{filters.jobTitle}"
                  <button
                    onClick={() => onFilterChange('jobTitle', '')}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {filters.department && (
                <Badge variant="secondary">
                  Dept: {filters.department}
                  <button
                    onClick={() => onFilterChange('department', '')}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {filters.location && (
                <Badge variant="secondary">
                  Location: {filters.location}
                  <button
                    onClick={() => onFilterChange('location', '')}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {filters.priority && (
                <Badge variant="secondary">
                  Priority: {filters.priority}
                  <button
                    onClick={() => onFilterChange('priority', '')}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {getSelectedJobTypes().length > 0 && (
                <Badge variant="secondary">
                  Job Types: {getSelectedJobTypes().join(', ')}
                  <button
                    onClick={() => onFilterChange('jobType', '')}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {getSelectedEmploymentTypes().length > 0 && (
                <Badge variant="secondary">
                  Employment: {getSelectedEmploymentTypes().join(', ')}
                  <button
                    onClick={() => onFilterChange('employmentCategory', '')}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {getSelectedStatuses().length > 0 && (
                <Badge variant="secondary">
                  Status: {getSelectedStatuses().map(s => statuses.find(st => st.id === s)?.label || s).join(', ')}
                  <button
                    onClick={() => onFilterChange('requisitionStatus', '')}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default JobFilters