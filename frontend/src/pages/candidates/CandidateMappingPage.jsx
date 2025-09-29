import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { showRefreshNotification, REFRESH_MESSAGES } from '@/lib/notifications'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ArrowLeft,
  Search,
  Eye,
  Edit,
  Trash2,
  UserPlus,
  Filter,
  ExternalLink,
  User,
  Briefcase,
  AlertCircle,
  CheckCircle,
  RefreshCw
} from 'lucide-react'

const CandidateMappingPage = () => {
  const [mappings, setMappings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Filter states
  const [filters, setFilters] = useState({
    jobRequisitionId: '',
    candidateId: '',
    applicationId: '',
    candidateName: '',
    status: ''
  })

  const { token } = useSelector((state) => state.auth)

  const statusOptions = ['applied', 'screening', 'interviewing', 'offer', 'hired', 'rejected', 'withdrawn']

  useEffect(() => {
    fetchMappings()
  }, [])

  const fetchMappings = async (searchFilters = {}, showNotification = false) => {
    try {
      setLoading(true)
      setError('')

      const queryParams = new URLSearchParams()

      // Add non-empty filters to query params
      Object.entries({ ...filters, ...searchFilters }).forEach(([key, value]) => {
        if (value && value.trim() !== '') {
          queryParams.append(key, value.trim())
        }
      })

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/applications/mappings?${queryParams}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      setMappings(response.data.data.mappings || [])

      // Show notification only when explicitly requested (e.g., from refresh button)
      if (showNotification) {
        showRefreshNotification(REFRESH_MESSAGES.mappings)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch candidate mappings')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    fetchMappings()
  }

  const handleClearFilters = () => {
    const clearedFilters = {
      jobRequisitionId: '',
      candidateId: '',
      applicationId: '',
      candidateName: '',
      status: ''
    }
    setFilters(clearedFilters)
    fetchMappings(clearedFilters)
  }

  const handleDeleteMapping = async (applicationId, candidateName, jobTitle) => {
    if (!confirm(`Are you sure you want to delete the mapping for ${candidateName} to ${jobTitle}? This action cannot be undone.`)) {
      return
    }

    try {
      setError('')
      setSuccess('')

      await axios.delete(
        `${import.meta.env.VITE_API_URL}/applications/mappings/${applicationId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      setSuccess(`Mapping for ${candidateName} deleted successfully`)
      fetchMappings() // Refresh the list

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete mapping')
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString()
  }

  const getStatusBadge = (status) => {
    const statusColors = {
      applied: 'bg-blue-100 text-blue-800',
      screening: 'bg-yellow-100 text-yellow-800',
      interviewing: 'bg-purple-100 text-purple-800',
      offer: 'bg-orange-100 text-orange-800',
      hired: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      withdrawn: 'bg-gray-100 text-gray-800'
    }

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}>
        {status?.charAt(0).toUpperCase() + status?.slice(1) || 'Unknown'}
      </span>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" asChild>
            <Link to="/candidates">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Candidates
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Candidate Mapping</h1>
            <p className="text-muted-foreground">
              View and manage candidate-job requisition mappings
            </p>
          </div>
        </div>
        <Button asChild>
          <Link to="/candidates/mappings/create">
            <UserPlus className="mr-2 h-4 w-4" />
            Map Candidates
          </Link>
        </Button>
      </div>

      {/* Status Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <p className="text-green-700 text-sm">{success}</p>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="mr-2 h-5 w-5" />
            Search & Filter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="applicationId">Application ID</Label>
              <Input
                id="applicationId"
                placeholder="Enter application ID"
                value={filters.applicationId}
                onChange={(e) => setFilters(prev => ({ ...prev, applicationId: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="jobRequisitionId">Job Requisition ID</Label>
              <Input
                id="jobRequisitionId"
                placeholder="Enter job requisition ID"
                value={filters.jobRequisitionId}
                onChange={(e) => setFilters(prev => ({ ...prev, jobRequisitionId: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="candidateName">Candidate Name</Label>
              <Input
                id="candidateName"
                placeholder="Enter candidate name"
                value={filters.candidateName}
                onChange={(e) => setFilters(prev => ({ ...prev, candidateName: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="candidateId">Candidate ID</Label>
              <Input
                id="candidateId"
                placeholder="Enter candidate ID"
                value={filters.candidateId}
                onChange={(e) => setFilters(prev => ({ ...prev, candidateId: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">All Statuses</option>
                {statusOptions.map(status => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end space-x-2">
              <Button onClick={handleSearch} className="flex-1">
                <Search className="mr-2 h-4 w-4" />
                Search
              </Button>
              <Button variant="outline" onClick={handleClearFilters}>
                Clear
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mappings Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <UserPlus className="mr-2 h-5 w-5" />
              Candidate Mappings
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => fetchMappings({}, true)}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Button>
              <span className="text-sm text-muted-foreground">
                {mappings.length} mapping(s) found
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              <span className="ml-2 text-muted-foreground">Loading mappings...</span>
            </div>
          ) : mappings.length === 0 ? (
            <div className="text-center py-8">
              <UserPlus className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No mappings found</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                No candidate mappings match your current filters.
              </p>
              <div className="mt-6">
                <Button asChild>
                  <Link to="/candidates/mappings/create">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Create First Mapping
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Application ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Job Requisition
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Candidate
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Applied Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {mappings.map((mapping) => (
                    <tr key={mapping.applicationId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                        {mapping.applicationId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Briefcase className="mr-2 h-4 w-4 text-muted-foreground" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {mapping.jobRequisition?.id}
                            </div>
                            <button
                              onClick={() => window.open(`/jobs/${mapping.jobRequisition?.id}`, '_blank')}
                              className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center"
                            >
                              {mapping.jobRequisition?.jobTitle}
                              <ExternalLink className="ml-1 h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <User className="mr-2 h-4 w-4 text-muted-foreground" />
                          <div>
                            <button
                              onClick={() => window.open(`/candidates/${mapping.candidate?.id}`, '_blank')}
                              className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline flex items-center"
                            >
                              {mapping.candidate?.firstName} {mapping.candidate?.lastName}
                              <ExternalLink className="ml-1 h-3 w-3" />
                            </button>
                            <div className="text-sm text-gray-500">
                              {mapping.candidate?.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(mapping.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(mapping.appliedDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.open(`/applications/${mapping.applicationId}`, '_blank')}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.open(`/applications/${mapping.applicationId}/edit`, '_blank')}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          {mapping.status === 'applied' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteMapping(
                                mapping.applicationId,
                                `${mapping.candidate?.firstName} ${mapping.candidate?.lastName}`,
                                mapping.jobRequisition?.jobTitle
                              )}
                              className="text-red-600 hover:text-red-800"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default CandidateMappingPage