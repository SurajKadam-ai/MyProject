import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Search,
  Users,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Briefcase,
  CheckCircle,
  X,
  Filter,
  AlertCircle
} from 'lucide-react'
import { candidatesAPI, applicationsAPI } from '@/services/api'
import { useToast } from '@/hooks/use-toast'

const CandidateSelectionModal = ({ isOpen, onClose, onCandidatesSelected, jobRequisition, candidates: initialCandidates }) => {
  const { toast } = useToast()

  // State for candidate data and selection
  const [candidates, setCandidates] = useState(initialCandidates || [])
  const [selectedCandidates, setSelectedCandidates] = useState(new Set())
  const [filteredCandidates, setFilteredCandidates] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)

  // State for search and filters
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    skills: '',
    experience: '',
    location: '',
    status: 'active'
  })

  // State for already mapped candidates
  const [alreadyMappedCandidates, setAlreadyMappedCandidates] = useState(new Set())

  useEffect(() => {
    if (isOpen && jobRequisition) {
      fetchCandidates()
      fetchAlreadyMappedCandidates()
    }
  }, [isOpen, jobRequisition])

  useEffect(() => {
    applyFilters()
  }, [candidates, searchTerm, filters])

  const fetchCandidates = async () => {
    try {
      setSearchLoading(true)
      const response = await candidatesAPI.getCandidates({
        status: 'active',
        limit: 100 // Get more candidates for selection
      })
      const candidateData = response.data.data?.candidates || []
      setCandidates(candidateData)
    } catch (error) {
      console.error('Error fetching candidates:', error)
      toast({
        title: "Error",
        description: "Failed to load candidates.",
        variant: "destructive",
      })
    } finally {
      setSearchLoading(false)
    }
  }

  const fetchAlreadyMappedCandidates = async () => {
    try {
      const response = await applicationsAPI.getJobMappings(jobRequisition.id)
      const mappedCandidateIds = new Set(
        response.data.data.mappings.map(mapping => mapping.candidate.id)
      )
      setAlreadyMappedCandidates(mappedCandidateIds)
    } catch (error) {
      console.error('Error fetching mapped candidates:', error)
      // Don't show error toast for this as it's not critical
    }
  }

  const applyFilters = () => {
    let filtered = [...candidates]

    // Apply search term filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(candidate => {
        const fullName = `${candidate.firstName} ${candidate.lastName}`.toLowerCase()
        const email = candidate.email?.toLowerCase() || ''
        const skills = candidate.primarySkills?.toLowerCase() || ''

        return fullName.includes(term) ||
               email.includes(term) ||
               skills.includes(term)
      })
    }

    // Apply skills filter
    if (filters.skills.trim()) {
      const skillTerm = filters.skills.toLowerCase()
      filtered = filtered.filter(candidate =>
        candidate.primarySkills?.toLowerCase().includes(skillTerm) ||
        candidate.otherSkills?.toLowerCase().includes(skillTerm)
      )
    }

    // Apply experience filter
    if (filters.experience) {
      const minExperience = parseInt(filters.experience)
      filtered = filtered.filter(candidate =>
        (candidate.totalExperience || 0) >= minExperience
      )
    }

    // Apply location filter
    if (filters.location.trim()) {
      const locationTerm = filters.location.toLowerCase()
      filtered = filtered.filter(candidate =>
        candidate.currentLocation?.toLowerCase().includes(locationTerm)
      )
    }

    // Apply status filter
    if (filters.status) {
      filtered = filtered.filter(candidate =>
        candidate.status === filters.status
      )
    }

    setFilteredCandidates(filtered)
  }

  const handleCandidateToggle = (candidateId) => {
    const newSelected = new Set(selectedCandidates)
    if (newSelected.has(candidateId)) {
      newSelected.delete(candidateId)
    } else {
      newSelected.add(candidateId)
    }
    setSelectedCandidates(newSelected)
  }

  const handleSelectAll = () => {
    const availableCandidates = filteredCandidates.filter(
      candidate => !alreadyMappedCandidates.has(candidate.id)
    )

    if (selectedCandidates.size === availableCandidates.length) {
      // Unselect all
      setSelectedCandidates(new Set())
    } else {
      // Select all available candidates
      setSelectedCandidates(new Set(availableCandidates.map(c => c.id)))
    }
  }

  const handleConfirmSelection = () => {
    if (selectedCandidates.size === 0) {
      toast({
        title: "No Candidates Selected",
        description: "Please select at least one candidate to map.",
        variant: "destructive",
      })
      return
    }

    onCandidatesSelected(Array.from(selectedCandidates))
  }

  const clearFilters = () => {
    setSearchTerm('')
    setFilters({
      skills: '',
      experience: '',
      location: '',
      status: 'active'
    })
  }

  const availableCandidates = filteredCandidates.filter(
    candidate => !alreadyMappedCandidates.has(candidate.id)
  )

  const allAvailableSelected = availableCandidates.length > 0 &&
    availableCandidates.every(candidate => selectedCandidates.has(candidate.id))

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Select Candidates for {jobRequisition?.jobTitle}
          </DialogTitle>
          <DialogDescription>
            Choose candidates to map to this job requisition. Already mapped candidates are disabled.
          </DialogDescription>
        </DialogHeader>

        {/* Job Requisition Info */}
        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="font-medium">Job Title:</span> {jobRequisition?.jobTitle}
              </div>
              <div>
                <span className="font-medium">Department:</span> {jobRequisition?.department}
              </div>
              <div>
                <span className="font-medium">Location:</span> {jobRequisition?.location}
              </div>
              <div>
                <span className="font-medium">Positions:</span> {jobRequisition?.numberOfPositions}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search and Filters */}
        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Label htmlFor="search">Search Candidates</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="search"
                      placeholder="Search by name, email, or skills..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
                <div className="flex items-end">
                  <Button variant="outline" onClick={clearFilters}>
                    <Filter className="h-4 w-4 mr-2" />
                    Clear
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="skills">Skills</Label>
                  <Input
                    id="skills"
                    placeholder="Filter by skills"
                    value={filters.skills}
                    onChange={(e) => setFilters(prev => ({ ...prev, skills: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="experience">Min Experience (years)</Label>
                  <Input
                    id="experience"
                    type="number"
                    placeholder="0"
                    value={filters.experience}
                    onChange={(e) => setFilters(prev => ({ ...prev, experience: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    placeholder="Filter by location"
                    value={filters.location}
                    onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={filters.status}
                    onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Selection Controls */}
        <div className="flex items-center justify-between py-2 border-b">
          <div className="flex items-center gap-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="selectAll"
                checked={allAvailableSelected}
                onCheckedChange={handleSelectAll}
                disabled={availableCandidates.length === 0}
              />
              <Label htmlFor="selectAll" className="font-medium">
                Select All Available ({availableCandidates.length})
              </Label>
            </div>
            <Separator orientation="vertical" className="h-4" />
            <span className="text-sm text-muted-foreground">
              {selectedCandidates.size} selected
            </span>
          </div>
          <div className="text-sm text-muted-foreground">
            {alreadyMappedCandidates.size} already mapped
          </div>
        </div>

        {/* Candidates List */}
        <ScrollArea className="flex-1 max-h-96">
          {searchLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="text-muted-foreground">Loading candidates...</div>
            </div>
          ) : filteredCandidates.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-muted-foreground mb-2">No candidates found</h3>
              <p className="text-muted-foreground">
                {candidates.length === 0
                  ? "No candidates available in the system."
                  : "No candidates match your current filters."
                }
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-1">
              {filteredCandidates.map((candidate) => {
                const isAlreadyMapped = alreadyMappedCandidates.has(candidate.id)
                const isSelected = selectedCandidates.has(candidate.id)

                return (
                  <Card
                    key={candidate.id}
                    className={`cursor-pointer transition-all ${
                      isAlreadyMapped
                        ? 'opacity-50 cursor-not-allowed bg-gray-50'
                        : isSelected
                        ? 'ring-2 ring-primary bg-primary/5'
                        : 'hover:shadow-md'
                    }`}
                    onClick={() => !isAlreadyMapped && handleCandidateToggle(candidate.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2 mb-2">
                          <Checkbox
                            checked={isSelected}
                            disabled={isAlreadyMapped}
                            onChange={() => !isAlreadyMapped && handleCandidateToggle(candidate.id)}
                          />
                          <User className="h-4 w-4 text-muted-foreground" />
                        </div>
                        {isAlreadyMapped && (
                          <Badge variant="secondary" className="text-xs">
                            Already Mapped
                          </Badge>
                        )}
                        {isSelected && !isAlreadyMapped && (
                          <CheckCircle className="h-4 w-4 text-primary" />
                        )}
                      </div>

                      <h3 className="font-medium text-sm mb-1">
                        {candidate.firstName} {candidate.lastName}
                      </h3>

                      <div className="space-y-1 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          <span className="truncate">{candidate.email}</span>
                        </div>

                        {candidate.phone && (
                          <div className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            <span>{candidate.phone}</span>
                          </div>
                        )}

                        {candidate.currentLocation && (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            <span className="truncate">{candidate.currentLocation}</span>
                          </div>
                        )}

                        {candidate.totalExperience !== undefined && (
                          <div className="flex items-center gap-1">
                            <Briefcase className="h-3 w-3" />
                            <span>{candidate.totalExperience} years exp.</span>
                          </div>
                        )}

                        {candidate.primarySkills && (
                          <div className="mt-2">
                            <div className="text-xs font-medium mb-1">Skills:</div>
                            <div className="flex flex-wrap gap-1">
                              {candidate.primarySkills.split(',').slice(0, 3).map((skill, index) => (
                                <Badge key={index} variant="outline" className="text-xs px-1 py-0">
                                  {skill.trim()}
                                </Badge>
                              ))}
                              {candidate.primarySkills.split(',').length > 3 && (
                                <Badge variant="outline" className="text-xs px-1 py-0">
                                  +{candidate.primarySkills.split(',').length - 3}
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </ScrollArea>

        <DialogFooter className="flex justify-between items-center pt-4">
          <div className="text-sm text-muted-foreground">
            {selectedCandidates.size} candidate(s) selected for mapping
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleConfirmSelection}
              disabled={selectedCandidates.size === 0}
            >
              Map {selectedCandidates.size} Candidate(s)
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default CandidateSelectionModal