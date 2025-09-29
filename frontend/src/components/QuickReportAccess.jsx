import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Separator } from './ui/separator'
import { useTheme } from '../contexts/ThemeContext'
import {
  BarChart3,
  TrendingUp,
  Users,
  Target,
  Clock,
  FileText,
  ExternalLink,
  Download,
  Zap,
  Activity,
  PieChart,
  Calendar,
  Filter
} from 'lucide-react'

const QuickReportAccess = () => {
  const { user } = useSelector((state) => state.auth)
  const { dashboardStats } = useSelector((state) => state.reports)
  const { theme } = useTheme()
  const [hoveredCard, setHoveredCard] = useState(null)

  // Quick report configurations
  const quickReports = [
    {
      id: 'recruitment-funnel',
      title: 'Recruitment Funnel',
      description: 'View conversion rates at each hiring stage',
      icon: Target,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-950/20',
      link: '/reports?focus=recruitment-funnel',
      metric: dashboardStats?.applications?.screening || 0,
      metricLabel: 'In Screening'
    },
    {
      id: 'time-to-hire',
      title: 'Time to Hire',
      description: 'Average hiring timeline metrics',
      icon: Clock,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-50 dark:bg-green-950/20',
      link: '/reports?focus=time-to-hire',
      metric: '24',
      metricLabel: 'Avg Days'
    },
    {
      id: 'source-effectiveness',
      title: 'Source Effectiveness',
      description: 'Top performing recruitment channels',
      icon: TrendingUp,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-50 dark:bg-orange-950/20',
      link: '/reports?focus=source-effectiveness',
      metric: '5',
      metricLabel: 'Top Sources'
    },
    {
      id: 'recruiter-performance',
      title: 'Recruiter Performance',
      description: 'Individual recruiter statistics',
      icon: Users,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-50 dark:bg-purple-950/20',
      link: '/reports?focus=recruiter-performance',
      metric: dashboardStats?.applications?.hired || 0,
      metricLabel: 'Recent Hires'
    }
  ]

  // Quick actions for report generation
  const quickActions = [
    {
      id: 'export-dashboard',
      title: 'Export Dashboard',
      description: 'Download current metrics as PDF',
      icon: Download,
      action: 'export',
      variant: 'outline'
    },
    {
      id: 'custom-report',
      title: 'Custom Report',
      description: 'Create a tailored report',
      icon: Filter,
      action: 'custom',
      variant: 'outline'
    },
    {
      id: 'view-all-reports',
      title: 'All Reports',
      description: 'Access full reports dashboard',
      icon: BarChart3,
      link: '/reports',
      variant: 'default'
    }
  ]

  const handleQuickAction = (action) => {
    switch (action) {
      case 'export':
        // Implement export functionality
        console.log('Exporting dashboard report...')
        break
      case 'custom':
        // Navigate to custom report builder
        console.log('Opening custom report builder...')
        break
      default:
        break
    }
  }

  return (
    <div className="space-y-6">
      {/* Quick Report Cards */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-orange-500" />
          <h3 className="text-lg font-semibold">Quick Reports</h3>
        </div>

        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
          {quickReports.map((report) => {
            const Icon = report.icon
            return (
              <Link key={report.id} to={report.link}>
                <Card
                  className={`transition-all duration-200 hover:shadow-md cursor-pointer group ${
                    hoveredCard === report.id ? 'scale-[1.02]' : ''
                  }`}
                  onMouseEnter={() => setHoveredCard(report.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <div className={`p-2 rounded-lg ${report.bgColor}`}>
                            <Icon className={`h-4 w-4 ${report.color}`} />
                          </div>
                          <h4 className="font-medium text-sm">{report.title}</h4>
                        </div>
                        <p className="text-xs text-muted-foreground mb-2">
                          {report.description}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold">{report.metric}</span>
                          <span className="text-xs text-muted-foreground">{report.metricLabel}</span>
                        </div>
                      </div>
                      <ExternalLink className="h-3 w-3 text-muted-foreground group-hover:text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>

      <Separator />

      {/* Quick Actions */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-blue-500" />
          <h3 className="text-lg font-semibold">Quick Actions</h3>
        </div>

        <div className="flex flex-wrap gap-2">
          {quickActions.map((action) => {
            const Icon = action.icon

            if (action.link) {
              return (
                <Link key={action.id} to={action.link}>
                  <Button variant={action.variant} size="sm" className="h-auto p-3">
                    <div className="flex flex-col items-center gap-1">
                      <Icon className="h-4 w-4" />
                      <span className="text-xs font-medium">{action.title}</span>
                    </div>
                  </Button>
                </Link>
              )
            }

            return (
              <Button
                key={action.id}
                variant={action.variant}
                size="sm"
                className="h-auto p-3"
                onClick={() => handleQuickAction(action.action)}
              >
                <div className="flex flex-col items-center gap-1">
                  <Icon className="h-4 w-4" />
                  <span className="text-xs font-medium">{action.title}</span>
                </div>
              </Button>
            )
          })}
        </div>
      </div>

      {/* Recent Activity Indicator */}
      <div className="rounded-lg border bg-card p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm font-medium">Reports Updated</span>
          </div>
          <span className="text-xs text-muted-foreground">
            {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Real-time data from {dashboardStats?.applications?.total || 0} applications
        </p>
      </div>
    </div>
  )
}

export default QuickReportAccess