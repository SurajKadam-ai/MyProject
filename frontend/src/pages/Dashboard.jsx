import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchDashboardStats } from '../store/slices/reportsSlice'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import QuickReportAccess from '../components/QuickReportAccess'
import { Users, Briefcase, FileText, Calendar } from 'lucide-react'

const Dashboard = () => {
  const dispatch = useDispatch()
  const { dashboardStats, loading } = useSelector((state) => state.reports)
  const { user, token, isAuthenticated } = useSelector((state) => state.auth)

  useEffect(() => {
    if (user && token && isAuthenticated) {
      dispatch(fetchDashboardStats())
    }
  }, [dispatch, user, token, isAuthenticated])

  if (loading || !dashboardStats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading dashboard...</div>
      </div>
    )
  }

  const stats = [
    {
      title: 'Total Jobs',
      value: dashboardStats.jobs?.total || 0,
      description: `${dashboardStats.jobs?.open || 0} open positions`,
      icon: Briefcase,
      color: 'text-blue-600',
    },
    {
      title: 'Total Candidates',
      value: dashboardStats.candidates?.total || 0,
      description: `${dashboardStats.candidates?.active || 0} active candidates`,
      icon: Users,
      color: 'text-green-600',
    },
    {
      title: 'Applications',
      value: dashboardStats.applications?.total || 0,
      description: `${dashboardStats.applications?.screening || 0} in screening`,
      icon: FileText,
      color: 'text-orange-600',
    },
    {
      title: 'Interviews',
      value: dashboardStats.interviews?.total || 0,
      description: `${dashboardStats.interviews?.scheduled || 0} scheduled`,
      icon: Calendar,
      color: 'text-purple-600',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.firstName}! Here's what's happening in your ATS.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest updates across the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-sm text-muted-foreground">
                Activity feed will be implemented in the next phase
              </div>
            </div>
          </CardContent>
        </Card>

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
    </div>
  )
}

export default Dashboard