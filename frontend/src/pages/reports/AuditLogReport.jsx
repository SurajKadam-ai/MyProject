import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { format } from 'date-fns'
import axios from 'axios'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Calendar,
  Download,
  History,
  Filter,
  RefreshCw,
  FileText,
  User,
  Shield,
  Activity,
  ArrowRight,
  ExternalLink,
  FileSpreadsheet,
  FileDown,
  Search,
  Clock,
  ChevronRight
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const AuditLogReport = () => {
  const navigate = useNavigate()
  const { token, user } = useSelector((state) => state.auth)

  // State Management
  const [auditLogs, setAuditLogs] = useState([])
  const [filteredLogs, setFilteredLogs] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedLog, setSelectedLog] = useState(null)
  const [isDetailsPanelOpen, setIsDetailsPanelOpen] = useState(false)

  // Filter States
  const [filters, setFilters] = useState({
    dateFrom: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Last 30 days
    dateTo: new Date().toISOString().split('T')[0],
    user: '',
    role: '',
    module: '',
    action: ''
  })

  // Statistics
  const [stats, setStats] = useState({
    totalLogs: 0,
    uniqueUsers: 0,
    topActions: [],
    recentActivity: 0
  })

  // Dropdown options
  const [users, setUsers] = useState([])
  const [modules] = useState([
    'All Modules',
    'Candidates',
    'Job Requisitions',
    'Applications',
    'Interviews',
    'Users',
    'Settings'
  ])
  const [actions] = useState([
    'All Actions',
    'create',
    'update',
    'delete',
    'login',
    'logout',
    'view',
    'export'
  ])
  const [roles] = useState([
    'All Roles',
    'admin',
    'hr_manager',
    'recruiter',
    'interviewer',
    'hiring_manager'
  ])

  useEffect(() => {
    fetchAuditLogs()
    fetchUsers()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [filters, auditLogs])

  const fetchAuditLogs = async () => {
    try {
      setLoading(true)
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/audit/logs`,
        {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            page: 1,
            limit: 1000 // Get more records for client-side filtering
          }
        }
      )

      const logs = response.data.data?.logs || response.data.data || []
      setAuditLogs(logs)
      calculateStats(logs)
    } catch (error) {
      console.error('Failed to fetch audit logs:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/admin/users`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )
      setUsers(response.data.data || [])
    } catch (error) {
      console.error('Failed to fetch users:', error)
    }
  }

  const calculateStats = (logs) => {
    const uniqueUsers = new Set(logs.map(log => log.userId)).size
    const recentActivity = logs.filter(log => {
      const logDate = new Date(log.createdAt)
      const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
      return logDate >= dayAgo
    }).length

    const actionCounts = {}
    logs.forEach(log => {
      actionCounts[log.action] = (actionCounts[log.action] || 0) + 1
    })
    const topActions = Object.entries(actionCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([action, count]) => ({ action, count }))

    setStats({
      totalLogs: logs.length,
      uniqueUsers,
      topActions,
      recentActivity
    })
  }

  const applyFilters = () => {
    let filtered = [...auditLogs]

    // Date Range Filter
    if (filters.dateFrom) {
      filtered = filtered.filter(log =>
        new Date(log.createdAt) >= new Date(filters.dateFrom)
      )
    }
    if (filters.dateTo) {
      const endDate = new Date(filters.dateTo)
      endDate.setHours(23, 59, 59, 999)
      filtered = filtered.filter(log =>
        new Date(log.createdAt) <= endDate
      )
    }

    // User Filter
    if (filters.user && filters.user !== 'All Users') {
      filtered = filtered.filter(log => log.userId === filters.user)
    }

    // Role Filter
    if (filters.role && filters.role !== 'All Roles') {
      filtered = filtered.filter(log => log.userRole === filters.role)
    }

    // Module Filter
    if (filters.module && filters.module !== 'All Modules') {
      filtered = filtered.filter(log =>
        log.resource?.toLowerCase() === filters.module.toLowerCase() ||
        log.resource?.toLowerCase().includes(filters.module.toLowerCase())
      )
    }

    // Action Filter
    if (filters.action && filters.action !== 'All Actions') {
      filtered = filtered.filter(log => log.action === filters.action)
    }

    setFilteredLogs(filtered)
    calculateStats(filtered)
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const handleClearFilters = () => {
    setFilters({
      dateFrom: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      dateTo: new Date().toISOString().split('T')[0],
      user: '',
      role: '',
      module: '',
      action: ''
    })
  }

  const handleViewDetails = (log) => {
    setSelectedLog(log)
    setIsDetailsPanelOpen(true)
  }

  const handleExportSingle = async (log, format = 'pdf') => {
    // Export single log entry
    const data = formatLogForExport([log])
    downloadFile(data, `audit-log-${log.id}.${format}`, format)
  }

  const handleExportAll = async (format = 'csv') => {
    const data = formatLogForExport(filteredLogs)
    const timestamp = format(new Date(), 'yyyy-MM-dd-HHmmss')
    const filename = `audit-logs-export-${timestamp}.${format}`
    downloadFile(data, filename, format)
  }

  const formatLogForExport = (logs) => {
    if (!logs || logs.length === 0) return ''

    // CSV Format
    const headers = ['Date & Time', 'User', 'Role', 'Module', 'Action', 'Resource ID', 'Details', 'IP Address']
    const rows = logs.map(log => [
      format(new Date(log.createdAt), 'yyyy-MM-dd HH:mm:ss'),
      log.userName || log.userId || 'N/A',
      log.userRole || 'N/A',
      log.resource || 'N/A',
      log.action || 'N/A',
      log.resourceId || 'N/A',
      log.details || 'N/A',
      log.ipAddress || 'N/A'
    ])

    return [headers, ...rows].map(row => row.join(',')).join('\n')
  }

  const downloadFile = (content, filename, format) => {
    const blob = new Blob([content], { type: format === 'csv' ? 'text/csv' : 'application/pdf' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  const handleDrillDown = (log) => {
    // Navigate to detailed view based on resource type
    const resourceMap = {
      'candidate': `/candidates/${log.resourceId}`,
      'jobRequisition': `/jobs/${log.resourceId}`,
      'application': `/applications/${log.resourceId}`,
      'interview': `/applications/${log.resourceId}?tab=interviews`,
      'user': `/admin/users/${log.resourceId}`
    }

    const route = resourceMap[log.resource]
    if (route) {
      navigate(route)
    }
  }

  const getActionBadgeColor = (action) => {
    const colors = {
      create: 'bg-green-100 text-green-800 border-green-200',
      update: 'bg-blue-100 text-blue-800 border-blue-200',
      delete: 'bg-red-100 text-red-800 border-red-200',
      view: 'bg-gray-100 text-gray-800 border-gray-200',
      login: 'bg-purple-100 text-purple-800 border-purple-200',
      logout: 'bg-orange-100 text-orange-800 border-orange-200',
      export: 'bg-yellow-100 text-yellow-800 border-yellow-200'
    }
    return colors[action?.toLowerCase()] || 'bg-gray-100 text-gray-800'
  }

  const parseDetails = (details) => {
    try {
      if (typeof details === 'string') {
        const parsed = JSON.parse(details)
        return parsed
      }
      return details
    } catch {
      return details
    }
  }

  const formatDetails = (details) => {
    const parsed = parseDetails(details)
    if (!parsed) return 'No details available'

    if (typeof parsed === 'object') {
      return Object.entries(parsed)
        .map(([key, value]) => `${key}: ${value}`)
        .join(', ')
    }

    return String(parsed)
  }

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Compliance & Audit Log Report
          </h1>
          <p className="text-muted-foreground mt-1">
            Monitor all system activities and maintain compliance
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={fetchAuditLogs}
            disabled={loading}
            className="bg-gray-600 text-white hover:bg-gray-500 transition-all duration-200 ease-in-out"
            title="Refresh audit logs"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            onClick={() => handleExportAll('csv')}
            className="bg-blue-600 hover:bg-blue-800 hover:scale-105 transition-all duration-200 ease-in-out shadow-md"
            title="Export all logs to CSV"
          >
            <Download className="h-4 w-4 mr-2" />
            Export All
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-500" />
              Total Audit Logs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.totalLogs}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Filtered results
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <User className="h-4 w-4 text-green-500" />
              Unique Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.uniqueUsers}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Active in period
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4 text-purple-500" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats.recentActivity}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Last 24 hours
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Shield className="h-4 w-4 text-orange-500" />
              Top Action
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600 capitalize">
              {stats.topActions[0]?.action || 'N/A'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.topActions[0]?.count || 0} occurrences
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters Section - Sticky */}
      <Card className="sticky top-0 z-10 shadow-lg border-2 hover:shadow-xl transition-shadow duration-200 ease-in-out">
        <CardHeader className="pb-4 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-blue-600 hover:text-blue-800 transition-colors duration-200" />
              <CardTitle className="text-lg">Advanced Filters</CardTitle>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearFilters}
              className="bg-gray-600 text-white hover:bg-gray-500 transition-all duration-200 ease-in-out"
              title="Reset all filters"
            >
              <RefreshCw className="h-4 w-4 mr-1" />
              Reset Filters
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {/* Date From */}
            <div className="space-y-2">
              <Label htmlFor="dateFrom" className="flex items-center gap-1 text-sm font-medium">
                <Calendar className="h-3 w-3" />
                From Date
              </Label>
              <Input
                id="dateFrom"
                type="date"
                value={filters.dateFrom}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                className="text-sm hover:shadow-md transition-shadow duration-200 ease-in-out"
              />
            </div>

            {/* Date To */}
            <div className="space-y-2">
              <Label htmlFor="dateTo" className="flex items-center gap-1 text-sm font-medium">
                <Calendar className="h-3 w-3" />
                To Date
              </Label>
              <Input
                id="dateTo"
                type="date"
                value={filters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                className="text-sm hover:shadow-md transition-shadow duration-200 ease-in-out"
              />
            </div>

            {/* User Filter */}
            <div className="space-y-2">
              <Label className="flex items-center gap-1 text-sm font-medium">
                <User className="h-3 w-3" />
                User
              </Label>
              <Select value={filters.user} onValueChange={(value) => handleFilterChange('user', value)}>
                <SelectTrigger className="text-sm hover:shadow-md transition-shadow duration-200 ease-in-out">
                  <SelectValue placeholder="All Users" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Users</SelectItem>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.firstName} {u.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Role Filter */}
            <div className="space-y-2">
              <Label className="flex items-center gap-1 text-sm font-medium">
                <Shield className="h-3 w-3" />
                Role
              </Label>
              <Select value={filters.role} onValueChange={(value) => handleFilterChange('role', value)}>
                <SelectTrigger className="text-sm hover:shadow-md transition-shadow duration-200 ease-in-out">
                  <SelectValue placeholder="All Roles" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Module Filter */}
            <div className="space-y-2">
              <Label className="flex items-center gap-1 text-sm font-medium">
                <FileText className="h-3 w-3" />
                Module
              </Label>
              <Select value={filters.module} onValueChange={(value) => handleFilterChange('module', value)}>
                <SelectTrigger className="text-sm hover:shadow-md transition-shadow duration-200 ease-in-out">
                  <SelectValue placeholder="All Modules" />
                </SelectTrigger>
                <SelectContent>
                  {modules.map((module) => (
                    <SelectItem key={module} value={module}>
                      {module}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Action Filter */}
            <div className="space-y-2">
              <Label className="flex items-center gap-1 text-sm font-medium">
                <Activity className="h-3 w-3" />
                Action
              </Label>
              <Select value={filters.action} onValueChange={(value) => handleFilterChange('action', value)}>
                <SelectTrigger className="text-sm hover:shadow-md transition-shadow duration-200 ease-in-out">
                  <SelectValue placeholder="All Actions" />
                </SelectTrigger>
                <SelectContent>
                  {actions.map((action) => (
                    <SelectItem key={action} value={action}>
                      {action}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filters Display */}
          {(filters.user || filters.role || filters.module || filters.action) && (
            <div className="flex flex-wrap gap-2 pt-2 border-t">
              <span className="text-xs text-muted-foreground">Active Filters:</span>
              {filters.user && (
                <Badge variant="secondary" className="text-xs">
                  User: {users.find(u => u.id === filters.user)?.firstName || 'Selected'}
                </Badge>
              )}
              {filters.role && filters.role !== 'All Roles' && (
                <Badge variant="secondary" className="text-xs">
                  Role: {filters.role}
                </Badge>
              )}
              {filters.module && filters.module !== 'All Modules' && (
                <Badge variant="secondary" className="text-xs">
                  Module: {filters.module}
                </Badge>
              )}
              {filters.action && filters.action !== 'All Actions' && (
                <Badge variant="secondary" className="text-xs">
                  Action: {filters.action}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Audit Logs Table */}
      <Card className="shadow-lg">
        <CardHeader className="bg-gradient-to-r from-slate-50 to-blue-50">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <History className="h-5 w-5 text-blue-600" />
              Audit Trail ({filteredLogs.length} records)
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleExportAll('csv')}
                className="bg-gray-600 text-white hover:bg-gray-500 transition-all duration-200 ease-in-out"
                title="Export to CSV"
              >
                <FileSpreadsheet className="h-4 w-4 mr-1" />
                CSV
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleExportAll('pdf')}
                className="bg-gray-600 text-white hover:bg-gray-500 transition-all duration-200 ease-in-out"
                title="Export to PDF"
              >
                <FileDown className="h-4 w-4 mr-1" />
                PDF
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <RefreshCw className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-2" />
                <p className="text-muted-foreground">Loading audit logs...</p>
              </div>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900">No audit logs found</p>
                <p className="text-sm text-muted-foreground">Try adjusting your filters</p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-100 border-b-2 border-slate-200">
                  <tr>
                    <th className="text-left p-4 text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Date & Time
                    </th>
                    <th className="text-left p-4 text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      User
                    </th>
                    <th className="text-left p-4 text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="text-left p-4 text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Module / Section
                    </th>
                    <th className="text-left p-4 text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Action
                    </th>
                    <th className="text-left p-4 text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Details
                    </th>
                    <th className="text-right p-4 text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLogs.map((log, index) => (
                    <tr
                      key={log.id || index}
                      className="hover:bg-[#EFF6FF] transition-all duration-200 ease-in-out cursor-pointer group"
                      onClick={() => handleViewDetails(log)}
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-slate-400" />
                          <div>
                            <div className="text-sm font-medium text-slate-900">
                              {format(new Date(log.createdAt), 'MMM dd, yyyy')}
                            </div>
                            <div className="text-xs text-slate-500">
                              {format(new Date(log.createdAt), 'hh:mm:ss a')}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-medium">
                            {log.userName?.charAt(0)?.toUpperCase() || log.userId?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-slate-900">
                              {log.userName || 'Unknown User'}
                            </div>
                            <div className="text-xs text-slate-500">
                              ID: {log.userId?.slice(0, 8)}...
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge variant="outline" className="text-xs">
                          <Shield className="h-3 w-3 mr-1" />
                          {log.userRole || 'N/A'}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDrillDown(log)
                          }}
                          className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-900 hover:underline transition-colors duration-200 ease-in-out"
                          title="View resource details"
                        >
                          {log.resource || 'N/A'}
                          <ExternalLink className="h-3 w-3 hover:text-blue-900 transition-colors duration-200" />
                        </button>
                        <div className="text-xs text-slate-500">
                          {log.resourceId?.slice(0, 12)}...
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge className={`${getActionBadgeColor(log.action)} text-xs capitalize border`}>
                          {log.action}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <div className="text-sm text-slate-700 max-w-xs truncate">
                          {formatDetails(log.details)}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleViewDetails(log)
                            }}
                            className="h-8 px-2 bg-blue-600 text-white hover:bg-blue-800 hover:scale-105 transition-all duration-200 ease-in-out"
                            title="View full details"
                          >
                            <History className="h-3 w-3 mr-1 hover:text-blue-100 transition-colors duration-200" />
                            Details
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleExportSingle(log)
                            }}
                            className="h-8 px-2 bg-gray-600 text-white hover:bg-gray-500 transition-all duration-200 ease-in-out"
                            title="Export this log"
                          >
                            <Download className="h-3 w-3 hover:text-gray-100 transition-colors duration-200" />
                          </Button>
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

      {/* Details Side Panel */}
      <Sheet open={isDetailsPanelOpen} onOpenChange={setIsDetailsPanelOpen}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <History className="h-5 w-5 text-blue-600" />
              Full Audit Log Details
            </SheetTitle>
            <SheetDescription>
              Complete information about this audit entry
            </SheetDescription>
          </SheetHeader>

          {selectedLog && (
            <div className="mt-6 space-y-6">
              {/* Timeline Header */}
              <Card className="border-l-4 border-l-blue-500">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="text-2xl font-bold text-slate-900">
                        {format(new Date(selectedLog.createdAt), 'MMMM dd, yyyy')}
                      </div>
                      <div className="text-sm text-slate-500">
                        {format(new Date(selectedLog.createdAt), 'hh:mm:ss a')}
                      </div>
                    </div>
                    <Badge className={`${getActionBadgeColor(selectedLog.action)} text-sm capitalize`}>
                      {selectedLog.action}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* User Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <User className="h-4 w-4" />
                    User Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm text-slate-600">Name:</span>
                    <span className="text-sm font-medium">{selectedLog.userName || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm text-slate-600">User ID:</span>
                    <span className="text-sm font-mono">{selectedLog.userId}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm text-slate-600">Role:</span>
                    <Badge variant="outline">{selectedLog.userRole || 'N/A'}</Badge>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-sm text-slate-600">IP Address:</span>
                    <span className="text-sm font-mono">{selectedLog.ipAddress || 'N/A'}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Activity Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Activity className="h-4 w-4" />
                    Activity Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm text-slate-600">Module:</span>
                    <span className="text-sm font-medium">{selectedLog.resource || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm text-slate-600">Resource ID:</span>
                    <span className="text-sm font-mono">{selectedLog.resourceId || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-sm text-slate-600">Action Type:</span>
                    <Badge className={getActionBadgeColor(selectedLog.action)}>
                      {selectedLog.action}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Change Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <ArrowRight className="h-4 w-4" />
                    Change Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <pre className="text-xs text-slate-700 whitespace-pre-wrap break-words">
                      {JSON.stringify(parseDetails(selectedLog.details), null, 2)}
                    </pre>
                  </div>
                </CardContent>
              </Card>

              {/* Browser & Device Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Technical Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm text-slate-600">User Agent:</span>
                    <span className="text-xs font-mono max-w-xs truncate" title={selectedLog.userAgent}>
                      {selectedLog.userAgent || 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-sm text-slate-600">Log ID:</span>
                    <span className="text-xs font-mono">{selectedLog.id}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-4">
                <Button
                  onClick={() => handleDrillDown(selectedLog)}
                  className="flex-1"
                  variant="outline"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View Resource
                </Button>
                <Button
                  onClick={() => handleExportSingle(selectedLog)}
                  className="flex-1"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export Log
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Footer Info */}
      <Card className="bg-gradient-to-r from-slate-50 to-blue-50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <Shield className="h-3 w-3" />
                Read-only access
              </span>
              <span className="flex items-center gap-1">
                <RefreshCw className="h-3 w-3" />
                Auto-refresh: 24 hrs
              </span>
            </div>
            <div>
              Last updated: {format(new Date(), 'MMM dd, yyyy hh:mm a')}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AuditLogReport
