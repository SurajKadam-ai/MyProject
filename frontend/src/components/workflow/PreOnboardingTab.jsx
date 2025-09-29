import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  UserCheck,
  Building,
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
  Save,
  Send,
  Users,
  Briefcase,
  FileText,
  Link
} from 'lucide-react'

const PreOnboardingTab = ({ application }) => {
  // Mock offer data - in real app, this would come from the offer tab
  const mockOfferData = {
    offerStatus: 'accepted', // accepted, offered, rejected
    expectedJoiningDate: '2025-10-15',
    offerId: 'OFR-123456789'
  }

  const [onboardingData, setOnboardingData] = useState({
    applicationId: application?.id || 'APP-12345',
    candidateName: `${application?.candidate?.firstName || 'John'} ${application?.candidate?.lastName || 'Doe'}`,
    jobRequisitionId: application?.jobRequisitionId || 'JR-67890',
    jobTitle: application?.job?.jobTitle || 'Senior Developer',
    offerStatus: mockOfferData.offerStatus,
    preOnboardingStatus: 'not-started', // not-started, in-progress, completed
    startDate: mockOfferData.expectedJoiningDate,
    joiningDetails: '',
    departmentsInformed: [],
    actualJoiningDate: '',
    isDraft: true
  })

  const [validationErrors, setValidationErrors] = useState({})

  // Available departments
  const departments = [
    { id: 'hr', name: 'HR Department', required: true },
    { id: 'it', name: 'IT Department', required: true },
    { id: 'finance', name: 'Finance Department', required: true },
    { id: 'hiring-manager', name: 'Hiring Manager', required: true },
    { id: 'facilities', name: 'Facilities Management', required: false },
    { id: 'security', name: 'Security Department', required: false },
    { id: 'admin', name: 'Administration', required: false }
  ]

  // Update form field
  const updateField = (field, value) => {
    setOnboardingData(prev => ({
      ...prev,
      [field]: value
    }))

    // Clear validation error when field is updated
    if (validationErrors[field]) {
      setValidationErrors(prev => ({
        ...prev,
        [field]: null
      }))
    }
  }

  // Handle department selection
  const handleDepartmentChange = (departmentId, isChecked) => {
    setOnboardingData(prev => ({
      ...prev,
      departmentsInformed: isChecked
        ? [...prev.departmentsInformed, departmentId]
        : prev.departmentsInformed.filter(id => id !== departmentId)
    }))

    // Clear validation error
    if (validationErrors.departmentsInformed) {
      setValidationErrors(prev => ({
        ...prev,
        departmentsInformed: null
      }))
    }
  }

  // Validate form
  const validateForm = () => {
    const errors = {}

    if (!onboardingData.joiningDetails.trim()) {
      errors.joiningDetails = 'Joining details are required'
    }

    if (onboardingData.departmentsInformed.length === 0) {
      errors.departmentsInformed = 'At least one department must be informed'
    }

    // Check if all required departments are selected
    const requiredDepartments = departments.filter(d => d.required).map(d => d.id)
    const missingRequired = requiredDepartments.filter(id => !onboardingData.departmentsInformed.includes(id))

    if (missingRequired.length > 0) {
      errors.departmentsInformed = `Required departments missing: ${missingRequired.map(id =>
        departments.find(d => d.id === id)?.name
      ).join(', ')}`
    }

    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Save as draft
  const handleSaveDraft = () => {
    console.log('Saving pre-onboarding draft:', onboardingData)
    setOnboardingData(prev => ({ ...prev, isDraft: true }))
    // In real app: API call to save draft
  }

  // Mark joining complete
  const handleMarkJoiningComplete = () => {
    if (!validateForm()) {
      return
    }

    const updatedData = {
      ...onboardingData,
      preOnboardingStatus: 'completed',
      isDraft: false
    }

    setOnboardingData(updatedData)
    console.log('Marking joining complete:', updatedData)

    // Update application workflow status if actual joining date is filled
    if (onboardingData.actualJoiningDate) {
      console.log('Application workflow status updated to: Joined')
    }

    // In real app: API call to update status and close workflow
  }

  // Get status badge
  const getStatusBadge = (status) => {
    const colors = {
      'not-started': 'bg-gray-100 text-gray-800',
      'in-progress': 'bg-blue-100 text-blue-800',
      'completed': 'bg-green-100 text-green-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  // Get offer status badge
  const getOfferStatusBadge = (status) => {
    const colors = {
      'offered': 'bg-blue-100 text-blue-800',
      'accepted': 'bg-green-100 text-green-800',
      'rejected': 'bg-red-100 text-red-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  // Check if tab should be visible
  const isTabVisible = onboardingData.offerStatus === 'accepted'

  if (!isTabVisible) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="h-16 w-16 mx-auto mb-4 text-yellow-500" />
        <h3 className="text-xl font-semibold mb-2">Pre-Onboarding Not Available</h3>
        <p className="text-muted-foreground mb-4">
          This tab is only visible when the offer status is "Accepted".
        </p>
        <Badge className={getOfferStatusBadge(onboardingData.offerStatus)}>
          Current Offer Status: {onboardingData.offerStatus.charAt(0).toUpperCase() + onboardingData.offerStatus.slice(1)}
        </Badge>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <Card className="border-l-4 border-l-green-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-green-600" />
            Pre-Onboarding & Joining Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Application ID */}
            <div>
              <div className="font-medium text-sm text-muted-foreground">Application ID</div>
              <div className="font-semibold">{onboardingData.applicationId}</div>
            </div>

            {/* Candidate Name */}
            <div>
              <div className="font-medium text-sm text-muted-foreground">Candidate Name</div>
              <div className="font-semibold">{onboardingData.candidateName}</div>
            </div>

            {/* Job Requisition */}
            <div>
              <div className="font-medium text-sm text-muted-foreground">Job Requisition</div>
              <div className="font-semibold text-blue-600 cursor-pointer hover:underline">
                {onboardingData.jobRequisitionId}
              </div>
              <div className="text-sm text-muted-foreground">{onboardingData.jobTitle}</div>
            </div>

            {/* Offer Status */}
            <div>
              <div className="font-medium text-sm text-muted-foreground">Offer Status</div>
              <Badge className={getOfferStatusBadge(onboardingData.offerStatus)}>
                {onboardingData.offerStatus.charAt(0).toUpperCase() + onboardingData.offerStatus.slice(1)}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Overview */}
      <Card className="border-l-4 border-l-blue-500">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="font-medium text-sm text-muted-foreground">Pre-Onboarding Status</div>
              <Badge className={getStatusBadge(onboardingData.preOnboardingStatus)}>
                {onboardingData.preOnboardingStatus.split('-').map(word =>
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ')}
              </Badge>
            </div>
            <div>
              <div className="font-medium text-sm text-muted-foreground">Expected Start Date</div>
              <div className="font-semibold">
                {onboardingData.startDate ? new Date(onboardingData.startDate).toLocaleDateString() : 'Not set'}
              </div>
            </div>
            <div>
              <div className="font-medium text-sm text-muted-foreground">Workflow Status</div>
              <div className="font-semibold">
                {onboardingData.actualJoiningDate ? 'Joined' : 'Pre-Onboarding'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pre-Onboarding Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-blue-600" />
            Pre-Onboarding Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Start Date */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Expected Start Date
            </label>
            <Input
              type="date"
              value={onboardingData.startDate}
              onChange={(e) => updateField('startDate', e.target.value)}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Auto-populated from offer data, but can be edited if needed
            </p>
          </div>

          {/* Joining Details */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Joining Details <span className="text-red-500">*</span>
            </label>
            <Textarea
              placeholder="Enter detailed joining instructions, first day agenda, reporting details, dress code, required documents, etc..."
              value={onboardingData.joiningDetails}
              onChange={(e) => updateField('joiningDetails', e.target.value)}
              rows={6}
              className={`resize-none ${validationErrors.joiningDetails ? 'border-red-500' : ''}`}
            />
            {validationErrors.joiningDetails && (
              <p className="text-red-500 text-xs mt-1">{validationErrors.joiningDetails}</p>
            )}
          </div>

          {/* Departments Informed */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Departments Informed <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {departments.map((department) => (
                <div key={department.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={department.id}
                    checked={onboardingData.departmentsInformed.includes(department.id)}
                    onCheckedChange={(checked) => handleDepartmentChange(department.id, checked)}
                  />
                  <label
                    htmlFor={department.id}
                    className={`text-sm cursor-pointer flex items-center gap-2 ${
                      department.required ? 'font-medium' : ''
                    }`}
                  >
                    <Building className="h-4 w-4" />
                    {department.name}
                    {department.required && (
                      <span className="text-red-500 text-xs">(Required)</span>
                    )}
                  </label>
                </div>
              ))}
            </div>
            {validationErrors.departmentsInformed && (
              <p className="text-red-500 text-xs mt-2">{validationErrors.departmentsInformed}</p>
            )}
            <p className="text-xs text-muted-foreground mt-2">
              Select all departments that need to be informed about the new hire
            </p>
          </div>

          {/* Actual Joining Date */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Actual Joining Date
            </label>
            <Input
              type="date"
              value={onboardingData.actualJoiningDate}
              onChange={(e) => updateField('actualJoiningDate', e.target.value)}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Fill this when the candidate actually joins. This will mark the workflow as "Joined"
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Progress Summary */}
      {onboardingData.joiningDetails && onboardingData.departmentsInformed.length > 0 && (
        <Card className="border-l-4 border-l-green-500">
          <CardHeader>
            <CardTitle className="text-lg">Pre-Onboarding Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <CheckCircle className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <div className="font-semibold">Joining Details</div>
                <div className="text-sm text-muted-foreground">
                  {onboardingData.joiningDetails ? 'Completed' : 'Pending'}
                </div>
              </div>

              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <Users className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                <div className="font-semibold">Departments Informed</div>
                <div className="text-sm text-muted-foreground">
                  {onboardingData.departmentsInformed.length} of {departments.length} selected
                </div>
              </div>

              <div className="text-center p-4 bg-green-50 rounded-lg">
                <Calendar className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <div className="font-semibold">Status</div>
                <div className="text-sm text-muted-foreground">
                  {onboardingData.preOnboardingStatus.split('-').map(word =>
                    word.charAt(0).toUpperCase() + word.slice(1)
                  ).join(' ')}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-between">
            <div className="text-sm text-muted-foreground">
              {onboardingData.isDraft && (
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Draft saved
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleSaveDraft}
                className="flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                Save Draft
              </Button>
              <Button
                onClick={handleMarkJoiningComplete}
                disabled={!onboardingData.joiningDetails || onboardingData.departmentsInformed.length === 0}
                className="flex items-center gap-2"
              >
                <CheckCircle className="h-4 w-4" />
                Mark Joining Complete
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Business Rules */}
      <Card className="border-l-4 border-l-yellow-500">
        <CardHeader>
          <CardTitle className="text-sm">Business Rules</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          <div>• Tab is only visible when Offer Status = Accepted</div>
          <div>• Recruiter must fill Joining Details and select at least one department</div>
          <div>• Required departments: HR, IT, Finance, and Hiring Manager must be informed</div>
          <div>• Once Actual Joining Date is filled → Application Workflow Status = Joined</div>
          <div>• Workflow is considered Closed/Completed when Pre-Onboarding Status = Completed</div>
        </CardContent>
      </Card>
    </div>
  )
}

export default PreOnboardingTab