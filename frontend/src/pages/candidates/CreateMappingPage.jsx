import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import axios from 'axios'
import { showRefreshNotification, REFRESH_MESSAGES } from '@/lib/notifications'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  ArrowLeft,
  Search,
  Users,
  Briefcase,
  User,
  UserPlus,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  MapPin,
  Mail,
  Phone
} from 'lucide-react'

const CreateMappingPage = () => {
  const [jobRequisitions, setJobRequisitions] = useState([])
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Form states
  const [selectedJobRequisition, setSelectedJobRequisition] = useState('')
  const [selectedCandidates, setSelectedCandidates] = useState([])
  const [candidateSearch, setCandidateSearch] = useState('')

  const navigate = useNavigate()
  const { token } = useSelector((state) => state.auth)

  useEffect(() => {
    fetchJobRequisitions()
    fetchCandidates()
  }, [])

  const fetchJobRequisitions = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/jobs`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      // Filter only approved requisitions
      const approvedRequisitions = response.data.data.jobs.filter(
        job => job.requisitionStatus === 'Approved'
      )
      setJobRequisitions(approvedRequisitions)
    } catch (err) {
      setError('Failed to fetch job requisitions')
    }
  }

  const fetchCandidates = async () => {
    try {
      setLoading(true)
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/candidates`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )
      setCandidates(response.data.data.candidates || [])

      // Show success notification
      showRefreshNotification(REFRESH_MESSAGES.candidates)
    } catch (err) {
      setError('Failed to fetch candidates')
    } finally {
      setLoading(false)
    }
  }

  const handleJobRequisitionChange = (jobId) => {
    setSelectedJobRequisition(jobId)
    setSelectedCandidates([]) // Clear selected candidates when job changes
  }

  const handleCandidateToggle = (candidateId) => {
    setSelectedCandidates(prev => {
      if (prev.includes(candidateId)) {
        return prev.filter(id => id !== candidateId)
      } else {
        return [...prev, candidateId]
      }
    })
  }

  const handleSelectAllCandidates = () => {
    const filteredCandidates = getFilteredCandidates()
    const allSelected = filteredCandidates.every(candidate =>
      selectedCandidates.includes(candidate.id)
    )

    if (allSelected) {
      // Deselect all filtered candidates
      setSelectedCandidates(prev =>
        prev.filter(id => !filteredCandidates.some(candidate => candidate.id === id))
      )
    } else {
      // Select all filtered candidates
      const filteredIds = filteredCandidates.map(candidate => candidate.id)
      setSelectedCandidates(prev => [
        ...prev.filter(id => !filteredIds.includes(id)),
        ...filteredIds
      ])
    }
  }

  const getFilteredCandidates = () => {
    if (!candidateSearch.trim()) return candidates

    const searchTerm = candidateSearch.toLowerCase()
    return candidates.filter(candidate => {
      const fullName = `${candidate.firstName} ${candidate.lastName}`.toLowerCase()
      const email = candidate.email?.toLowerCase() || ''
      const skills = candidate.primarySkills?.toLowerCase() || ''

      return fullName.includes(searchTerm) ||
             email.includes(searchTerm) ||
             skills.includes(searchTerm)
    })
  }

  const handleSubmit = async () => {
    try {
      setSubmitting(true)
      setError('')
      setSuccess('')

      // Validation
      if (!selectedJobRequisition) {
        setError('Please select a job requisition.')
        return
      }

      if (selectedCandidates.length === 0) {
        setError('Please select at least one candidate to map.')
        return
      }

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/applications/map-candidates`,
        {
          jobRequisitionId: selectedJobRequisition,
          candidateIds: selectedCandidates
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )

      const result = response.data.data
      setSuccess(response.data.message)

      // Show detailed results
      if (result.errors.length > 0) {
        const errorMessages = result.errors.map(err =>
          `Candidate ${err.candidateId}: ${err.error}`
        ).join('\n')
        setError(`Some mappings failed:\n${errorMessages}`)
      }

      // Clear form after successful submission
      setTimeout(() => {
        navigate('/candidates/mappings')
      }, 2000)

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create mappings')
    } finally {
      setSubmitting(false)
    }
  }

  const filteredCandidates = getFilteredCandidates()
  const selectedJobReq = jobRequisitions.find(job => job.id === selectedJobRequisition)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={() => navigate('/candidates/mappings')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Mappings
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Map Candidates to Job</h1>
          <p className="text-muted-foreground">
            Select a job requisition and candidates to create application mappings
          </p>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-2">
          <AlertCircle className="h-4 w-4 text-red-600 mt-0.5" />
          <div className="text-red-700 text-sm whitespace-pre-line">{error}</div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <p className="text-green-700 text-sm">{success}</p>
        </div>
      )}

      {/* Step 1: Select Job Requisition */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Briefcase className="mr-2 h-5 w-5" />
            Step 1: Select Job Requisition
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="jobRequisition">Job Requisition *</Label>
              <select
                id="jobRequisition"
                value={selectedJobRequisition}
                onChange={(e) => handleJobRequisitionChange(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select a job requisition...</option>
                {jobRequisitions.map(job => (
                  <option key={job.id} value={job.id}>
                    {job.jobTitle} - {job.department} ({job.id})
                  </option>
                ))}
              </select>
            </div>

            {selectedJobReq && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-900">Selected Job Requisition</h4>
                <div className="mt-2 text-sm text-blue-700">
                  <p><strong>Title:</strong> {selectedJobReq.jobTitle}</p>
                  <p><strong>Department:</strong> {selectedJobReq.department}</p>
                  <p><strong>Location:</strong> {selectedJobReq.location}</p>
                  <p><strong>Positions:</strong> {selectedJobReq.numberOfPositions}</p>
                  <p><strong>Required Skills:</strong> {selectedJobReq.requiredSkills}</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Select Candidates */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <Users className="mr-2 h-5 w-5" />
              Step 2: Select Candidates
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSelectAllCandidates}
                disabled={filteredCandidates.length === 0}
              >
                {filteredCandidates.every(candidate => selectedCandidates.includes(candidate.id))
                  ? 'Deselect All'
                  : 'Select All'
                }
              </Button>
              <span className="text-sm text-muted-foreground">
                {selectedCandidates.length} selected
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Search */}
            <div className="flex items-center space-x-2">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search candidates by name, email, or skills..."
                  value={candidateSearch}
                  onChange={(e) => setCandidateSearch(e.target.value)}
                  className="pl-8"
                />
              </div>
              <Button variant="outline" onClick={fetchCandidates}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>

            {/* Candidates List */}
            {loading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                <span className="ml-2 text-muted-foreground">Loading candidates...</span>
              </div>
            ) : filteredCandidates.length === 0 ? (
              <div className="text-center py-8">
                <User className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No candidates found</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  No candidates match your search criteria.
                </p>
              </div>
            ) : (
              <div className="max-h-96 overflow-y-auto border rounded-lg">
                <div className="space-y-0 divide-y">
                  {filteredCandidates.map((candidate) => (
                    <div key={candidate.id} className="p-4 hover:bg-gray-50">
                      <div className="flex items-start space-x-3">
                        <Checkbox
                          id={`candidate-${candidate.id}`}
                          checked={selectedCandidates.includes(candidate.id)}
                          onChange={() => handleCandidateToggle(candidate.id)}
                        />
                        <label
                          htmlFor={`candidate-${candidate.id}`}
                          className="flex-1 min-w-0 cursor-pointer">
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <h4 className="text-sm font-medium text-gray-900">
                              {candidate.firstName} {candidate.lastName}
                            </h4>
                          </div>
                          <div className="mt-1 space-y-1 text-xs text-gray-500">
                            <div className="flex items-center space-x-1">
                              <Mail className="h-3 w-3" />
                              <span>{candidate.email}</span>
                            </div>
                            {candidate.phone && (
                              <div className="flex items-center space-x-1">
                                <Phone className="h-3 w-3" />
                                <span>{candidate.phone}</span>
                              </div>
                            )}
                            {candidate.currentLocation && (
                              <div className="flex items-center space-x-1">
                                <MapPin className="h-3 w-3" />
                                <span>{candidate.currentLocation}</span>
                              </div>
                            )}
                            {candidate.primarySkills && (
                              <div className="mt-2">
                                <strong>Skills:</strong> {candidate.primarySkills}
                              </div>
                            )}
                            <div>
                              <strong>Experience:</strong> {candidate.totalExperience || 0} years
                            </div>
                          </div>
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex justify-end space-x-4">
        <Button
          variant="outline"
          onClick={() => navigate('/candidates/mappings')}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={submitting || !selectedJobRequisition || selectedCandidates.length === 0}
        >
          {submitting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Creating Mappings...
            </>
          ) : (
            <>
              <UserPlus className="mr-2 h-4 w-4" />
              Map {selectedCandidates.length} Candidate(s) to Job
            </>
          )}
        </Button>
      </div>
    </div>
  )
}

export default CreateMappingPage