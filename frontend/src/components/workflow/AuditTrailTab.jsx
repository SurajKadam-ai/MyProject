import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  FileText,
  Filter,
  Download,
  Search,
  Calendar,
  User,
  Settings,
  Eye,
  Edit,
  Trash2,
  Plus,
  MessageSquare,
  Send,
  CheckCircle,
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Phone
} from 'lucide-react'

const AuditTrailTab = ({ application }) => {
  // Mock audit data - in real app, this would come from API
  const [auditLogs, setAuditLogs] = useState([
    {
      id: 1,
      timestamp: '2025-09-10T10:05:00Z',
      user: 'John Smith',
      role: 'Recruiter',
      action: 'Created',
      module: 'Job Requisition',
      details: 'Req ID JR-001 created for Senior Developer position',
      oldValue: null,
      newValue: 'Status: Draft'
    },
    {
      id: 2,
      timestamp: '2025-09-12T14:30:00Z',
      user: 'Jane Doe',
      role: 'Recruiter',
      action: 'Mapped Candidate',
      module: 'Candidate Mapping',
      details: 'Candidate ID C-123 mapped to JR-001',
      oldValue: null,
      newValue: 'Mapping Status: Active'
    },
    {
      id: 3,
      timestamp: '2025-09-13T11:45:00Z',
      user: 'Mark Lee',
      role: 'Hiring Manager',
      action: 'Screening Decision',
      module: 'Screening Tab',
      details: 'Screening completed with shortlist recommendation',
      oldValue: 'Status: Applied',
      newValue: 'Status: Shortlisted, Rating: 4/5'
    },
    {
      id: 4,
      timestamp: '2025-09-15T15:00:00Z',
      user: 'Sarah Brown',
      role: 'Interviewer',
      action: 'Interview Feedback Submitted',
      module: 'Interviews Tab',
      details: 'Round 1 interview feedback submitted',
      oldValue: 'Status: Scheduled',
      newValue: 'Status: Rejected, Rating: 2/5'
    },
    {
      id: 5,
      timestamp: '2025-09-20T09:10:00Z',
      user: 'John Smith',
      role: 'Recruiter',
      action: 'Offer Record Created',
      module: 'Offer Tab',
      details: 'New offer record created',
      oldValue: null,
      newValue: 'Offer Status: Draft, Amount: $120,000'
    },
    {
      id: 6,
      timestamp: '2025-09-22T18:15:00Z',
      user: 'John Smith',
      role: 'Recruiter',
      action: 'Engagement Logged',
      module: 'Candidate Engagement',
      details: 'Phone call engagement logged',
      oldValue: null,
      newValue: 'Mode: Call, Outcome: Positive'
    },
    {
      id: 7,
      timestamp: '2025-09-25T12:20:00Z',
      user: 'John Smith',
      role: 'Recruiter',
      action: 'Status Changed',
      module: 'Offer Tab',
      details: 'Offer status updated to Sent',
      oldValue: 'Offer Status: Draft',
      newValue: 'Offer Status: Sent'
    },
    {
      id: 8,
      timestamp: '2025-09-28T16:30:00Z',
      user: 'System',
      role: 'System',
      action: 'Auto Update',
      module: 'Application Workflow',
      details: 'Application stage auto-updated based on offer acceptance',
      oldValue: 'Stage: Interview',
      newValue: 'Stage: Offer Accepted'
    }
  ])

  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    user: '',
    role: '',
    module: '',
    action: '',
    searchText: ''
  })

  const [pagination, setPagination] = useState({
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: 0
  })

  const [filteredLogs, setFilteredLogs] = useState(auditLogs)

  // Filter options
  const roles = [...new Set(auditLogs.map(log => log.role))].sort()
  const modules = [...new Set(auditLogs.map(log => log.module))].sort()
  const actions = [...new Set(auditLogs.map(log => log.action))].sort()
  const users = [...new Set(auditLogs.map(log => log.user))].sort()

  // Apply filters
  useEffect(() => {
    let filtered = [...auditLogs]

    // Date range filter
    if (filters.dateFrom) {
      filtered = filtered.filter(log =>
        new Date(log.timestamp) >= new Date(filters.dateFrom)
      )
    }
    if (filters.dateTo) {
      filtered = filtered.filter(log =>
        new Date(log.timestamp) <= new Date(filters.dateTo + 'T23:59:59')
      )
    }

    // Dropdown filters
    if (filters.user) {
      filtered = filtered.filter(log => log.user === filters.user)
    }
    if (filters.role) {
      filtered = filtered.filter(log => log.role === filters.role)
    }
    if (filters.module) {
      filtered = filtered.filter(log => log.module === filters.module)
    }
    if (filters.action) {
      filtered = filtered.filter(log => log.action === filters.action)
    }

    // Text search filter
    if (filters.searchText) {
      const searchLower = filters.searchText.toLowerCase()
      filtered = filtered.filter(log =>
        log.details.toLowerCase().includes(searchLower) ||
        log.user.toLowerCase().includes(searchLower) ||
        log.module.toLowerCase().includes(searchLower) ||
        log.action.toLowerCase().includes(searchLower)
      )
    }

    setFilteredLogs(filtered)
    setPagination(prev => ({
      ...prev,
      totalItems: filtered.length,
      currentPage: 1
    }))
  }, [filters, auditLogs])

  // Update filter
  const updateFilter = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Clear filters
  const clearFilters = () => {
    setFilters({
      dateFrom: '',
      dateTo: '',
      user: '',
      role: '',
      module: '',
      action: '',
      searchText: ''
    })
  }

  // Export functions
  const handleExport = (format) => {
    const exportData = filteredLogs.map(log => ({
      'Date & Time': new Date(log.timestamp).toLocaleString(),
      'User': log.user,
      'Role': log.role,
      'Action': log.action,
      'Module/Section': log.module,
      'Details': log.details,
      'Old Value': log.oldValue || '—',
      'New Value': log.newValue || '—'
    }))

    console.log(`Exporting ${exportData.length} records as ${format}:`, exportData)
    // In real app: Generate and download file
    alert(`Exporting ${exportData.length} audit logs as ${format.toUpperCase()}`)
  }

  // Get paginated data
  const getPaginatedData = () => {
    const startIndex = (pagination.currentPage - 1) * pagination.itemsPerPage
    const endIndex = startIndex + pagination.itemsPerPage
    return filteredLogs.slice(startIndex, endIndex)
  }

  // Pagination handlers
  const goToPage = (page) => {
    setPagination(prev => ({ ...prev, currentPage: page }))
  }

  const totalPages = Math.ceil(pagination.totalItems / pagination.itemsPerPage)

  // Get action icon
  const getActionIcon = (action) => {
    const icons = {
      'Created': Plus,
      'Updated': Edit,
      'Deleted': Trash2,
      'Status Changed': Settings,
      'Feedback Submitted': MessageSquare,
      'Mapped Candidate': User,
      'Screening Decision': CheckCircle,
      'Interview Feedback Submitted': MessageSquare,
      'Offer Record Created': Plus,
      'Engagement Logged': Phone,
      'Auto Update': Settings
    }
    return icons[action] || FileText
  }

  // Get role badge color
  const getRoleBadge = (role) => {
    const colors = {
      'Recruiter': 'bg-blue-100 text-blue-800',
      'Hiring Manager': 'bg-purple-100 text-purple-800',
      'Interviewer': 'bg-green-100 text-green-800',
      'Candidate': 'bg-orange-100 text-orange-800',
      'System': 'bg-gray-100 text-gray-800'
    }
    return colors[role] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <Card className="border-l-4 border-l-indigo-500">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="font-medium text-sm text-muted-foreground">Current Stage</div>
              <div className="text-lg font-semibold">Audit Log</div>
            </div>
            <div>
              <div className="font-medium text-sm text-muted-foreground">Application Status</div>
              <Badge className="bg-indigo-100 text-indigo-800">
                {application?.status || 'In Progress'}
              </Badge>
            </div>
            <div>
              <div className="font-medium text-sm text-muted-foreground">Total Log Entries</div>
              <div className="text-lg font-semibold">{auditLogs.length}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters & Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-blue-600" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Box */}
          <div>
            <label className="block text-sm font-medium mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search across all fields..."
                value={filters.searchText}
                onChange={(e) => updateFilter('searchText', e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Filter Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Date Range */}
            <div>
              <label className="block text-sm font-medium mb-2">Date From</label>
              <Input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => updateFilter('dateFrom', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Date To</label>
              <Input
                type="date"
                value={filters.dateTo}
                onChange={(e) => updateFilter('dateTo', e.target.value)}
              />
            </div>

            {/* User Filter */}
            <div>
              <label className="block text-sm font-medium mb-2">User</label>
              <Select value={filters.user} onValueChange={(value) => updateFilter('user', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All users" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All users</SelectItem>
                  {users.map(user => (
                    <SelectItem key={user} value={user}>{user}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Role Filter */}
            <div>
              <label className="block text-sm font-medium mb-2">Role</label>
              <Select value={filters.role} onValueChange={(value) => updateFilter('role', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All roles</SelectItem>
                  {roles.map(role => (
                    <SelectItem key={role} value={role}>{role}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Filter Row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Module Filter */}
            <div>
              <label className="block text-sm font-medium mb-2">Module/Section</label>
              <Select value={filters.module} onValueChange={(value) => updateFilter('module', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All modules" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All modules</SelectItem>
                  {modules.map(module => (
                    <SelectItem key={module} value={module}>{module}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Action Filter */}
            <div>
              <label className="block text-sm font-medium mb-2">Action Type</label>
              <Select value={filters.action} onValueChange={(value) => updateFilter('action', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All actions</SelectItem>
                  {actions.map(action => (
                    <SelectItem key={action} value={action}>{action}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Clear Filters */}
            <div className="flex items-end">
              <Button variant="outline" onClick={clearFilters} className="w-full">
                Clear Filters
              </Button>
            </div>
          </div>

          {/* Export Buttons */}
          <div className="flex gap-2 pt-4 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExport('csv')}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExport('excel')}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Export Excel
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExport('pdf')}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Export PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Audit Log Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-gray-600" />
              Audit Trail
            </div>
            <div className="text-sm text-muted-foreground">
              Showing {getPaginatedData().length} of {filteredLogs.length} entries
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredLogs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No audit logs found matching your criteria.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-200">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-200 px-4 py-2 text-left">Date & Time</th>
                      <th className="border border-gray-200 px-4 py-2 text-left">User</th>
                      <th className="border border-gray-200 px-4 py-2 text-left">Role</th>
                      <th className="border border-gray-200 px-4 py-2 text-left">Action</th>
                      <th className="border border-gray-200 px-4 py-2 text-left">Module/Section</th>
                      <th className="border border-gray-200 px-4 py-2 text-left">Details</th>
                      <th className="border border-gray-200 px-4 py-2 text-left">Changes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getPaginatedData().map((log) => {
                      const ActionIcon = getActionIcon(log.action)
                      return (
                        <tr key={log.id} className="hover:bg-gray-50">
                          <td className="border border-gray-200 px-4 py-2">
                            <div className="text-sm">
                              {new Date(log.timestamp).toLocaleDateString()}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </div>
                          </td>
                          <td className="border border-gray-200 px-4 py-2">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4" />
                              <span className="font-medium">{log.user}</span>
                            </div>
                          </td>
                          <td className="border border-gray-200 px-4 py-2">
                            <Badge className={getRoleBadge(log.role)}>
                              {log.role}
                            </Badge>
                          </td>
                          <td className="border border-gray-200 px-4 py-2">
                            <div className="flex items-center gap-2">
                              <ActionIcon className="h-4 w-4" />
                              <span>{log.action}</span>
                            </div>
                          </td>
                          <td className="border border-gray-200 px-4 py-2">
                            <span className="font-medium">{log.module}</span>
                          </td>
                          <td className="border border-gray-200 px-4 py-2">
                            <div className="max-w-xs">
                              <p className="text-sm">{log.details}</p>
                            </div>
                          </td>
                          <td className="border border-gray-200 px-4 py-2">
                            <div className="text-xs">
                              {log.oldValue && (
                                <div className="text-red-600">
                                  <span className="font-medium">From:</span> {log.oldValue}
                                </div>
                              )}
                              {log.newValue && (
                                <div className="text-green-600">
                                  <span className="font-medium">To:</span> {log.newValue}
                                </div>
                              )}
                              {!log.oldValue && !log.newValue && (
                                <span className="text-muted-foreground">—</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-muted-foreground">
                    Page {pagination.currentPage} of {totalPages}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => goToPage(1)}
                      disabled={pagination.currentPage === 1}
                    >
                      <ChevronsLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => goToPage(pagination.currentPage - 1)}
                      disabled={pagination.currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="px-3 py-1 text-sm">
                      {pagination.currentPage} / {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => goToPage(pagination.currentPage + 1)}
                      disabled={pagination.currentPage === totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => goToPage(totalPages)}
                      disabled={pagination.currentPage === totalPages}
                    >
                      <ChevronsRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Business Rules */}
      <Card className="border-l-4 border-l-yellow-500">
        <CardHeader>
          <CardTitle className="text-sm">Business Rules</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          <div>• Every user action is automatically logged (create, update, delete, status change, feedback submission)</div>
          <div>• Candidate personal data changes show old → new values for compliance</div>
          <div>• All logs are read-only and cannot be edited or deleted</div>
          <div>• Logs are retained permanently (or per company policy)</div>
          <div>• System actions are logged separately from user actions</div>
          <div>• Export functionality available for compliance and reporting</div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AuditTrailTab