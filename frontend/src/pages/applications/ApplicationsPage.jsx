import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Pagination from '@/components/ui/pagination'
import ConfigurableApplicationsTable from '@/components/applications/ConfigurableApplicationsTable'
import CompactApplicationFilters from '@/components/applications/CompactApplicationFilters'
import { FileText, RefreshCw, Download, Upload, Filter } from 'lucide-react'
import { fetchApplications, setPagination } from '@/store/slices/applicationsSlice'

const ApplicationsPage = () => {
  const dispatch = useDispatch()
  const {
    applications = [],
    loading = false,
    error = null,
    pagination = { page: 1, limit: 10, total: 0, pages: 0 }
  } = useSelector((state) => state.applications || {})

  const [refreshing, setRefreshing] = useState(false)
  const [filters, setFilters] = useState({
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
  })

  useEffect(() => {
    dispatch(fetchApplications({
      page: pagination.page,
      limit: pagination.limit,
      timestamp: Date.now()
    }))
  }, [dispatch, pagination.page, pagination.limit])

  // Debug logging
  console.log('Applications Page Debug:', {
    applications: applications,
    loading: loading,
    error: error,
    applicationsLength: applications?.length
  })

  // Handle refresh
  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await dispatch(fetchApplications({
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
        timestamp: Date.now()
      })).unwrap()
    } catch (error) {
      console.error('Failed to refresh applications:', error)
    } finally {
      setRefreshing(false)
    }
  }

  // Handle filter changes
  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters)
    dispatch(setPagination({ page: 1 }))
    dispatch(fetchApplications({
      page: 1,
      limit: pagination.limit,
      ...newFilters,
      timestamp: Date.now()
    }))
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
    setFilters(emptyFilters)
    dispatch(setPagination({ page: 1 }))
    dispatch(fetchApplications({
      page: 1,
      limit: pagination.limit,
      timestamp: Date.now()
    }))
  }

  // Handle export
  const handleExport = async () => {
    try {
      // Use existing applications in state for export
      const applicationsToExport = applications

      console.log('Export debug - applications:', applications)
      console.log('Export debug - applicationsToExport:', applicationsToExport)
      console.log('Export debug - applicationsToExport length:', applicationsToExport?.length)

      if (!applicationsToExport || applicationsToExport.length === 0) {
        alert('No applications to export')
        return
      }

      // Prepare CSV headers
      const headers = [
        'Application ID',
        'Candidate First Name',
        'Candidate Last Name',
        'Candidate Email',
        'Candidate Phone',
        'Job Title',
        'Department',
        'Job Location',
        'Application Status',
        'Current Stage',
        'Applied Date',
        'Last Updated',
        'Source',
        'Score',
        'Experience',
        'Primary Skills',
        'Expected Salary',
        'Notice Period',
        'Notes'
      ]

      // Prepare CSV data
      const csvData = applicationsToExport.map(application => [
        application.id || '',
        application.candidate?.firstName || '',
        application.candidate?.lastName || '',
        application.candidate?.email || '',
        application.candidate?.phone || '',
        application.job?.title || application.jobTitle || '',
        application.job?.department || '',
        application.job?.location || '',
        application.status || '',
        application.currentStage || '',
        application.appliedDate ? new Date(application.appliedDate).toLocaleDateString() : '',
        application.updatedAt ? new Date(application.updatedAt).toLocaleDateString() : '',
        application.source || '',
        application.score || '',
        application.candidate?.totalExperience || '',
        application.candidate?.primarySkills || '',
        application.candidate?.expectedSalary || '',
        application.candidate?.noticePeriod || '',
        application.notes || ''
      ])

      // Convert to CSV format
      const csvContent = [headers, ...csvData]
        .map(row => row.map(field => `"${field}"`).join(','))
        .join('\n')

      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `applications_export_${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      console.log(`Exported ${applicationsToExport.length} applications to CSV`)

      // Show success message
      alert(`Successfully exported ${applicationsToExport.length} applications to CSV file!`)
    } catch (error) {
      console.error('Export failed:', error)
      console.error('Error details:', error.message, error.stack)
      alert(`Failed to export applications: ${error.message}. Please try again.`)
    }
  }

  // Handle import
  const handleImport = () => {
    const fileInput = document.createElement('input')
    fileInput.type = 'file'
    fileInput.accept = '.csv'
    fileInput.style.display = 'none'

    fileInput.onchange = async (event) => {
      const file = event.target.files[0]
      if (!file) return

      if (!file.name.toLowerCase().endsWith('.csv')) {
        alert('Please select a CSV file')
        return
      }

      try {
        const text = await file.text()
        const lines = text.split('\n').filter(line => line.trim())

        if (lines.length < 2) {
          alert('CSV file must contain at least a header row and one data row')
          return
        }

        // Parse CSV
        const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim())
        const dataLines = lines.slice(1)

        // Expected headers mapping
        const headerMapping = {
          'Candidate ID': 'candidateId',
          'Job ID': 'jobRequisitionId',
          'Application Status': 'status',
          'Current Stage': 'currentStage',
          'Applied Date': 'appliedDate',
          'Source': 'source',
          'Score': 'score',
          'Notes': 'notes'
        }

        // Validate required headers
        const requiredHeaders = ['Candidate ID', 'Job ID']
        const missingHeaders = requiredHeaders.filter(h => !headers.includes(h))
        if (missingHeaders.length > 0) {
          alert(`Missing required headers: ${missingHeaders.join(', ')}`)
          return
        }

        const applicationsData = []
        const errors = []

        dataLines.forEach((line, index) => {
          try {
            const values = line.split(',').map(v => v.replace(/"/g, '').trim())
            const application = {}

            headers.forEach((header, i) => {
              const field = headerMapping[header]
              if (field && values[i]) {
                if (field === 'score') {
                  application[field] = parseInt(values[i]) || 0
                } else if (field === 'appliedDate') {
                  application[field] = values[i] ? new Date(values[i]).toISOString() : new Date().toISOString()
                } else {
                  application[field] = values[i]
                }
              }
            })

            // Set defaults for required fields
            if (!application.status) application.status = 'applied'
            if (!application.currentStage) application.currentStage = 'Initial Review'
            if (!application.source) application.source = 'Import'
            if (!application.appliedDate) application.appliedDate = new Date().toISOString()

            applicationsData.push(application)
          } catch (error) {
            errors.push(`Row ${index + 2}: ${error.message}`)
          }
        })

        if (errors.length > 0 && applicationsData.length === 0) {
          alert(`Import failed. Errors:\n${errors.slice(0, 5).join('\n')}`)
          return
        }

        // Show confirmation
        const confirmMessage = `Ready to import ${applicationsData.length} applications.${errors.length > 0 ? ` ${errors.length} rows had errors and will be skipped.` : ''}\n\nProceed with import?`

        if (!confirm(confirmMessage)) return

        // Import applications using the existing API
        try {
          let successCount = 0
          let errorCount = 0
          const importResults = []

          for (const applicationData of applicationsData) {
            try {
              const importResponse = await fetch('http://localhost:5000/api/v1/applications', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(applicationData)
              })

              const result = await importResponse.json()

              if (result.success) {
                successCount++
                importResults.push({ success: true, data: result.data })
              } else {
                errorCount++
                importResults.push({ success: false, error: result.message })
              }
            } catch (apiError) {
              errorCount++
              importResults.push({ success: false, error: apiError.message })
            }
          }

          alert(`Import completed!\nCreated: ${successCount}\nErrors: ${errorCount}`)

          // Refresh the applications list
          await handleRefresh()

        } catch (apiError) {
          console.error('Import API error:', apiError)
          alert('Failed to import applications. Please check the server connection.')
        }

      } catch (error) {
        console.error('Import error:', error)
        alert('Failed to process the CSV file. Please check the file format.')
      }
    }

    document.body.appendChild(fileInput)
    fileInput.click()
    document.body.removeChild(fileInput)
  }

  // Pagination handler
  const handlePageChange = (newPage) => {
    dispatch(setPagination({ page: newPage }))
    dispatch(fetchApplications({
      page: newPage,
      limit: pagination.limit,
      timestamp: Date.now()
    }))
  }

  const statusOptions = [
    { value: 'applied', label: 'Applied', color: 'bg-blue-100 text-blue-800' },
    { value: 'screening', label: 'Screening', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'interviewed', label: 'Interviewed', color: 'bg-purple-100 text-purple-800' },
    { value: 'offer', label: 'Offer', color: 'bg-green-100 text-green-800' },
    { value: 'hired', label: 'Hired', color: 'bg-emerald-100 text-emerald-800' },
    { value: 'rejected', label: 'Rejected', color: 'bg-red-100 text-red-800' }
  ]

  const getStatusBadge = (status) => {
    const statusConfig = statusOptions.find(opt => opt.value === status)
    return (
      <Badge className={statusConfig?.color || 'bg-gray-100 text-gray-800'}>
        {statusConfig?.label || status}
      </Badge>
    )
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Application Workflow</h1>
          <p className="text-muted-foreground">Manage candidates through hiring stages</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button variant="outline" onClick={handleImport}>
            <Upload className="mr-2 h-4 w-4" />
            Import
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pagination.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              All applications in system
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Badge variant="default" className="text-xs">Active</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {applications.filter(app =>
                ['screening', 'interviewing', 'interviewed'].includes(app.status)
              ).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Currently being processed
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Applications</CardTitle>
            <Badge variant="secondary" className="text-xs">New</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {applications.filter(app => app.status === 'applied').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Require initial review
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Showing Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{applications.length}</div>
            <p className="text-xs text-muted-foreground">
              Page {pagination.page} of {pagination.pages}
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

      {/* Applications Table with Advanced Compact Header */}
      <ConfigurableApplicationsTable
        applications={applications}
        loading={loading}
        headerContent={
          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="p-4">
              <div className="space-y-3">
                {/* Top Row: Count and Filters */}
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  {/* Left: Count and Status */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-blue-600" />
                      <div>
                        <h2 className="text-lg font-semibold leading-none">
                          Applications
                        </h2>
                        <p className="text-xs text-muted-foreground mt-1">
                          {pagination.total || 0} total • Page {pagination.page} of {pagination.pages}
                        </p>
                      </div>
                    </div>
                    {Object.values(filters).some(value => value && value.toString().trim()) && (
                      <Badge variant="secondary" className="text-xs">
                        <Filter className="h-3 w-3 mr-1" />
                        Filtered
                      </Badge>
                    )}
                  </div>

                  {/* Right: Compact Search & Filters */}
                  <div className="flex items-center gap-2">
                    <CompactApplicationFilters
                      filters={filters}
                      onFiltersChange={handleFiltersChange}
                      onClearFilters={clearAllFilters}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        }
      />

      {/* Pagination */}
      <div className="space-y-4">
        {!loading && applications.length > 0 && (
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.pages}
            totalItems={pagination.total}
            itemsPerPage={pagination.limit}
            onPageChange={handlePageChange}
            loading={loading}
          />
        )}
      </div>
    </div>
  )
}

export default ApplicationsPage