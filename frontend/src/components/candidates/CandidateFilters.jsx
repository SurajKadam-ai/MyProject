import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setFilters } from '@/store/slices/candidatesSlice'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Search, Filter, X, RotateCcw } from 'lucide-react'

const CandidateFilters = () => {
  const dispatch = useDispatch()
  const { filters } = useSelector((state) => state.candidates)

  // Local state for form inputs
  const [formFilters, setFormFilters] = useState({
    search: '',
    email: '',
    source: '',
    minExperience: '',
    maxExperience: '',
    skills: '',
    status: '',
    location: ''
  })

  // Initialize form with current filters
  useEffect(() => {
    setFormFilters({
      search: filters.search || '',
      email: filters.email || '',
      source: filters.source || '',
      minExperience: filters.minExperience || '',
      maxExperience: filters.maxExperience || '',
      skills: filters.skills || '',
      status: filters.status || '',
      location: filters.location || ''
    })
  }, [filters])

  // Source options - matching database enum values
  const sourceOptions = [
    'Referral',
    'Career Site',
    'Job Board',
    'Social Media',
    'Campus',
    'Agency',
    'Other'
  ]

  // Status options - matching database enum values
  const statusOptions = [
    'New',
    'In Progress',
    'Interview Scheduled',
    'On Hold',
    'Offered',
    'Rejected',
    'Hired'
  ]

  const handleInputChange = (field, value) => {
    setFormFilters(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const applyFilters = () => {
    dispatch(setFilters(formFilters))
  }

  const clearFilters = () => {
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
    setFormFilters(emptyFilters)
    dispatch(setFilters(emptyFilters))
  }

  // Count active filters
  const activeFilterCount = Object.values(formFilters).filter(value => value && value.toString().trim()).length

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <Filter className="mr-2 h-5 w-5" />
            Search & Filters
            {activeFilterCount > 0 && (
              <Badge variant="secondary" className="ml-2">
                {activeFilterCount} active
              </Badge>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            disabled={activeFilterCount === 0}
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Clear All
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* First Row - Primary Search */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Candidate Name</label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name..."
                value={formFilters.search}
                onChange={(e) => handleInputChange('search', e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Email / Contact</label>
            <Input
              placeholder="Search by email or phone..."
              value={formFilters.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
            />
          </div>
        </div>

        {/* Second Row - Source and Experience */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Source</label>
            <select
              value={formFilters.source}
              onChange={(e) => handleInputChange('source', e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
            <label className="text-sm font-medium">Min Experience (years)</label>
            <Input
              type="number"
              min="0"
              max="50"
              placeholder="Min"
              value={formFilters.minExperience}
              onChange={(e) => handleInputChange('minExperience', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Max Experience (years)</label>
            <Input
              type="number"
              min="0"
              max="50"
              placeholder="Max"
              value={formFilters.maxExperience}
              onChange={(e) => handleInputChange('maxExperience', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Status</label>
            <select
              value={formFilters.status}
              onChange={(e) => handleInputChange('status', e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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

        {/* Third Row - Skills and Location */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Skills</label>
            <Input
              placeholder="e.g., React, TypeScript, Node.js (comma separated)"
              value={formFilters.skills}
              onChange={(e) => handleInputChange('skills', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Location</label>
            <Input
              placeholder="Search by current or preferred location..."
              value={formFilters.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button onClick={applyFilters} className="flex-1 md:flex-none">
            <Search className="mr-2 h-4 w-4" />
            Apply Filters
          </Button>
          <Button
            variant="outline"
            onClick={clearFilters}
            disabled={activeFilterCount === 0}
          >
            <X className="mr-2 h-4 w-4" />
            Clear
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default CandidateFilters