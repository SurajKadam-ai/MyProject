import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchCandidates, setPagination } from '@/store/slices/candidatesSlice'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import CompactCandidateFilters from '@/components/candidates/CompactCandidateFilters'
import ConfigurableCandidateTable from '@/components/candidates/ConfigurableCandidateTable'
import Pagination from '@/components/ui/pagination'
import { showRefreshNotification, REFRESH_MESSAGES } from '@/lib/notifications'
import { Plus, Users, UserPlus, RefreshCw, Download, Upload, Filter } from 'lucide-react'

const CandidatesPage = () => {
  const dispatch = useDispatch()
  const {
    candidates = [],
    loading = false,
    error = null,
    pagination = { page: 1, limit: 10, total: 0, pages: 0 },
    filters = { search: '', skills: '', status: '' }
  } = useSelector((state) => state.candidates || {})
  const [refreshing, setRefreshing] = useState(false)

  // Fetch candidates on component mount and when filters change
  useEffect(() => {
    const fetchData = async () => {
      await dispatch(fetchCandidates({
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      }))
    }
    fetchData()
  }, [dispatch, filters, pagination.page, pagination.limit])

  // Handle refresh
  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await dispatch(fetchCandidates({
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      })).unwrap()

      // Show success notification
      showRefreshNotification(REFRESH_MESSAGES.candidates)

    } catch (error) {
      console.error('Failed to refresh candidates:', error)
      alert('Failed to refresh candidates. Please try again.')
    } finally {
      setRefreshing(false)
    }
  }

  // Handle export
  const handleExport = async () => {
    try {
      // Use existing candidates in state for export
      const candidatesToExport = candidates

      console.log('Export debug - candidates:', candidates)
      console.log('Export debug - candidatesToExport:', candidatesToExport)
      console.log('Export debug - candidatesToExport length:', candidatesToExport?.length)

      if (!candidatesToExport || candidatesToExport.length === 0) {
        alert('No candidates to export')
        return
      }

      // Prepare CSV headers
      const headers = [
        'ID',
        'First Name',
        'Last Name',
        'Email',
        'Phone',
        'Current Location',
        'Total Experience',
        'Primary Skills',
        'Other Skills',
        'Expected Salary',
        'Notice Period',
        'Source',
        'Status',
        'Created At'
      ]

      // Prepare CSV data
      const csvData = candidatesToExport.map(candidate => [
        candidate.id || '',
        candidate.firstName || '',
        candidate.lastName || '',
        candidate.email || '',
        candidate.phone || '',
        candidate.currentLocation || '',
        candidate.totalExperience || '',
        candidate.primarySkills || '',
        candidate.otherSkills || '',
        candidate.expectedSalary || '',
        candidate.noticePeriod || '',
        candidate.source || '',
        candidate.status || '',
        candidate.createdAt ? new Date(candidate.createdAt).toLocaleDateString() : ''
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
      link.setAttribute('download', `candidates_export_${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      console.log(`Exported ${candidatesToExport.length} candidates to CSV`)

      // Show success message
      alert(`Successfully exported ${candidatesToExport.length} candidates to CSV file!`)
    } catch (error) {
      console.error('Export failed:', error)
      console.error('Error details:', error.message, error.stack)
      alert(`Failed to export candidates: ${error.message}. Please try again.`)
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
          'First Name': 'firstName',
          'Last Name': 'lastName',
          'Email': 'email',
          'Phone': 'phone',
          'Current Location': 'currentLocation',
          'Total Experience': 'totalExperience',
          'Primary Skills': 'primarySkills',
          'Other Skills': 'otherSkills',
          'Expected Salary': 'expectedSalary',
          'Notice Period': 'noticePeriod',
          'Source': 'source',
          'Status': 'status'
        }

        // Validate required headers
        const requiredHeaders = ['First Name', 'Last Name', 'Email']
        const missingHeaders = requiredHeaders.filter(h => !headers.includes(h))
        if (missingHeaders.length > 0) {
          alert(`Missing required headers: ${missingHeaders.join(', ')}`)
          return
        }

        const candidatesData = []
        const errors = []

        dataLines.forEach((line, index) => {
          try {
            const values = line.split(',').map(v => v.replace(/"/g, '').trim())
            const candidate = {}

            headers.forEach((header, i) => {
              const field = headerMapping[header]
              if (field && values[i]) {
                if (field === 'totalExperience') {
                  candidate[field] = parseInt(values[i]) || 0
                } else if (field === 'expectedSalary') {
                  candidate[field] = parseFloat(values[i]) || null
                } else {
                  candidate[field] = values[i]
                }
              }
            })

            // Set defaults for required fields
            if (!candidate.phone) candidate.phone = 'Not provided'
            if (!candidate.source) candidate.source = 'Other'
            if (!candidate.status) candidate.status = 'New'
            if (!candidate.currentLocation) candidate.currentLocation = 'Not specified'
            if (!candidate.primarySkills) candidate.primarySkills = 'Not specified'
            if (!candidate.otherSkills) candidate.otherSkills = 'Not specified'

            candidatesData.push(candidate)
          } catch (error) {
            errors.push(`Row ${index + 2}: ${error.message}`)
          }
        })

        if (errors.length > 0 && candidatesData.length === 0) {
          alert(`Import failed. Errors:\n${errors.slice(0, 5).join('\n')}`)
          return
        }

        // Show confirmation
        const confirmMessage = `Ready to import ${candidatesData.length} candidates.${errors.length > 0 ? ` ${errors.length} rows had errors and will be skipped.` : ''}\n\nProceed with import?`

        if (!confirm(confirmMessage)) return

        // Import candidates using the existing API
        try {
          const importResponse = await fetch('http://localhost:5000/api/v1/candidates/import', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ candidates: candidatesData })
          })

          const result = await importResponse.json()

          if (result.success) {
            alert(`Import completed!\nCreated: ${result.data.created.length}\nSkipped: ${result.data.skipped.length}\nErrors: ${result.data.errors.length}`)

            // Refresh the candidates list
            await handleRefresh()
          } else {
            alert(`Import failed: ${result.message}`)
          }
        } catch (apiError) {
          console.error('Import API error:', apiError)
          alert('Failed to import candidates. Please check the server connection.')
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

  // Calculate stats
  const totalCandidates = pagination.total || 0
  const activeCandidates = candidates.filter(c => c.status === 'active').length
  const newCandidates = candidates.filter(c => c.status === 'new').length

  // Pagination handler
  const handlePageChange = (newPage) => {
    dispatch(setPagination({ page: newPage }))
    dispatch(fetchCandidates({
      page: newPage,
      limit: pagination.limit,
      ...filters
    }))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Candidates</h1>
          <p className="text-muted-foreground">Manage candidate profiles and recruitment pipeline</p>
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
          <Button variant="outline" asChild>
            <Link to="/candidates/mappings">
              <UserPlus className="mr-2 h-4 w-4" />
              Candidate Mapping
            </Link>
          </Button>
          <Button asChild>
            <Link to="/candidates/create">
              <Plus className="mr-2 h-4 w-4" />
              Add Candidate
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Candidates</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCandidates}</div>
            <p className="text-xs text-muted-foreground">
              All candidates in system
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Candidates</CardTitle>
            <Badge variant="default" className="text-xs">Active</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCandidates}</div>
            <p className="text-xs text-muted-foreground">
              Available for opportunities
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Candidates</CardTitle>
            <Badge variant="secondary" className="text-xs">New</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{newCandidates}</div>
            <p className="text-xs text-muted-foreground">
              Require initial screening
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Showing Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{candidates.length}</div>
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

      {/* Candidates Table with Advanced Compact Header */}
      <ConfigurableCandidateTable
        candidates={candidates}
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
                      <Users className="h-5 w-5 text-blue-600" />
                      <div>
                        <h2 className="text-lg font-semibold leading-none">
                          Candidates
                        </h2>
                        <p className="text-xs text-muted-foreground mt-1">
                          {totalCandidates} total • Page {pagination.page} of {pagination.pages}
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
                    <CompactCandidateFilters />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        }
      />

      {/* Pagination */}
      <div className="space-y-4">
        {!loading && candidates.length > 0 && (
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

export default CandidatesPage