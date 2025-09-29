import { useState, useEffect, useMemo, useCallback } from 'react'
import 'react-resizable/css/styles.css'
import { Resizable } from 'react-resizable'
import { DndProvider, useDrag, useDrop } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { reportsAPI } from '@/services/api'
import { canExportReports, getUserDataFilters } from '@/lib/permissions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  Download,
  Filter,
  Eye,
  TrendingDown,
  TrendingUp,
  ArrowUpDown,
  GripVertical
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  FunnelChart,
  Funnel,
  LabelList,
  Cell
} from 'recharts'

const RecruitmentFunnelReport = () => {
  // Column configurations for Funnel Summary table
  const funnelColumns = [
    {
      id: 'stage',
      label: 'Stage',
      width: 180,
      minWidth: 120,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'count',
      label: 'Count',
      width: 120,
      minWidth: 80,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'percentage',
      label: 'Percentage',
      width: 120,
      minWidth: 80,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'dropoff',
      label: 'Drop-off Rate',
      width: 140,
      minWidth: 100,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'conversion',
      label: 'Conversion from Previous',
      width: 180,
      minWidth: 140,
      sortable: true,
      defaultVisible: true
    }
  ]

  // Column configurations for Department Breakdown table
  const departmentColumns = [
    {
      id: 'department',
      label: 'Department',
      width: 140,
      minWidth: 100,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'applications',
      label: 'Applications',
      width: 120,
      minWidth: 80,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'shortlisted',
      label: 'Shortlisted',
      width: 120,
      minWidth: 80,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'interviewed',
      label: 'Interviewed',
      width: 120,
      minWidth: 80,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'offered',
      label: 'Offered',
      width: 100,
      minWidth: 80,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'hired',
      label: 'Hired',
      width: 100,
      minWidth: 80,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'conversionRate',
      label: 'Conversion Rate',
      width: 140,
      minWidth: 100,
      sortable: true,
      defaultVisible: true
    },
    {
      id: 'actions',
      label: 'Actions',
      width: 100,
      minWidth: 80,
      sortable: false,
      defaultVisible: true
    }
  ]

  // State for Funnel Summary table
  const [funnelColumnWidths, setFunnelColumnWidths] = useState(() => {
    try {
      const saved = localStorage.getItem('funnel-summary-column-widths')
      const savedWidths = saved ? JSON.parse(saved) : {}
      const defaultWidths = {}
      funnelColumns.forEach(col => {
        defaultWidths[col.id] = col.width
      })
      return { ...defaultWidths, ...savedWidths }
    } catch (error) {
      const defaultWidths = {}
      funnelColumns.forEach(col => {
        defaultWidths[col.id] = col.width
      })
      return defaultWidths
    }
  })

  const [funnelVisibleColumns, setFunnelVisibleColumns] = useState(() => {
    try {
      const saved = localStorage.getItem('funnel-summary-visible-columns')
      return saved ? JSON.parse(saved) : funnelColumns.filter(col => col.defaultVisible).map(col => col.id)
    } catch (error) {
      return funnelColumns.filter(col => col.defaultVisible).map(col => col.id)
    }
  })

  const [funnelColumnOrder, setFunnelColumnOrder] = useState(() => {
    try {
      const saved = localStorage.getItem('funnel-summary-column-order')
      return saved ? JSON.parse(saved) : funnelColumns.map(col => col.id)
    } catch (error) {
      return funnelColumns.map(col => col.id)
    }
  })

  // State for Department Breakdown table
  const [deptColumnWidths, setDeptColumnWidths] = useState(() => {
    try {
      const saved = localStorage.getItem('dept-breakdown-column-widths')
      const savedWidths = saved ? JSON.parse(saved) : {}
      const defaultWidths = {}
      departmentColumns.forEach(col => {
        defaultWidths[col.id] = col.width
      })
      return { ...defaultWidths, ...savedWidths }
    } catch (error) {
      const defaultWidths = {}
      departmentColumns.forEach(col => {
        defaultWidths[col.id] = col.width
      })
      return defaultWidths
    }
  })

  const [deptVisibleColumns, setDeptVisibleColumns] = useState(() => {
    try {
      const saved = localStorage.getItem('dept-breakdown-visible-columns')
      return saved ? JSON.parse(saved) : departmentColumns.filter(col => col.defaultVisible).map(col => col.id)
    } catch (error) {
      return departmentColumns.filter(col => col.defaultVisible).map(col => col.id)
    }
  })

  const [deptColumnOrder, setDeptColumnOrder] = useState(() => {
    try {
      const saved = localStorage.getItem('dept-breakdown-column-order')
      return saved ? JSON.parse(saved) : departmentColumns.map(col => col.id)
    } catch (error) {
      return departmentColumns.map(col => col.id)
    }
  })

  const [filters, setFilters] = useState({
    dateFrom: '2024-01-01',
    dateTo: '2024-06-30',
    department: '',
    location: '',
    jobRequisition: '',
    recruiter: '',
    source: ''
  })

  // Mock data for the funnel report
  const funnelData = [
    { name: 'Applications Received', value: 1250, percentage: 100, dropOff: 0 },
    { name: 'Shortlisted', value: 625, percentage: 50, dropOff: 50 },
    { name: 'Phone Screening', value: 375, percentage: 30, dropOff: 20 },
    { name: 'Technical Interview', value: 187, percentage: 15, dropOff: 15 },
    { name: 'Final Interview', value: 125, percentage: 10, dropOff: 5 },
    { name: 'Offered', value: 78, percentage: 6.2, dropOff: 3.8 },
    { name: 'Hired', value: 45, percentage: 3.6, dropOff: 2.6 }
  ]

  const departmentData = [
    {
      department: 'Engineering',
      applications: 480,
      shortlisted: 240,
      interviewed: 96,
      offered: 38,
      hired: 22,
      conversionRate: 4.6,
      dropOffRate: 95.4
    },
    {
      department: 'Sales',
      applications: 320,
      shortlisted: 160,
      interviewed: 64,
      offered: 25,
      hired: 15,
      conversionRate: 4.7,
      dropOffRate: 95.3
    },
    {
      department: 'Marketing',
      applications: 250,
      shortlisted: 125,
      interviewed: 50,
      offered: 20,
      hired: 12,
      conversionRate: 4.8,
      dropOffRate: 95.2
    },
    {
      department: 'Human Resources',
      applications: 200,
      shortlisted: 100,
      interviewed: 40,
      offered: 15,
      hired: 8,
      conversionRate: 4.0,
      dropOffRate: 96.0
    }
  ]

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }))
  }

  const handleExport = () => {
    // Export functionality will be implemented
    console.log('Exporting recruitment funnel report...')
  }

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d', '#ffc658']

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-4">
          <Link to="/reports">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Recruitment Funnel Report</h1>
            <p className="text-muted-foreground">Analyze candidate progression through hiring stages</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="mr-2 h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dateFrom">Date From</Label>
              <Input
                id="dateFrom"
                type="date"
                value={filters.dateFrom}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dateTo">Date To</Label>
              <Input
                id="dateTo"
                type="date"
                value={filters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Department</Label>
              <Select value={filters.department} onValueChange={(value) => handleFilterChange('department', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Departments</SelectItem>
                  <SelectItem value="engineering">Engineering</SelectItem>
                  <SelectItem value="sales">Sales</SelectItem>
                  <SelectItem value="marketing">Marketing</SelectItem>
                  <SelectItem value="hr">Human Resources</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Location</Label>
              <Select value={filters.location} onValueChange={(value) => handleFilterChange('location', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All Locations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Locations</SelectItem>
                  <SelectItem value="usa">USA</SelectItem>
                  <SelectItem value="india">India</SelectItem>
                  <SelectItem value="remote">Remote</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Recruiter</Label>
              <Select value={filters.recruiter} onValueChange={(value) => handleFilterChange('recruiter', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All Recruiters" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Recruiters</SelectItem>
                  <SelectItem value="sarah">Sarah Johnson</SelectItem>
                  <SelectItem value="mike">Mike Davis</SelectItem>
                  <SelectItem value="lisa">Lisa Garcia</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Source</Label>
              <Select value={filters.source} onValueChange={(value) => handleFilterChange('source', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All Sources" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Sources</SelectItem>
                  <SelectItem value="job-board">Job Board</SelectItem>
                  <SelectItem value="referral">Referral</SelectItem>
                  <SelectItem value="agency">Agency</SelectItem>
                  <SelectItem value="career-site">Career Site</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Funnel Visualization */}
      <Card>
        <CardHeader>
          <CardTitle>Recruitment Funnel Visualization</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={funnelData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={120} />
              <Tooltip
                formatter={(value, name) => [
                  `${value} candidates (${funnelData.find(d => d.value === value)?.percentage}%)`,
                  'Count'
                ]}
              />
              <Bar dataKey="value" fill="#8884d8">
                {funnelData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle>Funnel Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Stage</TableHead>
                <TableHead className="text-right">Count</TableHead>
                <TableHead className="text-right">Percentage</TableHead>
                <TableHead className="text-right">Drop-off Rate</TableHead>
                <TableHead className="text-right">Conversion from Previous</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {funnelData.map((stage, index) => {
                const prevStage = index > 0 ? funnelData[index - 1] : null
                const conversionFromPrev = prevStage ? ((stage.value / prevStage.value) * 100).toFixed(1) : 100

                return (
                  <TableRow key={stage.name}>
                    <TableCell className="font-medium">{stage.name}</TableCell>
                    <TableCell className="text-right">{stage.value.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{stage.percentage}%</TableCell>
                    <TableCell className="text-right">
                      {stage.dropOff > 0 && (
                        <Badge variant={stage.dropOff > 20 ? "destructive" : "secondary"}>
                          <TrendingDown className="mr-1 h-3 w-3" />
                          {stage.dropOff}%
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant={parseFloat(conversionFromPrev) > 50 ? "default" : "secondary"}>
                        {conversionFromPrev}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Department Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Department Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Department</TableHead>
                <TableHead className="text-right">Applications</TableHead>
                <TableHead className="text-right">Shortlisted</TableHead>
                <TableHead className="text-right">Interviewed</TableHead>
                <TableHead className="text-right">Offered</TableHead>
                <TableHead className="text-right">Hired</TableHead>
                <TableHead className="text-right">Conversion Rate</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {departmentData.map((dept) => (
                <TableRow key={dept.department}>
                  <TableCell className="font-medium">{dept.department}</TableCell>
                  <TableCell className="text-right">{dept.applications}</TableCell>
                  <TableCell className="text-right">{dept.shortlisted}</TableCell>
                  <TableCell className="text-right">{dept.interviewed}</TableCell>
                  <TableCell className="text-right">{dept.offered}</TableCell>
                  <TableCell className="text-right">{dept.hired}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={dept.conversionRate > 4.5 ? "default" : "secondary"}>
                      {dept.conversionRate}%
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default RecruitmentFunnelReport