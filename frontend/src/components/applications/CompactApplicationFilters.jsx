import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Search, Filter, X, RotateCcw, ChevronDown } from 'lucide-react'

const CompactApplicationFilters = ({ filters, onFiltersChange, onClearFilters }) => {
  // State management
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const filterPanelRef = useRef(null)

  // Advanced filters state
  const [advancedFilters, setAdvancedFilters] = useState({
    status: '',
    department: '',
    jobLocation: '',
    appliedDateFrom: '',
    appliedDateTo: '',
    source: '',
    scoreMin: '',
    scoreMax: '',
    currentStage: ''
  })

  // Initialize with current filters
  useEffect(() => {
    setSearchTerm(filters?.candidateName || '')
    setAdvancedFilters({
      status: filters?.status || '',
      department: filters?.department || '',
      jobLocation: filters?.jobLocation || '',
      appliedDateFrom: filters?.appliedDateFrom || '',
      appliedDateTo: filters?.appliedDateTo || '',
      source: filters?.source || '',
      scoreMin: filters?.scoreMin || '',
      scoreMax: filters?.scoreMax || '',
      currentStage: filters?.currentStage || ''
    })
  }, [filters])

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (filterPanelRef.current && !filterPanelRef.current.contains(event.target)) {
        setShowAdvancedFilters(false)
      }
    }

    if (showAdvancedFilters) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
  }, [showAdvancedFilters])

  // Status options
  const statusOptions = [
    'applied', 'screening', 'interviewing', 'interviewed',
    'offer', 'hired', 'rejected', 'withdrawn'
  ]

  // Department options
  const departmentOptions = [
    'Engineering', 'Human Resources', 'Sales', 'Marketing',
    'Finance', 'Operations', 'Product', 'Design', 'Data'
  ]

  // Location options
  const locationOptions = ['USA', 'India', 'Remote']

  // Source options
  const sourceOptions = [
    'Career Site', 'Job Board', 'Referral', 'Social Media', 'Agency', 'Direct Application'
  ]

  // Current stage options
  const stageOptions = [
    'Initial Review', 'Phone Screening', 'Technical Interview',
    'Panel Interview', 'Reference Check', 'Final Interview', 'Offer Extended'
  ]

  // Handle search input change
  const handleSearchChange = (value) => {
    setSearchTerm(value)
    // Apply search immediately for better UX
    if (onFiltersChange) {
      onFiltersChange({ ...filters, candidateName: value })
    }
  }

  // Handle advanced filter changes
  const handleAdvancedFilterChange = (field, value) => {
    setAdvancedFilters(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Apply advanced filters
  const applyAdvancedFilters = () => {
    if (onFiltersChange) {
      onFiltersChange({
        candidateName: searchTerm,
        ...advancedFilters
      })
    }
    setShowAdvancedFilters(false)
  }

  // Clear all filters
  const clearAllFilters = () => {
    const emptyFilters = {
      candidateName: '',
      status: '',
      department: '',
      jobLocation: '',
      appliedDateFrom: '',
      appliedDateTo: '',
      source: '',
      scoreMin: '',
      scoreMax: '',
      currentStage: ''
    }
    setSearchTerm('')
    setAdvancedFilters({
      status: '',
      department: '',
      jobLocation: '',
      appliedDateFrom: '',
      appliedDateTo: '',
      source: '',
      scoreMin: '',
      scoreMax: '',
      currentStage: ''
    })
    if (onClearFilters) {
      onClearFilters()
    }
    setShowAdvancedFilters(false)
  }

  // Count active filters (excluding search)
  const activeAdvancedFilterCount = Object.values(advancedFilters).filter(value =>
    value && value.toString().trim()
  ).length

  const hasActiveFilters = searchTerm || activeAdvancedFilterCount > 0

  return (
    <div className="relative" ref={filterPanelRef}>
      {/* Compact Search Bar */}
      <div className="flex items-center gap-2 justify-end">
        {/* Search Input */}
        <div className="relative w-80">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search applications by candidate name..."
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10 pr-4"
          />
        </div>

        {/* Filter Toggle Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
          className={`relative ${showAdvancedFilters ? 'bg-accent' : ''}`}
        >
          <Filter className="h-4 w-4" />
          <ChevronDown
            className={`ml-1 h-3 w-3 transition-transform duration-200 ${
              showAdvancedFilters ? 'rotate-180' : ''
            }`}
          />
          {activeAdvancedFilterCount > 0 && (
            <Badge
              variant="secondary"
              className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs"
            >
              {activeAdvancedFilterCount}
            </Badge>
          )}
        </Button>

        {/* Clear Filters Button (shown when filters are active) */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Expandable Advanced Filters Panel */}
      <div
        className={`absolute top-full right-0 mt-2 w-[500px] z-50 transition-all duration-300 ease-in-out transform origin-top ${
          showAdvancedFilters
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
        }`}
      >
        <Card className="shadow-lg border">
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">Advanced Filters</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAdvancedFilters(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Status and Department Row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Application Status
                </label>
                <select
                  value={advancedFilters.status}
                  onChange={(e) => handleAdvancedFilterChange('status', e.target.value)}
                  className="flex h-8 w-full rounded-md border border-input bg-background px-2 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">All Statuses</option>
                  {statusOptions.map(status => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Department
                </label>
                <select
                  value={advancedFilters.department}
                  onChange={(e) => handleAdvancedFilterChange('department', e.target.value)}
                  className="flex h-8 w-full rounded-md border border-input bg-background px-2 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">All Departments</option>
                  {departmentOptions.map(dept => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Location and Source Row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Job Location
                </label>
                <select
                  value={advancedFilters.jobLocation}
                  onChange={(e) => handleAdvancedFilterChange('jobLocation', e.target.value)}
                  className="flex h-8 w-full rounded-md border border-input bg-background px-2 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">All Locations</option>
                  {locationOptions.map(location => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Application Source
                </label>
                <select
                  value={advancedFilters.source}
                  onChange={(e) => handleAdvancedFilterChange('source', e.target.value)}
                  className="flex h-8 w-full rounded-md border border-input bg-background px-2 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">All Sources</option>
                  {sourceOptions.map(source => (
                    <option key={source} value={source}>
                      {source}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Current Stage */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">
                Current Stage
              </label>
              <select
                value={advancedFilters.currentStage}
                onChange={(e) => handleAdvancedFilterChange('currentStage', e.target.value)}
                className="flex h-8 w-full rounded-md border border-input bg-background px-2 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">All Stages</option>
                {stageOptions.map(stage => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Ranges */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Applied Date From
                </label>
                <Input
                  type="date"
                  value={advancedFilters.appliedDateFrom}
                  onChange={(e) => handleAdvancedFilterChange('appliedDateFrom', e.target.value)}
                  className="h-8"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Applied Date To
                </label>
                <Input
                  type="date"
                  value={advancedFilters.appliedDateTo}
                  onChange={(e) => handleAdvancedFilterChange('appliedDateTo', e.target.value)}
                  className="h-8"
                />
              </div>
            </div>

            {/* Score Range */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Min Score
                </label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="0"
                  value={advancedFilters.scoreMin}
                  onChange={(e) => handleAdvancedFilterChange('scoreMin', e.target.value)}
                  className="h-8"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Max Score
                </label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="100"
                  value={advancedFilters.scoreMax}
                  onChange={(e) => handleAdvancedFilterChange('scoreMax', e.target.value)}
                  className="h-8"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2">
              <Button
                onClick={applyAdvancedFilters}
                size="sm"
                className="flex-1"
              >
                Apply Filters
              </Button>
              <Button
                variant="outline"
                onClick={clearAllFilters}
                size="sm"
                disabled={!hasActiveFilters}
              >
                <RotateCcw className="h-3 w-3 mr-1" />
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default CompactApplicationFilters