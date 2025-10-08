import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import axios from 'axios'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import {
  ArrowLeft,
  Save,
  Upload,
  X,
  FileText,
  AlertCircle,
  CheckCircle
} from 'lucide-react'

const jobRequisitionSchema = z.object({
  jobTitle: z.string()
    .min(5, 'Job Title must be between 5 and 100 characters.')
    .max(100, 'Job Title must be between 5 and 100 characters.')
    .regex(/^[a-zA-Z]/, 'Job Title must start with a letter.')
    .regex(/^[a-zA-Z0-9\s]+$/, 'Job Title can only contain letters, numbers, and spaces.'),

  requisitionDate: z.string()
    .min(1, 'Requisition Date is required.')
    .refine((date) => {
      const reqDate = new Date(date)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return reqDate <= today
    }, 'Requisition Date cannot be in the future.'),

  department: z.string().min(1, 'Please select a department.'),

  requisitionOwner: z.string().min(1, 'Please select a requisition owner.'),

  jobType: z.enum(['Full-time', 'Part-time', 'Hourly'], {
    errorMap: () => ({ message: 'Please select a job type (Full-time, Part-time, Hourly).' })
  }),

  employmentCategory: z.enum(['Employee', 'Contract', 'Internship'], {
    errorMap: () => ({ message: 'Please select employment category (Employee, Contract, Internship).' })
  }),

  location: z.enum(['USA', 'India'], {
    errorMap: () => ({ message: 'Please select a location.' })
  }),

  numberOfPositions: z.number()
    .min(1, 'Number of positions must be at least 1.')
    .max(999, 'Number of positions cannot exceed 999.'),

  salaryMin: z.number()
    .min(0, 'Minimum salary must be a positive number.')
    .optional(),

  salaryMax: z.number()
    .min(0, 'Maximum salary must be a positive number.')
    .optional(),

  jobDescription: z.string()
    .min(50, 'Job Description must be at least 50 characters.')
    .max(5000, 'Job Description cannot exceed 5000 characters.'),

  requiredSkills: z.string()
    .min(2, 'Required Skills must be between 2 and 2000 characters.')
    .max(2000, 'Required Skills must be between 2 and 2000 characters.'),

  experienceRequired: z.number()
    .min(0, 'Experience Required must be between 0 and 99 years.')
    .max(99, 'Experience Required must be between 0 and 99 years.'),

  expectedJoiningDate: z.string().optional(),

  priority: z.enum(['High', 'Medium', 'Low'], {
    errorMap: () => ({ message: 'Priority is required.' })
  }),

  comments: z.string()
    .max(1000, 'Comments cannot exceed 1000 characters.')
    .optional(),

  projectClientName: z.string()
    .max(20, 'Project/Client Name cannot exceed 20 characters.')
    .optional(),

  recommendedInterviewPanel: z.string()
    .min(5, 'Recommended Interview Panel must be between 5 and 30 characters.')
    .max(30, 'Recommended Interview Panel must be between 5 and 30 characters.')
    .optional()
    .or(z.literal(''))
}).refine((data) => {
  if (data.salaryMax && data.salaryMin && data.salaryMax < data.salaryMin) {
    return false
  }
  return true
}, {
  message: 'Maximum salary must be greater than or equal to minimum salary.',
  path: ['salaryMax']
}).refine((data) => {
  if (data.expectedJoiningDate && data.requisitionDate) {
    const reqDate = new Date(data.requisitionDate)
    const joinDate = new Date(data.expectedJoiningDate)
    if (joinDate < reqDate) {
      return false
    }
  }
  return true
}, {
  message: 'Expected Joining Date cannot be before the requisition date.',
  path: ['expectedJoiningDate']
})

