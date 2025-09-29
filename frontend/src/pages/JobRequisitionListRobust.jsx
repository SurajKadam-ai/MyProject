import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useTheme } from '../contexts/ThemeContext'
import axios from 'axios'

// Job Requisition List with proper theme support
const JobRequisitionListRobust = () => {
  const [jobRequisitions, setJobRequisitions] = useState([])
  const [filteredRequisitions, setFilteredRequisitions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    department: '',
    location: '',
    priority: ''
  })

  const { token, user } = useSelector((state) => state.auth)
  const { theme } = useTheme()
  const navigate = useNavigate()

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'Draft', label: 'Draft' },
    { value: 'Pending Approval', label: 'Pending Approval' },
    { value: 'Approved', label: 'Approved' },
    { value: 'Rejected', label: 'Rejected' },
    { value: 'On Hold', label: 'On Hold' },
    { value: 'Cancelled', label: 'Cancelled' }
  ]

  const departmentOptions = [
    { value: '', label: 'All Departments' },
    { value: 'Engineering', label: 'Engineering' },
    { value: 'Product', label: 'Product' },
    { value: 'Design', label: 'Design' },
    { value: 'Marketing', label: 'Marketing' },
    { value: 'Sales', label: 'Sales' },
    { value: 'HR', label: 'HR' },
    { value: 'Finance', label: 'Finance' }
  ]

  const locationOptions = [
    { value: '', label: 'All Locations' },
    { value: 'USA', label: 'USA' },
    { value: 'India', label: 'India' }
  ]

  const priorityOptions = [
    { value: '', label: 'All Priorities' },
    { value: 'High', label: 'High' },
    { value: 'Medium', label: 'Medium' },
    { value: 'Low', label: 'Low' }
  ]

  useEffect(() => {
    fetchJobRequisitions()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [jobRequisitions, filters])

  const fetchJobRequisitions = async () => {
    try {
      setLoading(true)
      setError('')

      console.log('🔍 Fetching job requisitions...')
      console.log('API URL:', `${import.meta.env.VITE_API_URL}/job-requisitions`)

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/job-requisitions`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      console.log('✅ API Response:', response.data)
      const requisitions = response.data.data || []
      setJobRequisitions(requisitions)

    } catch (err) {
      console.error('❌ Error fetching job requisitions:', err)
      setError(err.response?.data?.message || 'Failed to fetch job requisitions')
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    try {
      let filtered = [...jobRequisitions]

      // Search filter
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase()
        filtered = filtered.filter(req =>
          req.jobTitle?.toLowerCase().includes(searchTerm) ||
          req.department?.toLowerCase().includes(searchTerm) ||
          req.requiredSkills?.toLowerCase().includes(searchTerm)
        )
      }

      // Status filter
      if (filters.status) {
        filtered = filtered.filter(req => req.requisitionStatus === filters.status)
      }

      // Department filter
      if (filters.department) {
        filtered = filtered.filter(req => req.department === filters.department)
      }

      // Location filter
      if (filters.location) {
        filtered = filtered.filter(req => req.location === filters.location)
      }

      // Priority filter
      if (filters.priority) {
        filtered = filtered.filter(req => req.priority === filters.priority)
      }

      setFilteredRequisitions(filtered)
    } catch (err) {
      console.error('Error applying filters:', err)
      setFilteredRequisitions(jobRequisitions)
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      status: '',
      department: '',
      location: '',
      priority: ''
    })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job requisition?')) {
      return
    }

    try {
      await axios.delete(
        `${import.meta.env.VITE_API_URL}/job-requisitions/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )
      fetchJobRequisitions()
    } catch (err) {
      console.error('Error deleting job requisition:', err)
      alert(err.response?.data?.message || 'Failed to delete job requisition')
    }
  }

  const canCreate = ['admin', 'hr_manager', 'hiring_manager'].includes(user?.role)
  const canEdit = (requisition) => {
    return ['admin', 'hr_manager'].includes(user?.role) || requisition.createdBy === user?.id
  }
  const canDelete = (requisition) => {
    return ['admin', 'hr_manager'].includes(user?.role) || requisition.createdBy === user?.id
  }

  const getStatusBadgeClass = (status) => {
    const baseClass = 'px-2 py-1 rounded-full text-xs font-medium inline-block'

    switch (status) {
      case 'Draft':
        return `${baseClass} bg-muted text-muted-foreground`
      case 'Pending Approval':
        return `${baseClass} bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400`
      case 'Approved':
        return `${baseClass} bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400`
      case 'Rejected':
        return `${baseClass} bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400`
      case 'On Hold':
        return `${baseClass} bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400`
      case 'Cancelled':
        return `${baseClass} bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400`
      default:
        return `${baseClass} bg-muted text-muted-foreground`
    }
  }

  const getPriorityBadgeClass = (priority) => {
    const baseClass = 'px-2 py-1 rounded-full text-xs font-medium inline-block'

    switch (priority) {
      case 'High':
        return `${baseClass} bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400`
      case 'Medium':
        return `${baseClass} bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400`
      case 'Low':
        return `${baseClass} bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400`
      default:
        return `${baseClass} bg-muted text-muted-foreground`
    }
  }

  // Main render with error boundary
  try {
    return (
      <div className="p-6 font-sans max-w-7xl mx-auto bg-background text-foreground">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2 text-foreground">
              Job Requisitions
            </h1>
            <p className="text-muted-foreground">
              Manage job requisitions and hiring requests
            </p>
          </div>
          {canCreate && (
            <button
              onClick={() => navigate('/job-requisitions/new')}
              className="bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md text-sm font-medium transition-colors"
            >
              + New Requisition
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="bg-card border border-border rounded-lg p-5 mb-6">
          <h3 className="mb-4 text-base font-semibold text-card-foreground">
            🔍 Filters
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block mb-1 text-sm font-medium text-card-foreground">
                Search
              </label>
              <input
                type="text"
                placeholder="Search by title, department, skills..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
              />
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium text-card-foreground">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
              >
                {statusOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium text-card-foreground">
                Department
              </label>
              <select
                value={filters.department}
                onChange={(e) => handleFilterChange('department', e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
              >
                {departmentOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium text-card-foreground">
                Location
              </label>
              <select
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
              >
                {locationOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground">
              Showing {filteredRequisitions.length} of {jobRequisitions.length} requisitions
            </p>
            <button
              onClick={clearFilters}
              className="bg-background border border-border px-3 py-1.5 rounded-md text-sm text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-15 px-5 bg-card rounded-lg">
            <div className="inline-block w-8 h-8 border-3 border-border border-t-primary rounded-full animate-spin"></div>
            <p className="mt-4 text-muted-foreground">
              Loading job requisitions...
            </p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mb-6">
            <p className="text-destructive text-sm m-0">
              ❌ {error}
            </p>
          </div>
        )}

        {/* Data Table */}
        {!loading && (
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <table className="w-full border-collapse">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-sm text-card-foreground">
                    Job Title
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-sm text-card-foreground">
                    Department
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-sm text-card-foreground">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-sm text-card-foreground">
                    Priority
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-sm text-card-foreground">
                    Location
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-sm text-card-foreground">
                    Positions
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-sm text-card-foreground">
                    Date
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-sm text-card-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredRequisitions.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-15 px-5 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center text-2xl">
                          💼
                        </div>
                        <div>
                          <h3 className="mb-2 text-lg font-semibold text-card-foreground">
                            {jobRequisitions.length === 0 ? 'No Job Requisitions Yet' : 'No Matching Requisitions'}
                          </h3>
                          <p className="mb-4 text-muted-foreground max-w-md">
                            {jobRequisitions.length === 0
                              ? 'Get started by creating your first job requisition. You can define positions, requirements, and manage the hiring process.'
                              : 'No requisitions match your current filters. Try adjusting your search criteria or clearing filters.'
                            }
                          </p>
                          {jobRequisitions.length === 0 && canCreate && (
                            <button
                              onClick={() => navigate('/job-requisitions/new')}
                              className="bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md text-sm font-medium transition-colors"
                            >
                              + Create First Requisition
                            </button>
                          )}
                          {jobRequisitions.length > 0 && (
                            <button
                              onClick={clearFilters}
                              className="bg-background border border-border px-4 py-2 rounded-md text-sm text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                            >
                              Clear All Filters
                            </button>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredRequisitions.map((requisition, index) => (
                    <tr
                      key={requisition.id || index}
                      className={`cursor-pointer hover:bg-muted/30 transition-colors ${
                        index > 0 ? 'border-t border-border' : ''
                      }`}
                      onClick={() => navigate(`/job-requisitions/${requisition.id}`)}
                    >
                      <td className="px-4 py-4">
                        <div>
                          <div className="font-medium mb-1 text-card-foreground">
                            {requisition.jobTitle}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {requisition.jobType} • {requisition.employmentCategory}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-card-foreground">
                        {requisition.department}
                      </td>
                      <td className="px-4 py-4">
                        <span className={getStatusBadgeClass(requisition.requisitionStatus)}>
                          {requisition.requisitionStatus}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={getPriorityBadgeClass(requisition.priority)}>
                          {requisition.priority}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-card-foreground">
                        📍 {requisition.location}
                      </td>
                      <td className="px-4 py-4 text-card-foreground">
                        👥 {requisition.numberOfPositions}
                      </td>
                      <td className="px-4 py-4 text-card-foreground">
                        📅 {new Date(requisition.requisitionDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              navigate(`/job-requisitions/${requisition.id}`)
                            }}
                            className="bg-transparent border-none cursor-pointer px-2 py-1 rounded text-xs hover:bg-accent hover:text-accent-foreground transition-colors"
                            title="View"
                          >
                            👁️
                          </button>
                          {canEdit(requisition) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                navigate(`/job-requisitions/${requisition.id}/edit`)
                              }}
                              className="bg-transparent border-none cursor-pointer px-2 py-1 rounded text-xs hover:bg-accent hover:text-accent-foreground transition-colors"
                              title="Edit"
                            >
                              ✏️
                            </button>
                          )}
                          {canDelete(requisition) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDelete(requisition.id)
                              }}
                              className="bg-transparent border-none cursor-pointer px-2 py-1 rounded text-xs hover:bg-destructive hover:text-destructive-foreground transition-colors"
                              title="Delete"
                            >
                              🗑️
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

      </div>
    )
  } catch (err) {
    console.error('Error rendering JobRequisitionList:', err)
    return (
      <div className="p-10 text-center bg-destructive/10 border border-destructive/20 rounded-lg m-5">
        <h2 className="text-destructive mb-4 text-xl font-semibold">
          ⚠️ Component Error
        </h2>
        <p className="text-destructive/80 mb-4">
          Something went wrong while rendering this component.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="bg-destructive text-destructive-foreground hover:bg-destructive/90 px-4 py-2 rounded-md transition-colors"
        >
          🔄 Reload Page
        </button>
      </div>
    )
  }
}

export default JobRequisitionListRobust