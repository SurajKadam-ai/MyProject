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
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ArrowLeft,
  Save,
  Upload,
  X,
  FileText,
  AlertCircle,
  CheckCircle,
  FileIcon
} from 'lucide-react'

// Validation schema based on your requirements
const candidateSchema = z.object({
  // Basic Information (Mandatory)
  firstName: z.string()
    .min(2, 'First Name must be at least 2 characters.')
    .max(50, 'First Name cannot exceed 50 characters.')
    .regex(/^[a-zA-Z\s]+$/, 'First Name can only contain letters and spaces.'),

  lastName: z.string()
    .min(1, 'Last Name is required.')
    .max(50, 'Last Name cannot exceed 50 characters.')
    .regex(/^[a-zA-Z\s]+$/, 'Last Name can only contain letters and spaces.'),

  email: z.string()
    .min(5, 'Email must be at least 5 characters.')
    .max(100, 'Email cannot exceed 100 characters.')
    .email('Please enter a valid email address.'),

  phone: z.string()
    .min(10, 'Phone number must be at least 10 digits.')
    .max(15, 'Phone number cannot exceed 15 characters.')
    .regex(/^[+]?[\d\s()-]{10,15}$/, 'Phone number must be 10–15 digits, with optional + code.'),

  currentLocation: z.string()
    .min(2, 'Current Location must be at least 2 characters.')
    .max(100, 'Current Location cannot exceed 100 characters.'),

  // Optional Personal Information
  dateOfBirth: z.string().optional(),
  gender: z.enum(['Male', 'Female', 'Non-Binary', 'Prefer Not to Say', '']).optional(),
  nationality: z.string().max(100).optional(),

  // Location Information
  preferredLocation: z.string()
    .min(2, 'Preferred Location must be at least 2 characters.')
    .max(100, 'Preferred Location cannot exceed 100 characters.')
    .optional(),

  // Professional Information
  totalExperience: z.number()
    .min(0, 'Total Experience must be at least 0.')
    .max(99, 'Total Experience cannot exceed 99 years.'),

  highestQualification: z.enum([
    'High School',
    'Associate Degree',
    'Bachelor\'s Degree',
    'Master\'s Degree',
    'PhD',
    'Professional Certification',
    'Other',
    ''
  ]).optional(),

  // Skills (Mandatory)
  primarySkills: z.string()
    .min(2, 'Primary Skills must be at least 2 characters.')
    .max(2000, 'Primary Skills cannot exceed 2000 characters.'),

  otherSkills: z.string()
    .min(2, 'Other Skills must be at least 2 characters.')
    .max(2000, 'Other Skills cannot exceed 2000 characters.'),

  // Job Preferences
  preferredJobType: z.enum(['Full-time', 'Part-time', 'Hourly', 'Contract', 'Internship', '']).optional(),
  expectedSalary: z.number().min(0).optional(),
  currentSalary: z.number().min(0).optional(),
  noticePeriod: z.enum(['Immediate', '15 Days', '30 Days', '45 Days', '60 Days', '90 Days', 'Others', '']).optional(),

  // Application Details (Mandatory)
  source: z.enum(['Referral', 'Career Site', 'Job Board', 'Social Media', 'Campus', 'Agency', 'Other']),
  status: z.enum(['New', 'In Progress', 'Interview Scheduled', 'On Hold', 'Offered', 'Rejected', 'Hired']).default('New'),

  // Additional Information
  recruiterNotes: z.string()
    .max(1000, 'Recruiter Notes cannot exceed 1000 characters.')
    .optional()
}).refine((data) => {
  if (data.dateOfBirth) {
    const birthDate = new Date(data.dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age >= 18;
  }
  return true;
}, {
  message: 'Candidate must be at least 18 years old.',
  path: ['dateOfBirth']
});

const CreateCandidatePage = () => {
  const [attachments, setAttachments] = useState([])
  const [resumeFile, setResumeFile] = useState(null)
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
    resolver: zodResolver(candidateSchema),
    defaultValues: {
      totalExperience: 0,
      status: 'New'
    }
  })

  // Dropdown options
  const genderOptions = ['Male', 'Female', 'Non-Binary', 'Prefer Not to Say']
  const qualificationOptions = [
    'High School',
    'Associate Degree',
    'Bachelor\'s Degree',
    'Master\'s Degree',
    'PhD',
    'Professional Certification',
    'Other'
  ]
  const jobTypeOptions = ['Full-time', 'Part-time', 'Hourly', 'Contract', 'Internship']
  const noticePeriodOptions = ['Immediate', '15 Days', '30 Days', '45 Days', '60 Days', '90 Days', 'Others']
  const sourceOptions = ['Referral', 'Career Site', 'Job Board', 'Social Media', 'Campus', 'Agency', 'Other']
  const statusOptions = ['New', 'In Progress', 'Interview Scheduled', 'On Hold', 'Offered', 'Rejected', 'Hired']

  // Country list for nationality (sample)
  const countryOptions = [
    'United States', 'India', 'Canada', 'United Kingdom', 'Germany',
    'France', 'Australia', 'Japan', 'China', 'Brazil', 'Mexico', 'Other'
  ]

  useEffect(() => {
    if (isEdit) {
      fetchCandidate()
    }
  }, [isEdit, id])

  const fetchCandidate = async () => {
    try {
      setLoading(true)
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/candidates/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = response.data.data
      reset({
        ...data,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth).toISOString().split('T')[0] : '',
        expectedSalary: data.expectedSalary || undefined,
        currentSalary: data.currentSalary || undefined
      })

      if (data.documents) {
        setAttachments(data.documents)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch candidate')
    } finally {
      setLoading(false)
    }
  }

  const handleResumeUpload = (event) => {
    const file = event.target.files[0]
    if (!file) return

    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword']
    const maxFileSize = 5 * 1024 * 1024 // 5MB

    if (!allowedTypes.includes(file.type)) {
      setError('Resume must be in PDF, DOC, or DOCX format.')
      return
    }

    if (file.size > maxFileSize) {
      setError('File size cannot exceed 5 MB per document.')
      return
    }

    setResumeFile(file)
    setError('')
  }

  const handleDocumentUpload = (event) => {
    const files = Array.from(event.target.files)
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword']
    const maxFileSize = 5 * 1024 * 1024 // 5MB
    const maxTotalSize = 25 * 1024 * 1024 // 25MB

    let currentTotalSize = attachments.reduce((total, file) => total + (file.size || 0), 0)
    const newFiles = []
    const errors = []

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        errors.push('Only PDF, DOC, or DOCX files are allowed.')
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

  const onSubmit = async (data, isDraft = false) => {
    try {
      setSubmitting(true)
      setError('')
      setSuccess('')

      const formData = new FormData()

      // Add all form fields
      Object.keys(data).forEach(key => {
        if (data[key] !== undefined && data[key] !== null) {
          // For required fields like status, always include them even if empty
          if (key === 'status' || key === 'source' || data[key] !== '') {
            formData.append(key, data[key] || (key === 'status' ? 'New' : ''))
          }
        }
      })

      // Add resume (mandatory for non-draft)
      if (resumeFile) {
        formData.append('resume', resumeFile)
      } else if (!isDraft && !isEdit) {
        setError('Please upload a resume in PDF, DOC, or DOCX format.')
        return
      }

      // Add additional documents
      attachments.forEach(file => {
        if (file instanceof File) {
          formData.append('documents', file)
        }
      })

      const url = isEdit
        ? `${import.meta.env.VITE_API_URL}/candidates/${id}`
        : isDraft
        ? `${import.meta.env.VITE_API_URL}/candidates/draft`
        : `${import.meta.env.VITE_API_URL}/candidates`

      const method = isEdit ? 'put' : 'post'

      const response = await axios[method](url, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      })

      const actionText = isDraft ? 'saved as draft' : isEdit ? 'updated' : 'created'
      setSuccess(`Candidate ${actionText} successfully!`)

      setTimeout(() => {
        navigate('/candidates')
      }, 1500)

    } catch (err) {
      const errorMessage = err.response?.data?.message || err.response?.data?.errors?.[0] || 'Failed to save candidate'
      setError(errorMessage)
    } finally {
      setSubmitting(false)
    }
  }

  const handleSaveDraft = () => {
    handleSubmit((data) => onSubmit(data, true))()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading candidate...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={() => navigate('/candidates')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {isEdit ? 'Edit Candidate' : 'Add Candidate'}
            </h1>
            <p className="text-muted-foreground">
              {isEdit ? 'Update candidate details' : 'Create a new candidate profile'}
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
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  {...register('firstName')}
                  placeholder="Enter first name"
                />
                {errors.firstName && (
                  <p className="text-sm text-destructive">{errors.firstName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  {...register('lastName')}
                  placeholder="Enter last name"
                />
                {errors.lastName && (
                  <p className="text-sm text-destructive">{errors.lastName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  {...register('email')}
                  placeholder="candidate@example.com"
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Contact Number *</Label>
                <Input
                  id="phone"
                  {...register('phone')}
                  placeholder="+1 (555) 123-4567"
                />
                {errors.phone && (
                  <p className="text-sm text-destructive">{errors.phone.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="dateOfBirth">Date of Birth</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  {...register('dateOfBirth')}
                />
                {errors.dateOfBirth && (
                  <p className="text-sm text-destructive">{errors.dateOfBirth.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <select
                  {...register('gender')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Select gender</option>
                  {genderOptions.map(gender => (
                    <option key={gender} value={gender}>{gender}</option>
                  ))}
                </select>
                {errors.gender && (
                  <p className="text-sm text-destructive">{errors.gender.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nationality">Nationality</Label>
              <select
                {...register('nationality')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select nationality</option>
                {countryOptions.map(country => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </select>
              {errors.nationality && (
                <p className="text-sm text-destructive">{errors.nationality.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Location Information */}
        <Card>
          <CardHeader>
            <CardTitle>Location Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="currentLocation">Current Location *</Label>
                <Input
                  id="currentLocation"
                  {...register('currentLocation')}
                  placeholder="e.g. New York, NY"
                />
                {errors.currentLocation && (
                  <p className="text-sm text-destructive">{errors.currentLocation.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="preferredLocation">Preferred Location</Label>
                <Input
                  id="preferredLocation"
                  {...register('preferredLocation')}
                  placeholder="e.g. San Francisco, CA"
                />
                {errors.preferredLocation && (
                  <p className="text-sm text-destructive">{errors.preferredLocation.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Professional Information */}
        <Card>
          <CardHeader>
            <CardTitle>Professional Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="totalExperience">Total Experience (Years) *</Label>
                <Input
                  id="totalExperience"
                  type="number"
                  min="0"
                  max="99"
                  {...register('totalExperience', { valueAsNumber: true })}
                />
                {errors.totalExperience && (
                  <p className="text-sm text-destructive">{errors.totalExperience.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="highestQualification">Highest Qualification</Label>
                <select
                  {...register('highestQualification')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Select qualification</option>
                  {qualificationOptions.map(qual => (
                    <option key={qual} value={qual}>{qual}</option>
                  ))}
                </select>
                {errors.highestQualification && (
                  <p className="text-sm text-destructive">{errors.highestQualification.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="primarySkills">Primary Skills *</Label>
              <Textarea
                id="primarySkills"
                rows={3}
                placeholder="List primary skills separated by commas (e.g., JavaScript, React, Node.js)"
                {...register('primarySkills')}
              />
              <p className="text-xs text-muted-foreground">
                {watch('primarySkills')?.length || 0}/2000 characters
              </p>
              {errors.primarySkills && (
                <p className="text-sm text-destructive">{errors.primarySkills.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="otherSkills">Other Skills *</Label>
              <Textarea
                id="otherSkills"
                rows={3}
                placeholder="List additional skills, certifications, or technologies"
                {...register('otherSkills')}
              />
              <p className="text-xs text-muted-foreground">
                {watch('otherSkills')?.length || 0}/2000 characters
              </p>
              {errors.otherSkills && (
                <p className="text-sm text-destructive">{errors.otherSkills.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Job Preferences */}
        <Card>
          <CardHeader>
            <CardTitle>Job Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="preferredJobType">Preferred Job Type</Label>
                <select
                  {...register('preferredJobType')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Select job type</option>
                  {jobTypeOptions.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                {errors.preferredJobType && (
                  <p className="text-sm text-destructive">{errors.preferredJobType.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="noticePeriod">Availability/Notice Period</Label>
                <select
                  {...register('noticePeriod')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Select notice period</option>
                  {noticePeriodOptions.map(period => (
                    <option key={period} value={period}>{period}</option>
                  ))}
                </select>
                {errors.noticePeriod && (
                  <p className="text-sm text-destructive">{errors.noticePeriod.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="expectedSalary">Expected Salary</Label>
                <Input
                  id="expectedSalary"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 75000"
                  {...register('expectedSalary', { valueAsNumber: true })}
                />
                {errors.expectedSalary && (
                  <p className="text-sm text-destructive">{errors.expectedSalary.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="currentSalary">Current Salary</Label>
                <Input
                  id="currentSalary"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 65000"
                  {...register('currentSalary', { valueAsNumber: true })}
                />
                {errors.currentSalary && (
                  <p className="text-sm text-destructive">{errors.currentSalary.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Application Details */}
        <Card>
          <CardHeader>
            <CardTitle>Application Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="source">Source of Application *</Label>
                <select
                  {...register('source')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Select source</option>
                  {sourceOptions.map(source => (
                    <option key={source} value={source}>{source}</option>
                  ))}
                </select>
                {errors.source && (
                  <p className="text-sm text-destructive">{errors.source.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Candidate Status</Label>
                <select
                  {...register('status')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {statusOptions.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
                {errors.status && (
                  <p className="text-sm text-destructive">{errors.status.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Resume & Documents */}
        <Card>
          <CardHeader>
            <CardTitle>Resume & Documents</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Resume Upload */}
            <div className="space-y-2">
              <Label htmlFor="resume">Resume Upload *</Label>
              <div className="flex items-center gap-4">
                <Input
                  id="resume"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('resume').click()}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  {resumeFile ? 'Change Resume' : 'Upload Resume'}
                </Button>
                <p className="text-xs text-muted-foreground">
                  PDF, DOC, DOCX files only. Max 5MB.
                </p>
              </div>
              {resumeFile && (
                <div className="flex items-center gap-2 p-2 border rounded">
                  <FileText className="h-4 w-4" />
                  <span className="text-sm">{resumeFile.name}</span>
                  <span className="text-xs text-muted-foreground">
                    ({(resumeFile.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                </div>
              )}
            </div>

            {/* Additional Documents */}
            <div className="space-y-2">
              <Label htmlFor="documents">Additional Documents</Label>
              <div className="flex items-center gap-4">
                <Input
                  id="documents"
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx"
                  onChange={handleDocumentUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('documents').click()}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Attach Documents
                </Button>
                <p className="text-xs text-muted-foreground">
                  Certificates, cover letter, transcripts. Max 5MB per file, 25MB total.
                </p>
              </div>
            </div>

            {attachments.length > 0 && (
              <div className="space-y-2">
                <Label>Uploaded Documents</Label>
                <div className="space-y-2">
                  {attachments.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2">
                        <FileIcon className="h-4 w-4" />
                        <span className="text-sm">{file.name || file.filename}</span>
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

        {/* Additional Information */}
        <Card>
          <CardHeader>
            <CardTitle>Additional Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="recruiterNotes">Recruiter Notes</Label>
              <Textarea
                id="recruiterNotes"
                rows={4}
                placeholder="Add any notes or remarks about the candidate..."
                {...register('recruiterNotes')}
              />
              <p className="text-xs text-muted-foreground">
                {watch('recruiterNotes')?.length || 0}/1000 characters
              </p>
              {errors.recruiterNotes && (
                <p className="text-sm text-destructive">{errors.recruiterNotes.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/candidates')}
          >
            Cancel
          </Button>

          {!isEdit && (
            <Button
              type="button"
              variant="secondary"
              onClick={handleSaveDraft}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving Draft...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Draft
                </>
              )}
            </Button>
          )}

          <Button type="submit" disabled={submitting}>
            {submitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                {isEdit ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                {isEdit ? 'Update Candidate' : 'Submit Profile'}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default CreateCandidatePage