const JobRequisitionForm = () => {
  const [attachments, setAttachments] = useState([])
  const [users, setUsers] = useState([])
  const [departments, setDepartments] = useState([])
  const [hiringManagers, setHiringManagers] = useState([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const { token, user } = useSelector((state) => state.auth)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm({
    resolver: zodResolver(jobRequisitionSchema),
    defaultValues: {
      requisitionDate: new Date().toISOString().split('T')[0],
      priority: 'Medium',
      numberOfPositions: 1,
      experienceRequired: 0
    }
  })

  useEffect(() => {
    fetchDepartments()
    fetchHiringManagers()
    fetchUsers()
    if (isEdit) {
      fetchJobRequisition()
    }
  }, [isEdit, id])

  const fetchDepartments = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/hris/departments`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )
      const departmentData = response.data.data || []
      setDepartments(departmentData)
    } catch (err) {
      console.error('Failed to fetch departments:', err)
    }
  }

  const fetchHiringManagers = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/hris/hiring-managers`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )
      const managersData = response.data.data || []
      setHiringManagers(managersData)
    } catch (err) {
      console.error('Failed to fetch hiring managers:', err)
    }
  }

  const fetchUsers = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/admin/users`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )
      const userData = response.data.data || []
      setUsers(userData)
    } catch (err) {
    }
  }

  const fetchJobRequisition = async () => {
    try {
      setLoading(true)
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/job-requisitions/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = response.data.data
      reset({
        ...data,
        requisitionDate: data.requisitionDate ? new Date(data.requisitionDate).toISOString().split('T')[0] : '',
        expectedJoiningDate: data.expectedJoiningDate ? new Date(data.expectedJoiningDate).toISOString().split('T')[0] : '',
        salaryMin: data.salaryMin || undefined,
        salaryMax: data.salaryMax || undefined
      })

      if (data.attachments) {
        setAttachments(data.attachments)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch job requisition')
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files)
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
    const maxFileSize = 5 * 1024 * 1024 // 5MB
    const maxTotalSize = 25 * 1024 * 1024 // 25MB

    let currentTotalSize = attachments.reduce((total, file) => total + (file.size || 0), 0)
    const newFiles = []
    const errors = []

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        errors.push('Only PDF, DOCX, or TXT files are allowed.')
        break
      }

      if (file.size > maxFileSize) {
        errors.push('File size cannot exceed 5 MB per document.')
        break
      }

      currentTotalSize += file.size
      if (currentTotalSize > maxTotalSize) {
        errors.push('Total file size cannot exceed 25 MB.')
        break
      }

      newFiles.push(file)
    }

    if (errors.length > 0) {
      setError(errors[0])
      return
    }

    setAttachments(prev => [...prev, ...newFiles])
    event.target.value = '' // Reset file input
  }

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index))
  }

  const onSubmit = async (data) => {
    try {
      setSubmitting(true)
      setError('')
      setSuccess('')

      const formData = new FormData()

      // Add all form fields
      Object.keys(data).forEach(key => {
        const value = data[key]

        // Skip undefined, null, empty strings, and NaN values
        if (value !== undefined && value !== null && value !== '' && !Number.isNaN(value)) {
          formData.append(key, value)
        }
      })

      // Add attachments
      attachments.forEach(file => {
        if (file instanceof File) {
          formData.append('attachments', file)
        }
      })

      const url = isEdit
        ? `${import.meta.env.VITE_API_URL}/job-requisitions/${id}`
        : `${import.meta.env.VITE_API_URL}/job-requisitions`

      const method = isEdit ? 'put' : 'post'

      const response = await axios[method](url, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      })

      setSuccess(isEdit ? 'Job requisition updated successfully!' : 'Job requisition created successfully!')

      setTimeout(() => {
        navigate('/job-requisitions')
      }, 1500)

    } catch (err) {
      // Extract detailed error messages
      let errorMessage = 'Failed to save job requisition'

      if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        // Format multiple validation errors
        const errorList = err.response.data.errors
          .map(e => `${e.field}: ${e.message}`)
          .join(', ')
        errorMessage = `Validation Failed: ${errorList}`
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message
      }

      setError(errorMessage)

      // Scroll to top to show error message
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading job requisition...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={() => navigate('/job-requisitions')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {isEdit ? 'Edit Job Requisition' : 'Create Job Requisition'}
            </h1>
            <p className="text-muted-foreground">
              {isEdit ? 'Update job requisition details' : 'Create a new job requisition'}
            </p>
          </div>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <div className="bg-destructive/15 border border-destructive/20 rounded-lg p-4 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-destructive" />
          <p className="text-destructive text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <p className="text-green-700 text-sm">{success}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="jobTitle">Job Title *</Label>
                <Input
                  id="jobTitle"
                  {...register('jobTitle')}
                  placeholder="e.g. Senior Software Engineer"
                />
                {errors.jobTitle && (
                  <p className="text-sm text-destructive">{errors.jobTitle.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="requisitionDate">Requisition Date *</Label>
                <Input
                  id="requisitionDate"
                  type="date"
                  {...register('requisitionDate')}
                />
                {errors.requisitionDate && (
                  <p className="text-sm text-destructive">{errors.requisitionDate.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="department">Department *</Label>
                <select
                  {...register('department')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Select department</option>
                  {departments.map(dept => (
                    <option key={dept.id} value={dept.name}>{dept.name}</option>
                  ))}
                </select>
                {errors.department && (
                  <p className="text-sm text-destructive">{errors.department.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="requisitionOwner">Requisition Owner *</Label>
                <select
                  {...register('requisitionOwner')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Select owner</option>
                  {hiringManagers.map(manager => (
                    <option key={manager.id} value={manager.id}>
                      {manager.fullName} ({manager.department})
                    </option>
                  ))}
                </select>
                {errors.requisitionOwner && (
                  <p className="text-sm text-destructive">{errors.requisitionOwner.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Job Details */}
        <Card>
          <CardHeader>
            <CardTitle>Job Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="jobType">Job Type *</Label>
                <select
                  {...register('jobType')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Select job type</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Hourly">Hourly</option>
                </select>
                {errors.jobType && (
                  <p className="text-sm text-destructive">{errors.jobType.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="employmentCategory">Employment Category *</Label>
                <select
                  {...register('employmentCategory')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Select category</option>
                  <option value="Employee">Employee</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
                {errors.employmentCategory && (
                  <p className="text-sm text-destructive">{errors.employmentCategory.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location *</Label>
                <select
                  {...register('location')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Select location</option>
                  <option value="USA">USA</option>
                  <option value="India">India</option>
                </select>
                {errors.location && (
                  <p className="text-sm text-destructive">{errors.location.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="numberOfPositions">Number of Positions *</Label>
                <Input
                  id="numberOfPositions"
                  type="number"
                  min="1"
                  max="999"
                  {...register('numberOfPositions', { valueAsNumber: true })}
                />
                {errors.numberOfPositions && (
                  <p className="text-sm text-destructive">{errors.numberOfPositions.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="experienceRequired">Experience Required (Years) *</Label>
                <Input
                  id="experienceRequired"
                  type="number"
                  min="0"
                  max="99"
                  {...register('experienceRequired', { valueAsNumber: true })}
                />
                {errors.experienceRequired && (
                  <p className="text-sm text-destructive">{errors.experienceRequired.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority *</Label>
                <select
                  {...register('priority')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Select priority</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
                {errors.priority && (
                  <p className="text-sm text-destructive">{errors.priority.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="salaryMin">Minimum Salary</Label>
                <Input
                  id="salaryMin"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  {...register('salaryMin', {
                    setValueAs: v => v === '' ? undefined : parseFloat(v)
                  })}
                />
                {errors.salaryMin && (
                  <p className="text-sm text-destructive">{errors.salaryMin.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="salaryMax">Maximum Salary</Label>
                <Input
                  id="salaryMax"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  {...register('salaryMax', {
                    setValueAs: v => v === '' ? undefined : parseFloat(v)
                  })}
                />
                {errors.salaryMax && (
                  <p className="text-sm text-destructive">{errors.salaryMax.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="expectedJoiningDate">Expected Joining Date</Label>
              <Input
                id="expectedJoiningDate"
                type="date"
                {...register('expectedJoiningDate')}
              />
              {errors.expectedJoiningDate && (
                <p className="text-sm text-destructive">{errors.expectedJoiningDate.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Job Description */}
        <Card>
          <CardHeader>
            <CardTitle>Job Description & Requirements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="jobDescription">Job Description *</Label>
              <Textarea
                id="jobDescription"
                rows={6}
                placeholder="Detailed job description, responsibilities, and requirements..."
                {...register('jobDescription')}
              />
              <p className="text-xs text-muted-foreground">
                {watch('jobDescription')?.length || 0}/5000 characters (minimum 50 required)
              </p>
              {errors.jobDescription && (
                <p className="text-sm text-destructive">{errors.jobDescription.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="requiredSkills">Required Skills *</Label>
              <Textarea
                id="requiredSkills"
                rows={4}
                placeholder="List required skills, technologies, certifications..."
                {...register('requiredSkills')}
              />
              <p className="text-xs text-muted-foreground">
                {watch('requiredSkills')?.length || 0}/2000 characters
              </p>
              {errors.requiredSkills && (
                <p className="text-sm text-destructive">{errors.requiredSkills.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Additional Information */}
        <Card>
          <CardHeader>
            <CardTitle>Additional Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="projectClientName">Project/Client Name</Label>
                <Input
                  id="projectClientName"
                  placeholder="Project or client name"
                  {...register('projectClientName')}
                />
                {errors.projectClientName && (
                  <p className="text-sm text-destructive">{errors.projectClientName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="recommendedInterviewPanel">Recommended Interview Panel</Label>
                <Input
                  id="recommendedInterviewPanel"
                  placeholder="Suggested interviewers"
                  {...register('recommendedInterviewPanel')}
                />
                {errors.recommendedInterviewPanel && (
                  <p className="text-sm text-destructive">{errors.recommendedInterviewPanel.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="comments">Comments</Label>
              <Textarea
                id="comments"
                rows={3}
                placeholder="Additional comments or notes..."
                {...register('comments')}
              />
              <p className="text-xs text-muted-foreground">
                {watch('comments')?.length || 0}/1000 characters
              </p>
              {errors.comments && (
                <p className="text-sm text-destructive">{errors.comments.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Attachments */}
        <Card>
          <CardHeader>
            <CardTitle>Attachments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="attachments">Upload Files</Label>
              <div className="flex items-center gap-4">
                <Input
                  id="attachments"
                  type="file"
                  multiple
                  accept=".pdf,.docx,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('attachments').click()}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Files
                </Button>
                <p className="text-xs text-muted-foreground">
                  PDF, DOCX, TXT files only. Max 5MB per file, 25MB total.
                </p>
              </div>
            </div>

            {attachments.length > 0 && (
              <div className="space-y-2">
                <Label>Uploaded Files</Label>
                <div className="space-y-2">
                  {attachments.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        <span className="text-sm">{file.name || file.originalName}</span>
                        {file.size && (
                          <span className="text-xs text-muted-foreground">
                            ({(file.size / 1024 / 1024).toFixed(2)} MB)
                          </span>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeAttachment(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/job-requisitions')}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                {isEdit ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                {isEdit ? 'Update Requisition' : 'Create Requisition'}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default JobRequisitionForm