import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Label } from '@/components/ui/label'
import { reportsAPI } from '@/services/api'
import { canExportReports, getReportsAccessLevel, getUserDataFilters } from '@/lib/permissions'
import {
  BarChart3,
  TrendingUp,
  Users,
  Target,
  Clock,
  FileText,
  Download,
  ExternalLink,
  Filter,
  Loader2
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
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  FunnelChart,
  Funnel,
  LabelList
} from 'recharts'

const ReportsDashboard = () => {
  const { user } = useSelector((state) => state.auth)
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const focusRef = useRef(null)
  const [timeRange, setTimeRange] = useState('last30days')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showFilters, setShowFilters] = useState(false)
  const [focusedReport, setFocusedReport] = useState(null)
  const [filters, setFilters] = useState({
    department: '',
    location: '',
    jobType: '',
    recruiter: ''
  })
  const [keyMetrics, setKeyMetrics] = useState({
    totalApplications: 0,
    totalHires: 0,
    avgTimeToHire: 0,
    offerAcceptanceRate: 0,
    activeRequisitions: 0,
    pendingInterviews: 0
  })

  // Chart data states
  const [chartData, setChartData] = useState({
    recruitmentFunnel: [],
    timeToHire: [],
    sourceEffectiveness: [],
    recruiterPerformance: []
  })

  // Handle focus parameter from Quick Report Access
  useEffect(() => {
    const focus = searchParams.get('focus')
    if (focus) {
      setFocusedReport(focus)
      // Scroll to specific report section after a short delay
      setTimeout(() => {
        const element = document.getElementById(`report-${focus}`)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' })
          element.classList.add('ring-2', 'ring-primary', 'ring-offset-2')
          setTimeout(() => {
            element.classList.remove('ring-2', 'ring-primary', 'ring-offset-2')
          }, 3000)
        }
      }, 500)
    }
  }, [searchParams])

  // Load dashboard data
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true)
        setError(null)

        // Only fetch dashboard stats for now - the other endpoints don't exist yet
        const dashboardResponse = await reportsAPI.getDashboardStats()

        // Update states with API data or use fallback data
        if (dashboardResponse?.data) {
          const data = dashboardResponse.data
          setKeyMetrics({
            totalApplications: data.applications?.total || 1250,
            totalHires: data.candidates?.hired || 45,
            avgTimeToHire: 26,
            offerAcceptanceRate: 87.2,
            activeRequisitions: data.jobs?.open || 34,
            pendingInterviews: data.interviews?.scheduled || 23
          })
        } else {
          // Use fallback data
          setKeyMetrics({
            totalApplications: 1250,
            totalHires: 45,
            avgTimeToHire: 26,
            offerAcceptanceRate: 87.2,
            activeRequisitions: 34,
            pendingInterviews: 23
          })
        }

        // Set mock chart data for now
        setChartData({
          recruitmentFunnel: [
            { name: 'Applications', value: 1250, color: '#8884d8' },
            { name: 'Shortlisted', value: 625, color: '#82ca9d' },
            { name: 'Interviewed', value: 187, color: '#ffc658' },
            { name: 'Offered', value: 78, color: '#ff7300' },
            { name: 'Hired', value: 45, color: '#00ff00' }
          ],
          timeToHire: [
            { month: 'Jan', avgDays: 28 },
            { month: 'Feb', avgDays: 32 },
            { month: 'Mar', avgDays: 25 },
            { month: 'Apr', avgDays: 30 },
            { month: 'May', avgDays: 22 },
            { month: 'Jun', avgDays: 26 }
          ],
          sourceEffectiveness: [
            { name: 'Job Board', applications: 420, hired: 18, conversionRate: 4.3 },
            { name: 'Referral', applications: 285, hired: 22, conversionRate: 7.7 },
            { name: 'Agency', applications: 195, hired: 8, conversionRate: 4.1 },
            { name: 'Career Site', applications: 240, hired: 12, conversionRate: 5.0 },
            { name: 'Campus', applications: 110, hired: 8, conversionRate: 7.3 }
          ],
          recruiterPerformance: [
            { name: 'Sarah Johnson', requisitions: 15, hires: 8, avgTimeToHire: 25 },
            { name: 'Mike Davis', requisitions: 12, hires: 6, avgTimeToHire: 28 },
            { name: 'Lisa Garcia', requisitions: 18, hires: 10, avgTimeToHire: 22 },
            { name: 'Robert Brown', requisitions: 14, hires: 7, avgTimeToHire: 30 }
          ]
        })

      } catch (err) {
        console.error('Failed to load dashboard data:', err)
        setError(`Failed to load dashboard data: ${err.message || 'Please try again.'}`)

        // Fallback to mock data on error
        setKeyMetrics({
          totalApplications: 1250,
          totalHires: 45,
          avgTimeToHire: 26,
          offerAcceptanceRate: 87.2,
          activeRequisitions: 34,
          pendingInterviews: 23
        })

        setChartData({
          recruitmentFunnel: [
            { name: 'Applications', value: 1250, color: '#8884d8' },
            { name: 'Shortlisted', value: 625, color: '#82ca9d' },
            { name: 'Interviewed', value: 187, color: '#ffc658' },
            { name: 'Offered', value: 78, color: '#ff7300' },
            { name: 'Hired', value: 45, color: '#00ff00' }
          ],
          timeToHire: [
            { month: 'Jan', avgDays: 28 },
            { month: 'Feb', avgDays: 32 },
            { month: 'Mar', avgDays: 25 },
            { month: 'Apr', avgDays: 30 },
            { month: 'May', avgDays: 22 },
            { month: 'Jun', avgDays: 26 }
          ],
          sourceEffectiveness: [
            { name: 'Job Board', applications: 420, hired: 18, conversionRate: 4.3 },
            { name: 'Referral', applications: 285, hired: 22, conversionRate: 7.7 },
            { name: 'Agency', applications: 195, hired: 8, conversionRate: 4.1 },
            { name: 'Career Site', applications: 240, hired: 12, conversionRate: 5.0 },
            { name: 'Campus', applications: 110, hired: 8, conversionRate: 7.3 }
          ],
          recruiterPerformance: [
            { name: 'Sarah Johnson', requisitions: 15, hires: 8, avgTimeToHire: 25 },
            { name: 'Mike Davis', requisitions: 12, hires: 6, avgTimeToHire: 28 },
            { name: 'Lisa Garcia', requisitions: 18, hires: 10, avgTimeToHire: 22 },
            { name: 'Robert Brown', requisitions: 14, hires: 7, avgTimeToHire: 30 }
          ]
        })
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      loadDashboardData()
    } else {
      // If no user, stop loading and show an error or redirect
      setLoading(false)
      setError('User not authenticated')
    }
  }, [user, timeRange, filters])

  // Handle export functionality
  const handleExportAll = async () => {
    if (!canExportReports(user)) {
      alert('You do not have permission to export reports.')
      return
    }

    try {
      const userFilters = getUserDataFilters(user)
      const params = {
        timeRange,
        ...userFilters,
        ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== ''))
      }

      const response = await reportsAPI.exportReport('dashboard', params)

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `ats-dashboard-report-${timeRange}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Failed to export report:', err)
      alert('Failed to export report. Please try again.')
    }
  }

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8']

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading reports dashboard...</p>
        </div>
      </div>
    )
  }

  // Show error state with fallback option
  if (error && !keyMetrics.totalApplications) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center max-w-md">
          <div className="text-red-500 mb-4">
            <FileText className="h-12 w-12 mx-auto mb-2" />
            <h3 className="text-lg font-semibold">Reports Unavailable</h3>
          </div>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button
            onClick={() => window.location.reload()}
            variant="outline"
            className="mr-2"
          >
            Retry
          </Button>
          <Button
            onClick={() => window.history.back()}
            variant="ghost"
          >
            Go Back
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics Dashboard</h1>
          <p className="text-muted-foreground">
            Comprehensive hiring metrics and performance insights
            {getReportsAccessLevel(user) !== 'all' && (
              <span className="ml-2 text-sm text-amber-600">
                (Limited to {getReportsAccessLevel(user)} data)
              </span>
            )}
          </p>
          {error && (
            <div className="mt-2 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 p-2 rounded">
              {error}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Popover open={showFilters} onOpenChange={setShowFilters}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                Filter
                {Object.values(filters).some(v => v !== '') && (
                  <Badge variant="secondary" className="ml-2 px-1 py-0 text-xs">
                    {Object.values(filters).filter(v => v !== '').length}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
              <div className="space-y-4">
                <h4 className="font-medium leading-none">Filter Reports</h4>

                <div className="space-y-3">
                  <div>
                    <Label htmlFor="timeRange">Time Range</Label>
                    <Select value={timeRange} onValueChange={setTimeRange}>
                      <SelectTrigger id="timeRange">
                        <SelectValue placeholder="Select time range" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="last7days">Last 7 days</SelectItem>
                        <SelectItem value="last30days">Last 30 days</SelectItem>
                        <SelectItem value="last90days">Last 90 days</SelectItem>
                        <SelectItem value="last6months">Last 6 months</SelectItem>
                        <SelectItem value="last12months">Last 12 months</SelectItem>
                        <SelectItem value="custom">Custom range</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="department">Department</Label>
                    <Select value={filters.department} onValueChange={(value) => setFilters(prev => ({ ...prev, department: value }))}>
                      <SelectTrigger id="department">
                        <SelectValue placeholder="All departments" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All departments</SelectItem>
                        <SelectItem value="Engineering">Engineering</SelectItem>
                        <SelectItem value="Product">Product</SelectItem>
                        <SelectItem value="Design">Design</SelectItem>
                        <SelectItem value="Marketing">Marketing</SelectItem>
                        <SelectItem value="Sales">Sales</SelectItem>
                        <SelectItem value="HR">Human Resources</SelectItem>
                        <SelectItem value="Finance">Finance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Select value={filters.location} onValueChange={(value) => setFilters(prev => ({ ...prev, location: value }))}>
                      <SelectTrigger id="location">
                        <SelectValue placeholder="All locations" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All locations</SelectItem>
                        <SelectItem value="USA">USA</SelectItem>
                        <SelectItem value="India">India</SelectItem>
                        <SelectItem value="Remote">Remote</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="jobType">Job Type</Label>
                    <Select value={filters.jobType} onValueChange={(value) => setFilters(prev => ({ ...prev, jobType: value }))}>
                      <SelectTrigger id="jobType">
                        <SelectValue placeholder="All job types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All job types</SelectItem>
                        <SelectItem value="Full-time">Full-time</SelectItem>
                        <SelectItem value="Part-time">Part-time</SelectItem>
                        <SelectItem value="Contract">Contract</SelectItem>
                        <SelectItem value="Internship">Internship</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFilters({ department: '', location: '', jobType: '', recruiter: '' })
                      setTimeRange('last30days')
                    }}
                    className="flex-1"
                  >
                    Clear All
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setShowFilters(false)}
                    className="flex-1"
                  >
                    Apply Filters
                  </Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          {canExportReports(user) && (
            <Button variant="outline" size="sm" onClick={handleExportAll}>
              <Download className="mr-2 h-4 w-4" />
              Export All
            </Button>
          )}
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{keyMetrics.totalApplications.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+12% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Hires</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{keyMetrics.totalHires}</div>
            <p className="text-xs text-muted-foreground">+8% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Time to Hire</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{keyMetrics.avgTimeToHire} days</div>
            <p className="text-xs text-muted-foreground">-3 days from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Offer Acceptance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{keyMetrics.offerAcceptanceRate}%</div>
            <p className="text-xs text-muted-foreground">+2.1% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Requisitions</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{keyMetrics.activeRequisitions}</div>
            <p className="text-xs text-muted-foreground">5 new this week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Interviews</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{keyMetrics.pendingInterviews}</div>
            <p className="text-xs text-muted-foreground">Next 7 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recruitment Funnel Chart */}
        <Card id="report-recruitment-funnel">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Recruitment Funnel</CardTitle>
              <Link to="/reports/recruitment-funnel">
                <Button variant="ghost" size="sm">
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData.recruitmentFunnel}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Time to Hire Trend */}
        <Card id="report-time-to-hire">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Time-to-Hire Trend</CardTitle>
              <Link to="/reports/time-to-hire">
                <Button variant="ghost" size="sm">
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData.timeToHire}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="avgDays" stroke="#8884d8" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Source Effectiveness */}
        <Card id="report-source-effectiveness">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Source Effectiveness</CardTitle>
              <Link to="/reports/source-effectiveness">
                <Button variant="ghost" size="sm">
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData.sourceEffectiveness}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, conversionRate }) => `${name}: ${conversionRate}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="applications"
                >
                  {chartData.sourceEffectiveness.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recruiter Performance */}
        <Card id="report-recruiter-performance">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Recruiter Performance</CardTitle>
              <Link to="/reports/recruiter-performance">
                <Button variant="ghost" size="sm">
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData.recruiterPerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="hires" fill="#8884d8" name="Hires" />
                <Bar dataKey="avgTimeToHire" fill="#82ca9d" name="Avg Time to Hire (days)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Quick Report Links */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Report Access</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link to="/reports/recruitment-funnel">
              <Button variant="outline" className="w-full justify-start">
                <BarChart3 className="mr-2 h-4 w-4" />
                Recruitment Funnel
              </Button>
            </Link>
            <Link to="/reports/time-to-hire">
              <Button variant="outline" className="w-full justify-start">
                <Clock className="mr-2 h-4 w-4" />
                Time-to-Hire Report
              </Button>
            </Link>
            <Link to="/reports/source-effectiveness">
              <Button variant="outline" className="w-full justify-start">
                <TrendingUp className="mr-2 h-4 w-4" />
                Source Effectiveness
              </Button>
            </Link>
            <Link to="/reports/recruiter-performance">
              <Button variant="outline" className="w-full justify-start">
                <Users className="mr-2 h-4 w-4" />
                Recruiter Performance
              </Button>
            </Link>
            <Link to="/reports/interview-feedback">
              <Button variant="outline" className="w-full justify-start">
                <FileText className="mr-2 h-4 w-4" />
                Interview & Feedback
              </Button>
            </Link>
            <Link to="/reports/offer-engagement">
              <Button variant="outline" className="w-full justify-start">
                <Target className="mr-2 h-4 w-4" />
                Offer & Engagement
              </Button>
            </Link>
            <Link to="/reports/compliance-audit">
              <Button variant="outline" className="w-full justify-start">
                <FileText className="mr-2 h-4 w-4" />
                Compliance & Audit
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ReportsDashboard