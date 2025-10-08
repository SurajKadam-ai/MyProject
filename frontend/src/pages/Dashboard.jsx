import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchDashboardStats, fetchRecentActivity } from '../store/slices/reportsSlice'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import QuickReportAccess from '../components/QuickReportAccess'
import {
  Users,
  Briefcase,
  FileText,
  Calendar,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowRight,
  Plus,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react'
import {
  BarChart,
  Bar,
  PieChart as RePieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

const Dashboard = () => {
  const dispatch = useDispatch()
  const { dashboardStats, recentActivity, loading } = useSelector((state) => state.reports)
  const { user, token, isAuthenticated } = useSelector((state) => state.auth)

  useEffect(() => {
    if (user && token && isAuthenticated) {
      dispatch(fetchDashboardStats())
      dispatch(fetchRecentActivity({ limit: 10 }))
    }
  }, [dispatch, user, token, isAuthenticated])

  // Map icon names from API to actual icon components
  const getIconComponent = (iconName) => {
    const iconMap = {
      FileText,
      Calendar,
      CheckCircle,
      Briefcase,
      Activity
    }
    return iconMap[iconName] || FileText
  }

  if (loading || !dashboardStats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading dashboard...</div>
      </div>
    )
  }

  // Prepare chart data
  const applicationStatusData = [
    { name: 'Applied', value: dashboardStats.applications?.applied || 0, color: '#3b82f6' },
    { name: 'Screening', value: dashboardStats.applications?.screening || 0, color: '#f59e0b' },
    { name: 'Interviewed', value: dashboardStats.applications?.interviewed || 0, color: '#8b5cf6' },
    { name: 'Hired', value: dashboardStats.applications?.hired || 0, color: '#10b981' },
    { name: 'Rejected', value: dashboardStats.applications?.rejected || 0, color: '#ef4444' }
  ]

  const interviewStatusData = [
    { name: 'Scheduled', value: dashboardStats.interviews?.scheduled || 0 },
    { name: 'Completed', value: dashboardStats.interviews?.completed || 0 },
    { name: 'Cancelled', value: dashboardStats.interviews?.cancelled || 0 }
  ]

  const jobStatusData = [
    { name: 'Open', jobs: dashboardStats.jobs?.open || 0 },
    { name: 'Draft', jobs: dashboardStats.jobs?.draft || 0 },
    { name: 'Closed', jobs: dashboardStats.jobs?.closed || 0 }
  ]

  // Stats cards
  const stats = [
    {
      title: 'Total Jobs',
      value: dashboardStats.jobs?.total || 0,
      description: `${dashboardStats.jobs?.open || 0} open positions`,
      icon: Briefcase,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      trend: '+12%',
      trendUp: true,
      link: '/jobs'
    },
    {
      title: 'Total Candidates',
      value: dashboardStats.candidates?.total || 0,
      description: `${dashboardStats.candidates?.active || 0} active candidates`,
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      trend: '+8%',
      trendUp: true,
      link: '/candidates'
    },
    {
      title: 'Applications',
      value: dashboardStats.applications?.total || 0,
      description: `${dashboardStats.applications?.screening || 0} in screening`,
      icon: FileText,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      trend: '+23%',
      trendUp: true,
      link: '/applications'
    },
    {
      title: 'Interviews',
      value: dashboardStats.interviews?.total || 0,
      description: `${dashboardStats.interviews?.scheduled || 0} scheduled`,
      icon: Calendar,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      trend: '-5%',
      trendUp: false,
      link: '/interviews'
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.firstName}! Here's what's happening in your ATS.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/jobs/create">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Job
            </Button>
          </Link>
          <Link to="/candidates/create">
            <Button variant="outline">
              <Plus className="mr-2 h-4 w-4" />
              Add Candidate
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          const TrendIcon = stat.trendUp ? TrendingUp : TrendingDown
          return (
            <Link to={stat.link} key={stat.title}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs text-muted-foreground">{stat.description}</p>
                    <Badge variant={stat.trendUp ? 'success' : 'destructive'} className="text-xs">
                      <TrendIcon className="h-3 w-3 mr-1" />
                      {stat.trend}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Application Status Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5 text-blue-600" />
              Application Status Distribution
            </CardTitle>
            <CardDescription>Overview of all applications by status</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <RePieChart>
                <Pie
                  data={applicationStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {applicationStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </RePieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Interview Status Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-purple-600" />
              Interview Pipeline
            </CardTitle>
            <CardDescription>Current interview status breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={interviewStatusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Job Status & Recent Activity Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Job Requisitions Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-blue-600" />
              Job Requisitions Status
            </CardTitle>
            <CardDescription>Active job postings overview</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={jobStatusData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" />
                <Tooltip />
                <Bar dataKey="jobs" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Activity Feed */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-green-600" />
                  Recent Activity
                </CardTitle>
                <CardDescription>Latest updates across the system</CardDescription>
              </div>
              <Link to="/audit">
                <Button variant="ghost" size="sm">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity && recentActivity.length > 0 ? (
                recentActivity.map((activity) => {
                  const ActivityIcon = getIconComponent(activity.icon)
                  return (
                    <div key={activity.id} className="flex items-start gap-3 pb-3 border-b last:border-0 last:pb-0">
                      <div className={`p-2 rounded-lg bg-gray-50`}>
                        <ActivityIcon className={`h-4 w-4 ${activity.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{activity.action}</p>
                        {activity.candidateName && activity.jobTitle && (
                          <p className="text-xs text-muted-foreground">
                            {activity.candidateName} - {activity.jobTitle}
                          </p>
                        )}
                        {!activity.candidateName && activity.jobTitle && (
                          <p className="text-xs text-muted-foreground">{activity.jobTitle}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">{activity.timeAgo}</p>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No recent activity</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Reports & Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Reports & Actions</CardTitle>
          <CardDescription>Access key reports and perform common tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <QuickReportAccess />
        </CardContent>
      </Card>
    </div>
  )
}

export default Dashboard