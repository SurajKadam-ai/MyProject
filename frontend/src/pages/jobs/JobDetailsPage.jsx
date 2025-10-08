import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  ArrowLeft,
  Edit3,
  SquarePen,
  Copy,
  Trash2,
  Users,
  Calendar,
  MapPin,
  DollarSign,
  Building,
  Clock,
  Target,
  FileText,
  AlertCircle
} from 'lucide-react'
import { fetchJobById, duplicateJob, deleteJob } from '../../store/slices/jobsSlice'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import { Separator } from '../../components/ui/separator'
import { Avatar, AvatarFallback, AvatarInitials } from '../../components/ui/avatar'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../../components/ui/alert-dialog'

const JobDetailsPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { currentJob: job, loading, error } = useSelector((state) => state.jobs)
  const { user } = useSelector((state) => state.auth)

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  useEffect(() => {
    if (id) {
      dispatch(fetchJobById(id))
    }
  }, [dispatch, id])

  const handleEdit = () => {
    navigate(`/jobs/${id}/edit`)
  }

  const handleDuplicate = async () => {
    try {
      await dispatch(duplicateJob(id)).unwrap()
      navigate('/jobs')
    } catch (error) {
      console.error('Failed to duplicate job:', error)
    }
  }

  const handleDelete = async () => {
    try {
      await dispatch(deleteJob(id)).unwrap()
      navigate('/jobs')
    } catch (error) {
      console.error('Failed to delete job:', error)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved':
        return 'bg-green-500'
      case 'Draft':
        return 'bg-yellow-500'
      case 'Pending Approval':
        return 'bg-orange-500'
      default:
        return 'bg-gray-500'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High':
        return 'bg-red-500'
      case 'Medium':
        return 'bg-yellow-500'
      case 'Low':
        return 'bg-green-500'
      default:
        return 'bg-gray-500'
    }
  }

  const canEdit = user?.role === 'admin' || user?.role === 'hr_manager' || job?.createdBy === user?.id
  const canDelete = user?.role === 'admin' || user?.role === 'hr_manager'

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-8">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Job Not Found</h2>
          <p className="text-muted-foreground mb-4">
            {error || 'The job you are looking for does not exist.'}
          </p>
          <Button onClick={() => navigate('/jobs')} variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Jobs
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={() => navigate('/jobs')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Jobs
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{job.jobTitle}</h1>
            <p className="text-muted-foreground">{job.department}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={handleDuplicate}>
            <Copy className="mr-2 h-4 w-4" />
            Duplicate
          </Button>
          {canEdit && (
            <Button
              variant="outline"
              onClick={handleEdit}
              className="text-amber-600 hover:text-amber-700 hover:bg-amber-50 border-amber-200"
            >
              <SquarePen className="mr-2 h-4 w-4" />
              Edit
            </Button>
          )}
          {canDelete && (
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Job</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this job? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="mr-2 h-5 w-5" />
                Job Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-4">
                <Badge variant="outline" className={`${getStatusColor(job.requisitionStatus)} text-white`}>
                  {job.requisitionStatus}
                </Badge>
                <Badge variant="outline" className={`${getPriorityColor(job.priority)} text-white`}>
                  {job.priority} Priority
                </Badge>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{job.location}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Building className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{job.jobType}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{job.numberOfPositions} positions</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{job.experienceRequired} years exp</span>
                </div>
              </div>

              {job.salaryMin && job.salaryMax && (
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    ${Number(job.salaryMin).toLocaleString()} - ${Number(job.salaryMax).toLocaleString()}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Job Description */}
          <Card>
            <CardHeader>
              <CardTitle>Job Description</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {job.jobDescription || 'No description provided.'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Required Skills */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="mr-2 h-5 w-5" />
                Required Skills
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {job.requiredSkills ? (
                  job.requiredSkills.split(',').map((skill, index) => (
                    <Badge key={index} variant="secondary">
                      {skill.trim()}
                    </Badge>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No required skills specified.</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Other Skills */}
          {job.otherSkills && (
            <Card>
              <CardHeader>
                <CardTitle>Nice to Have Skills</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {job.otherSkills.split(',').map((skill, index) => (
                    <Badge key={index} variant="outline">
                      {skill.trim()}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Job Information */}
          <Card>
            <CardHeader>
              <CardTitle>Job Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Job ID</label>
                <p className="text-sm">{job.id}</p>
              </div>
              <Separator />
              <div>
                <label className="text-sm font-medium text-muted-foreground">Department</label>
                <p className="text-sm">{job.department}</p>
              </div>
              <Separator />
              <div>
                <label className="text-sm font-medium text-muted-foreground">Employment Category</label>
                <p className="text-sm">{job.employmentCategory}</p>
              </div>
              <Separator />
              <div>
                <label className="text-sm font-medium text-muted-foreground">Requisition Date</label>
                <p className="text-sm">
                  {job.requisitionDate ? new Date(job.requisitionDate).toLocaleDateString() : 'Not specified'}
                </p>
              </div>
              {job.expectedJoiningDate && (
                <>
                  <Separator />
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Expected Joining Date</label>
                    <p className="text-sm">
                      {new Date(job.expectedJoiningDate).toLocaleDateString()}
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link to={`/jobs/${job.id}/pipeline`}>
                <Button variant="outline" className="w-full justify-start">
                  <Users className="mr-2 h-4 w-4" />
                  View Pipeline
                </Button>
              </Link>
              <Link to={`/candidates/mappings/job/${job.id}`}>
                <Button variant="outline" className="w-full justify-start">
                  <Target className="mr-2 h-4 w-4" />
                  View Candidates
                </Button>
              </Link>
              <Button variant="outline" className="w-full justify-start" onClick={() => window.print()}>
                <FileText className="mr-2 h-4 w-4" />
                Print Job Description
              </Button>
            </CardContent>
          </Card>

          {/* Job Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Candidates Mapped</span>
                <span className="text-sm font-medium">{job.candidatesMapped || 0}</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Days Open</span>
                <span className="text-sm font-medium">
                  {job.requisitionDate ?
                    Math.floor((Date.now() - new Date(job.requisitionDate)) / (1000 * 60 * 60 * 24)) :
                    'N/A'
                  }
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default JobDetailsPage