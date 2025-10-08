import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { createInterview } from '@/store/slices/interviewsSlice'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Calendar, Clock, MapPin, Users, Video, ArrowLeft, CheckCircle } from 'lucide-react'
import { applicationsAPI } from '@/services/api'
import axios from 'axios'

const CreateInterviewPage = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { loading } = useSelector((state) => state.interviews)
  const { token } = useSelector((state) => state.auth)

  const [applications, setApplications] = useState([])
  const [interviewers, setInterviewers] = useState([])
  const [loadingData, setLoadingData] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const [formData, setFormData] = useState({
    applicationId: '',
    type: '',
    scheduledDate: '',
    duration: 60,
    location: '',
    interviewerId: '',
    notes: '',
  })

  useEffect(() => {
    fetchInitialData()
  }, [])

  const fetchInitialData = async () => {
    try {
      setLoadingData(true)
      const [appsResponse, interviewersResponse] = await Promise.all([
        applicationsAPI.getApplications({ page: 1, limit: 100 }), // Get all applications
        axios.get(`${import.meta.env.VITE_API_URL}/hris/interviewers`, {
          headers: { Authorization: `Bearer ${token}` }
        }).catch(() => ({ data: { data: [] } })), // Handle permission error gracefully
      ])

      // Extract data from response
      const appsData = appsResponse.data.data?.applications || appsResponse.data.data || appsResponse.data
      const interviewersData = interviewersResponse.data.data || interviewersResponse.data

      // Filter applications to only show those eligible for interviews
      const eligibleApps = Array.isArray(appsData)
        ? appsData.filter(app =>
            app.status &&
            ['screening', 'interviewing', 'applied', 'in progress'].includes(app.status.toLowerCase())
          )
        : []

      setApplications(eligibleApps)
      setInterviewers(Array.isArray(interviewersData) ? interviewersData : [])
      setError(null)
    } catch (err) {
      console.error('Error fetching data:', err)
      setError('Failed to load applications and interviewers')
    } finally {
      setLoadingData(false)
    }
  }

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError(null)
  }

  const validateForm = () => {
    if (!formData.applicationId) {
      setError('Please select an application')
      return false
    }
    if (!formData.type) {
      setError('Please select interview type')
      return false
    }
    if (!formData.scheduledDate) {
      setError('Please select interview date and time')
      return false
    }
    if (!formData.interviewerId) {
      setError('Please select an interviewer')
      return false
    }
    if (!formData.location) {
      setError('Please provide interview location')
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    try {
      // Format date for MySQL datetime field
      const scheduledDate = new Date(formData.scheduledDate)
      const mysqlDate = scheduledDate.toISOString().slice(0, 19).replace('T', ' ')

      const interviewData = {
        applicationId: formData.applicationId,
        interviewerId: formData.interviewerId, // Database expects singular
        scheduledDate: mysqlDate, // MySQL datetime format: YYYY-MM-DD HH:MM:SS
        duration: parseInt(formData.duration),
        type: formData.type,
        location: formData.location,
        notes: formData.notes,
      }

      const result = await dispatch(createInterview(interviewData))

      if (result.type === 'interviews/createInterview/fulfilled') {
        setSuccess(true)
        setTimeout(() => {
          navigate('/interviews')
        }, 2000)
      } else {
        setError(result.payload || 'Failed to schedule interview')
      }
    } catch (err) {
      console.error('Error creating interview:', err)
      setError('Failed to schedule interview')
    }
  }

  if (loadingData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <CheckCircle className="h-16 w-16 text-green-500" />
        <div className="text-2xl font-bold text-green-600">Interview Scheduled Successfully!</div>
        <p className="text-muted-foreground">Redirecting to interviews list...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/interviews')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Interviews
        </Button>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Schedule Interview</h1>
        <p className="text-muted-foreground mt-1">
          Schedule a new interview for a candidate application
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Application Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Select Application</CardTitle>
            <CardDescription>Choose the candidate application to schedule an interview for</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="applicationId">Application *</Label>
              <Select value={formData.applicationId} onValueChange={(value) => handleChange('applicationId', value)}>
                <SelectTrigger id="applicationId">
                  <SelectValue placeholder="Select an application" />
                </SelectTrigger>
                <SelectContent>
                  {applications.length === 0 ? (
                    <div className="p-4 text-sm text-muted-foreground">
                      No applications available for scheduling
                    </div>
                  ) : (
                    applications.map((app) => (
                      <SelectItem key={app.id} value={app.id}>
                        {app.candidateName || 'Unknown Candidate'} - {app.jobTitle || 'Unknown Job'} ({app.status})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Interview Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Interview Details
            </CardTitle>
            <CardDescription>Provide interview scheduling information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Interview Type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Interview Type *</Label>
                <Select value={formData.type} onValueChange={(value) => handleChange('type', value)}>
                  <SelectTrigger id="type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="phone">
                      <div className="flex items-center gap-2">
                        <span>📞</span> Phone Screen
                      </div>
                    </SelectItem>
                    <SelectItem value="video">
                      <div className="flex items-center gap-2">
                        <Video className="h-4 w-4" /> Video Call
                      </div>
                    </SelectItem>
                    <SelectItem value="technical">
                      <div className="flex items-center gap-2">
                        <span>💻</span> Technical Interview
                      </div>
                    </SelectItem>
                    <SelectItem value="panel">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" /> Panel Interview
                      </div>
                    </SelectItem>
                    <SelectItem value="in-person">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" /> In-Person Interview
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="interviewerId">Interviewer *</Label>
                <Select value={formData.interviewerId} onValueChange={(value) => handleChange('interviewerId', value)}>
                  <SelectTrigger id="interviewerId">
                    <SelectValue placeholder="Select interviewer" />
                  </SelectTrigger>
                  <SelectContent>
                    {interviewers.length === 0 ? (
                      <div className="p-4 text-sm text-muted-foreground">No interviewers available</div>
                    ) : (
                      interviewers.map((interviewer) => (
                        <SelectItem key={interviewer.id} value={interviewer.id}>
                          {interviewer.fullName} - {interviewer.department}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Date, Time and Duration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="scheduledDate">Scheduled Date & Time *</Label>
                <Input
                  id="scheduledDate"
                  type="datetime-local"
                  value={formData.scheduledDate}
                  onChange={(e) => handleChange('scheduledDate', e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes) *</Label>
                <Select value={formData.duration.toString()} onValueChange={(value) => handleChange('duration', value)}>
                  <SelectTrigger id="duration">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="45">45 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="90">1.5 hours</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                    <SelectItem value="180">3 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location">Location / Meeting Link *</Label>
              <Input
                id="location"
                type="text"
                placeholder="e.g., Conference Room A, Zoom link, Google Meet, etc."
                value={formData.location}
                onChange={(e) => handleChange('location', e.target.value)}
                required
              />
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Add any additional information, preparation instructions, or notes for the interview..."
                value={formData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate('/interviews')}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Scheduling...' : 'Schedule Interview'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default CreateInterviewPage