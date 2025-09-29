import { useState, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setFilters } from '@/store/slices/candidatesSlice'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Search, Filter, X, RotateCcw, ChevronDown } from 'lucide-react'

const CompactCandidateFilters = () => {
  const dispatch = useDispatch()
  const { filters } = useSelector((state) => state.candidates)

  // State management
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const filterPanelRef = useRef(null)

  // Advanced filters state
  const [advancedFilters, setAdvancedFilters] = useState({
    email: '',
    source: '',
    minExperience: '',
    maxExperience: '',
    skills: '',
    status: '',
    location: ''
  })

  // Initialize with current filters
  useEffect(() => {
    setSearchTerm(filters.search || '')
    setAdvancedFilters({
      email: filters.email || '',
      source: filters.source || '',
      minExperience: filters.minExperience || '',
      maxExperience: filters.maxExperience || '',
      skills: filters.skills || '',
      status: filters.status || '',
      location: filters.location || ''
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

  // Source and status options
  const sourceOptions = [
    'Referral', 'Career Site', 'Job Board', 'Social Media',
    'Campus', 'Agency', 'Other'
  ]

  const statusOptions = [
    'New', 'In Progress', 'Interview Scheduled', 'On Hold',
    'Offered', 'Rejected', 'Hired'
  ]

  // Handle search input change with debouncing
  const handleSearchChange = (value) => {
    setSearchTerm(value)
    // Apply search immediately for better UX
    dispatch(setFilters({ ...filters, search: value }))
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
    dispatch(setFilters({
      search: searchTerm,
      ...advancedFilters
    }))
    setShowAdvancedFilters(false)
  }

  // Clear all filters
  const clearAllFilters = () => {
    const emptyFilters = {
      search: '',
      email: '',
      source: '',
      minExperience: '',
      maxExperience: '',
      skills: '',
      status: '',
      location: ''
    }
    setSearchTerm('')
    setAdvancedFilters({
      email: '',
      source: '',
      minExperience: '',
      maxExperience: '',
      skills: '',
      status: '',
      location: ''
    })
    dispatch(setFilters(emptyFilters))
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
            placeholder="Search candidates by name..."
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
        className={`absolute top-full right-0 mt-2 w-96 z-50 transition-all duration-300 ease-in-out transform origin-top ${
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

            {/* Email Filter */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">
                Email / Contact
              </label>
              <Input
                placeholder="Search by email or phone..."
                value={advancedFilters.email}
                onChange={(e) => handleAdvancedFilterChange('email', e.target.value)}
                className="h-8"
              />
            </div>

            {/* Source and Status Row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Source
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

              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Status
                </label>
                <select
                  value={advancedFilters.status}
                  onChange={(e) => handleAdvancedFilterChange('status', e.target.value)}
                  className="flex h-8 w-full rounded-md border border-input bg-background px-2 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">All Statuses</option>
                  {statusOptions.map(status => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Experience Range */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Min Experience (years)
                </label>
                <Input
                  type="number"
                  min="0"
                  max="50"
                  placeholder="Min"
                  value={advancedFilters.minExperience}
                  onChange={(e) => handleAdvancedFilterChange('minExperience', e.target.value)}
                  className="h-8"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Max Experience (years)
                </label>
                <Input
                  type="number"
                  min="0"
                  max="50"
                  placeholder="Max"
                  value={advancedFilters.maxExperience}
                  onChange={(e) => handleAdvancedFilterChange('maxExperience', e.target.value)}
                  className="h-8"
                />
              </div>
            </div>

            {/* Skills */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">
                Skills
              </label>
              <Input
                placeholder="e.g., React, TypeScript, Node.js"
                value={advancedFilters.skills}
                onChange={(e) => handleAdvancedFilterChange('skills', e.target.value)}
                className="h-8"
              />
            </div>

            {/* Location */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">
                Location
              </label>
              <Input
                placeholder="Search by location..."
                value={advancedFilters.location}
                onChange={(e) => handleAdvancedFilterChange('location', e.target.value)}
                className="h-8"
              />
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

export default CompactCandidateFilters