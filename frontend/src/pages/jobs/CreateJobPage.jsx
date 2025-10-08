import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { ArrowLeft, Save, X } from 'lucide-react'
import { createJob, updateJob, fetchJobById } from '../../store/slices/jobsSlice'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Textarea } from '../../components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Label } from '../../components/ui/label'
import { Badge } from '../../components/ui/badge'
import { Alert, AlertDescription } from '../../components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '../../components/ui/alert-dialog'

const CreateJobPage = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { id } = useParams()
  const isEdit = Boolean(id)

  const { currentJob, loading, error } = useSelector((state) => state.jobs)
  const { user } = useSelector((state) => state.auth)

  const [formData, setFormData] = useState({
    jobTitle: '',
    department: '',
    location: '',
    jobType: 'Full-time',
    employmentCategory: 'Employee',
    numberOfPositions: 1,
    salaryMin: '',
    salaryMax: '',
    jobDescription: '',
    requiredSkills: '',
    otherSkills: '',
    experienceRequired: '',
    requisitionDate: new Date().toISOString().split('T')[0], // Default to today
    expectedJoiningDate: '',
    priority: 'Medium',
    requisitionStatus: 'Draft',
    comments: '',
    projectClientName: '',
    recommendedInterviewPanel: '',
    recruiterAssigned: ''
  })

  const [skillsInput, setSkillsInput] = useState('')
  const [otherSkillsInput, setOtherSkillsInput] = useState('')
  const [errors, setErrors] = useState({})
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false)
  const [duplicateJobDetails, setDuplicateJobDetails] = useState(null)

  useEffect(() => {
    if (isEdit && id) {
      dispatch(fetchJobById(id))
    }
  }, [dispatch, id, isEdit])

  useEffect(() => {
    if (isEdit && currentJob) {
      setFormData({
        jobTitle: currentJob.jobTitle || '',
        department: currentJob.department || '',
        location: currentJob.location || '',
        jobType: currentJob.jobType || 'Full-time',
        employmentCategory: currentJob.employmentCategory || 'Employee',
        numberOfPositions: currentJob.numberOfPositions || 1,
        salaryMin: currentJob.salaryMin || '',
        salaryMax: currentJob.salaryMax || '',
        jobDescription: currentJob.jobDescription || '',
        requiredSkills: currentJob.requiredSkills || '',
        otherSkills: currentJob.otherSkills || '',
        experienceRequired: currentJob.experienceRequired || '',
        requisitionDate: currentJob.requisitionDate ?
          new Date(currentJob.requisitionDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        expectedJoiningDate: currentJob.expectedJoiningDate ?
          new Date(currentJob.expectedJoiningDate).toISOString().split('T')[0] : '',
        priority: currentJob.priority || 'Medium',
        requisitionStatus: currentJob.requisitionStatus || 'Draft',
        comments: currentJob.comments || '',
        projectClientName: currentJob.projectClientName || '',
        recommendedInterviewPanel: currentJob.recommendedInterviewPanel || '',
        recruiterAssigned: currentJob.recruiterAssigned || ''
      })
      setSkillsInput(currentJob.requiredSkills || '')
      setOtherSkillsInput(currentJob.otherSkills || '')
    }
  }, [isEdit, currentJob])

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }))
    }
  }

  const addSkill = (skillType) => {
    const input = skillType === 'required' ? skillsInput : otherSkillsInput
    const setInput = skillType === 'required' ? setSkillsInput : setOtherSkillsInput
    const field = skillType === 'required' ? 'requiredSkills' : 'otherSkills'

    if (input.trim()) {
      const currentSkills = formData[field] ? formData[field].split(',') : []
      const newSkills = [...currentSkills, input.trim()]
      handleInputChange(field, newSkills.join(', '))
      setInput('')
    }
  }

  const removeSkill = (skillType, skillToRemove) => {
    const field = skillType === 'required' ? 'requiredSkills' : 'otherSkills'
    const currentSkills = formData[field] ? formData[field].split(',') : []
    const filteredSkills = currentSkills.filter(skill => skill.trim() !== skillToRemove)
    handleInputChange(field, filteredSkills.join(', '))
  }

  const checkForDuplicateJob = async () => {
    if (!formData.jobTitle.trim() || !formData.department.trim() || !formData.location.trim()) {
      return null
    }

    try {
      // Check for existing jobs with same title, department, and location
      const response = await fetch(`http://localhost:5000/api/v1/jobs?search=${encodeURIComponent(formData.jobTitle)}&department=${formData.department}&location=${formData.location}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        const duplicates = data.data?.jobs?.filter(job =>
          job.jobTitle.toLowerCase() === formData.jobTitle.toLowerCase() &&
          job.department === formData.department &&
          job.location === formData.location &&
          (isEdit ? job.id !== id : true) // Exclude current job when editing
        )

        return duplicates?.length > 0 ? duplicates[0] : null
      }
    } catch (error) {
      console.error('Error checking for duplicate jobs:', error)
    }
    return null
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.jobTitle.trim()) newErrors.jobTitle = 'Job title is required'
    if (!formData.department.trim()) newErrors.department = 'Department is required'
    if (!formData.location.trim()) newErrors.location = 'Location is required'
    if (!formData.jobDescription.trim()) newErrors.jobDescription = 'Job description is required'
    if (!formData.requiredSkills.trim()) newErrors.requiredSkills = 'Required skills are needed'
    if (formData.experienceRequired === '' || formData.experienceRequired === null || formData.experienceRequired === undefined) {
      newErrors.experienceRequired = 'Experience required is needed'
    }

    if (formData.salaryMin && formData.salaryMax) {
      if (Number(formData.salaryMin) >= Number(formData.salaryMax)) {
        newErrors.salaryMax = 'Maximum salary must be greater than minimum salary'
      }
    }

    // Date validation: Expected Joining Date must be >= Requisition Date
    if (formData.requisitionDate && formData.expectedJoiningDate) {
      const requisitionDate = new Date(formData.requisitionDate)
      const expectedJoiningDate = new Date(formData.expectedJoiningDate)

      if (expectedJoiningDate < requisitionDate) {
        newErrors.expectedJoiningDate = 'Expected joining date must be on or after the requisition date'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    // Check for duplicate jobs
    const duplicateJob = await checkForDuplicateJob()
    if (duplicateJob) {
      setDuplicateJobDetails(duplicateJob)
      setShowDuplicateWarning(true)
      return
    }

    await submitForm()
  }

  const submitForm = async () => {
    try {
      const submitData = {
        ...formData,
        requisitionOwner: user?.id, // Add current user as requisition owner
        numberOfPositions: Number(formData.numberOfPositions),
        experienceRequired: Number(formData.experienceRequired),
        salaryMin: formData.salaryMin ? Number(formData.salaryMin) : null,
        salaryMax: formData.salaryMax ? Number(formData.salaryMax) : null,
        requisitionDate: formData.requisitionDate || null,
        expectedJoiningDate: formData.expectedJoiningDate || null
      }

      if (isEdit) {
        await dispatch(updateJob({ id, jobData: submitData })).unwrap()
      } else {
        await dispatch(createJob(submitData)).unwrap()
      }

      navigate('/jobs')
    } catch (error) {
      console.error('Failed to save job:', error)

      // Handle validation errors from backend
      if (error?.errors && Array.isArray(error.errors)) {
        const backendErrors = {}
        error.errors.forEach(err => {
          if (err.field) {
            backendErrors[err.field] = err.message
          }
        })
        setErrors(backendErrors)
      }
    }
  }

  const renderSkillsList = (skillType) => {
    const field = skillType === 'required' ? 'requiredSkills' : 'otherSkills'
    const skills = formData[field] ? formData[field].split(',').filter(s => s.trim()) : []

    return (
      <div className="flex flex-wrap gap-2 mt-2">
        {skills.map((skill, index) => (
          <Badge key={index} variant="secondary" className="cursor-pointer">
            {skill.trim()}
            <X
              className="ml-1 h-3 w-3"
              onClick={() => removeSkill(skillType, skill.trim())}
            />
          </Badge>
        ))}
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
            <h1 className="text-3xl font-bold">
              {isEdit ? 'Edit Job Requisition' : 'Create New Job Requisition'}
            </h1>
            <p className="text-muted-foreground">
              {isEdit ? 'Update job requisition details' : 'Fill in the job requisition information'}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <Alert className="mb-6" variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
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
                      value={formData.jobTitle}
                      onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                      placeholder="e.g., Senior Software Engineer"
                      className={errors.jobTitle ? 'border-red-500' : ''}
                    />
                    {errors.jobTitle && <p className="text-sm text-red-500">{errors.jobTitle}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department">Department *</Label>
                    <Select
                      value={formData.department}
                      onValueChange={(value) => handleInputChange('department', value)}
                    >
                      <SelectTrigger className={errors.department ? 'border-red-500' : ''}>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Engineering">Engineering</SelectItem>
                        <SelectItem value="Product">Product</SelectItem>
                        <SelectItem value="Design">Design</SelectItem>
                        <SelectItem value="Marketing">Marketing</SelectItem>
                        <SelectItem value="Sales">Sales</SelectItem>
                        <SelectItem value="Data">Data</SelectItem>
                        <SelectItem value="Human Resources">Human Resources</SelectItem>
                        <SelectItem value="Finance">Finance</SelectItem>
                        <SelectItem value="Operations">Operations</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.department && <p className="text-sm text-red-500">{errors.department}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">Location *</Label>
                    <Select
                      value={formData.location}
                      onValueChange={(value) => handleInputChange('location', value)}
                    >
                      <SelectTrigger className={errors.location ? 'border-red-500' : ''}>
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USA">USA</SelectItem>
                        <SelectItem value="India">India</SelectItem>
                        <SelectItem value="Remote">Remote</SelectItem>
                        <SelectItem value="Hybrid">Hybrid</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.location && <p className="text-sm text-red-500">{errors.location}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="jobType">Job Type</Label>
                    <Select
                      value={formData.jobType}
                      onValueChange={(value) => handleInputChange('jobType', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Full-time">Full-time</SelectItem>
                        <SelectItem value="Part-time">Part-time</SelectItem>
                        <SelectItem value="Contract">Contract</SelectItem>
                        <SelectItem value="Internship">Internship</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="employmentCategory">Employment Category</Label>
                    <Select
                      value={formData.employmentCategory}
                      onValueChange={(value) => handleInputChange('employmentCategory', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Employee">Employee</SelectItem>
                        <SelectItem value="Contract">Contract</SelectItem>
                        <SelectItem value="Internship">Internship</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="jobDescription">Job Description *</Label>
                  <Textarea
                    id="jobDescription"
                    value={formData.jobDescription}
                    onChange={(e) => handleInputChange('jobDescription', e.target.value)}
                    placeholder="Describe the role, responsibilities, and requirements..."
                    rows={6}
                    className={errors.jobDescription ? 'border-red-500' : ''}
                  />
                  {errors.jobDescription && <p className="text-sm text-red-500">{errors.jobDescription}</p>}
                </div>
              </CardContent>
            </Card>

            {/* Skills */}
            <Card>
              <CardHeader>
                <CardTitle>Skills & Requirements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Required Skills *</Label>
                  <div className="flex space-x-2">
                    <Input
                      value={skillsInput}
                      onChange={(e) => setSkillsInput(e.target.value)}
                      placeholder="Add a required skill"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill('required'))}
                      className={errors.requiredSkills ? 'border-red-500' : ''}
                    />
                    <Button type="button" onClick={() => addSkill('required')}>Add</Button>
                  </div>
                  {errors.requiredSkills && <p className="text-sm text-red-500">{errors.requiredSkills}</p>}
                  {renderSkillsList('required')}
                </div>

                <div className="space-y-2">
                  <Label>Nice to Have Skills</Label>
                  <div className="flex space-x-2">
                    <Input
                      value={otherSkillsInput}
                      onChange={(e) => setOtherSkillsInput(e.target.value)}
                      placeholder="Add an optional skill"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill('other'))}
                    />
                    <Button type="button" onClick={() => addSkill('other')}>Add</Button>
                  </div>
                  {renderSkillsList('other')}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="experienceRequired">Years of Experience Required *</Label>
                  <Input
                    id="experienceRequired"
                    type="number"
                    min="0"
                    max="30"
                    value={formData.experienceRequired}
                    onChange={(e) => handleInputChange('experienceRequired', e.target.value)}
                    placeholder="e.g., 3"
                    className={errors.experienceRequired ? 'border-red-500' : ''}
                  />
                  {errors.experienceRequired && <p className="text-sm text-red-500">{errors.experienceRequired}</p>}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Job Details */}
            <Card>
              <CardHeader>
                <CardTitle>Job Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="numberOfPositions">Number of Positions</Label>
                  <Input
                    id="numberOfPositions"
                    type="number"
                    min="1"
                    value={formData.numberOfPositions}
                    onChange={(e) => handleInputChange('numberOfPositions', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) => handleInputChange('priority', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="requisitionStatus">Status</Label>
                  <Select
                    value={formData.requisitionStatus}
                    onValueChange={(value) => handleInputChange('requisitionStatus', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Draft">Draft</SelectItem>
                      {(user?.role === 'admin' || user?.role === 'hr_manager') && (
                        <>
                          <SelectItem value="Pending Approval">Pending Approval</SelectItem>
                          <SelectItem value="Approved">Approved</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="requisitionDate">Requisition Date *</Label>
                  <Input
                    id="requisitionDate"
                    type="date"
                    value={formData.requisitionDate}
                    onChange={(e) => handleInputChange('requisitionDate', e.target.value)}
                    className={errors.requisitionDate ? 'border-red-500' : ''}
                  />
                  {errors.requisitionDate && <p className="text-sm text-red-500">{errors.requisitionDate}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expectedJoiningDate">Expected Joining Date</Label>
                  <Input
                    id="expectedJoiningDate"
                    type="date"
                    value={formData.expectedJoiningDate}
                    onChange={(e) => handleInputChange('expectedJoiningDate', e.target.value)}
                    className={errors.expectedJoiningDate ? 'border-red-500' : ''}
                  />
                  {errors.expectedJoiningDate && <p className="text-sm text-red-500">{errors.expectedJoiningDate}</p>}
                </div>
              </CardContent>
            </Card>

            {/* Salary */}
            <Card>
              <CardHeader>
                <CardTitle>Salary Range</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="salaryMin">Minimum Salary</Label>
                  <Input
                    id="salaryMin"
                    type="number"
                    value={formData.salaryMin}
                    onChange={(e) => handleInputChange('salaryMin', e.target.value)}
                    placeholder="e.g., 80000"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="salaryMax">Maximum Salary</Label>
                  <Input
                    id="salaryMax"
                    type="number"
                    value={formData.salaryMax}
                    onChange={(e) => handleInputChange('salaryMax', e.target.value)}
                    placeholder="e.g., 120000"
                    className={errors.salaryMax ? 'border-red-500' : ''}
                  />
                  {errors.salaryMax && <p className="text-sm text-red-500">{errors.salaryMax}</p>}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardContent className="p-4">
                <div className="space-y-2">
                  <Button type="submit" className="w-full" disabled={loading}>
                    <Save className="mr-2 h-4 w-4" />
                    {loading ? 'Saving...' : (isEdit ? 'Update Job' : 'Create Job')}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate('/jobs')}
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>

      {/* Duplicate Job Warning Dialog */}
      <AlertDialog open={showDuplicateWarning} onOpenChange={setShowDuplicateWarning}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Duplicate Job Title Found</AlertDialogTitle>
            <AlertDialogDescription>
              A job with the same title, department, and location already exists:
              <br />
              <br />
              <strong>Job Title:</strong> {duplicateJobDetails?.jobTitle}
              <br />
              <strong>Department:</strong> {duplicateJobDetails?.department}
              <br />
              <strong>Location:</strong> {duplicateJobDetails?.location}
              <br />
              <strong>Status:</strong> {duplicateJobDetails?.requisitionStatus}
              <br />
              <br />
              Do you want to continue creating this job anyway?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={submitForm}>
              Continue Anyway
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default CreateJobPage