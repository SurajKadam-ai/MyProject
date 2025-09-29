import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import {
  Gift,
  Download,
  FileText,
  ArrowLeft,
  Save,
  Send,
  CheckCircle,
  XCircle,
  Clock,
  Plus,
  Calendar,
  User,
  Briefcase,
  Eye,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Award,
  X
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const OfferTab = ({ application }) => {
  const navigate = useNavigate()

  // Generate unique offer ID
  const generateOfferId = () => {
    const timestamp = Date.now()
    const random = Math.floor(Math.random() * 1000)
    return `OFR-${timestamp.toString().slice(-6)}${random.toString().padStart(3, '0')}`
  }

  const [offerData, setOfferData] = useState({
    offerId: generateOfferId(),
    offerDate: new Date().toISOString().split('T')[0],
    expectedJoiningDate: '',
    offerStatus: 'draft',
    comments: '',
    isNewOffer: true
  })

  const [offerHistory, setOfferHistory] = useState([
    {
      id: 1,
      offerId: 'OFR-123456789',
      offerDate: '2025-09-20',
      expectedJoiningDate: '2025-10-15',
      offerStatus: 'sent',
      comments: 'Competitive package offered with signing bonus',
      createdBy: 'John Smith',
      createdAt: '2025-09-20T10:30:00Z',
      updatedAt: '2025-09-21T14:20:00Z'
    }
  ])

  const [isJobModalOpen, setIsJobModalOpen] = useState(false)
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false)
  const [isCreatingOffer, setIsCreatingOffer] = useState(false)
  const [isUpdatingOffer, setIsUpdatingOffer] = useState(false)

  // Quick Actions handlers
  const handleDownloadResume = () => {
    setIsResumeModalOpen(true)
  }

  const handleActualDownload = () => {
    if (application?.candidate?.resumeUrl) {
      // In real app, this would download the actual resume file
      const resumeUrl = application.candidate.resumeUrl
      window.open(resumeUrl, '_blank')
    } else {
      // Generate mock resume content for demo purposes
      const candidateName = `${application?.candidate?.firstName || 'Candidate'}_${application?.candidate?.lastName || 'Resume'}`
      generateMockResume(candidateName)
    }
  }

  const generateMockResume = (candidateName) => {
    // Create HTML content for PDF generation
    const resumeHTML = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>${candidateName}_Resume</title>
    <style>
        @page {
            margin: 0.5in;
            size: A4;
        }
        body {
            font-family: 'Arial', sans-serif;
            line-height: 1.4;
            color: #333;
            max-width: 8.5in;
            margin: 0 auto;
            background: white;
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 20px;
            margin-bottom: 25px;
        }
        .name {
            font-size: 28px;
            font-weight: bold;
            color: #1e40af;
            margin-bottom: 10px;
        }
        .contact-info {
            font-size: 14px;
            color: #666;
            margin-bottom: 5px;
        }
        .section {
            margin-bottom: 25px;
        }
        .section-title {
            font-size: 16px;
            font-weight: bold;
            color: #1e40af;
            text-transform: uppercase;
            border-bottom: 1px solid #e5e7eb;
            padding-bottom: 5px;
            margin-bottom: 15px;
        }
        .content {
            font-size: 13px;
            line-height: 1.5;
        }
        .skills {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        }
        .skill-tag {
            background: #dbeafe;
            color: #1e40af;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            display: inline-block;
        }
        .education-item {
            margin-bottom: 15px;
            border-left: 3px solid #2563eb;
            padding-left: 15px;
        }
        .education-degree {
            font-weight: bold;
            font-size: 14px;
        }
        .education-school {
            color: #666;
            font-style: italic;
        }
        .education-details {
            font-size: 12px;
            color: #888;
        }
        .application-details {
            background: #f8fafc;
            padding: 15px;
            border-radius: 8px;
            border: 1px solid #e2e8f0;
        }
        .detail-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
        }
        .detail-label {
            font-weight: bold;
            color: #475569;
        }
        .footer {
            text-align: center;
            font-size: 11px;
            color: #888;
            margin-top: 30px;
            padding-top: 15px;
            border-top: 1px solid #e5e7eb;
        }
        @media print {
            body { margin: 0; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="name">${application?.candidate?.firstName || 'Candidate'} ${application?.candidate?.lastName || 'Name'}</div>
        <div class="contact-info">${application?.candidate?.email || 'email@example.com'}</div>
        <div class="contact-info">${application?.candidate?.phone || '+1-XXX-XXX-XXXX'}</div>
        <div class="contact-info">${application?.candidate?.location || application?.candidate?.currentLocation || 'Location'}</div>
    </div>

    <div class="section">
        <div class="section-title">Professional Summary</div>
        <div class="content">
            ${application?.candidate?.experience || 'X'} years of professional experience in ${application?.candidate?.skills?.[0] || 'technology'} with expertise in modern development practices and technologies.
        </div>
    </div>

    <div class="section">
        <div class="section-title">Technical Skills</div>
        <div class="content">
            <div class="skills">
                ${(Array.isArray(application?.candidate?.skills)
                  ? application.candidate.skills
                  : (application?.candidate?.primarySkills || application?.candidate?.skills || 'Various technical skills').split(',').map(s => s.trim())
                ).map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
            </div>
        </div>
    </div>

    ${application?.candidate?.otherSkills ? `
    <div class="section">
        <div class="section-title">Additional Skills</div>
        <div class="content">
            <div class="skills">
                ${(typeof application.candidate.otherSkills === 'string'
                  ? application.candidate.otherSkills.split(',').map(s => s.trim())
                  : application.candidate.otherSkills || []
                ).map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
            </div>
        </div>
    </div>` : ''}

    <div class="section">
        <div class="section-title">Education</div>
        <div class="content">
            ${application?.candidate?.education && Array.isArray(application.candidate.education) && application.candidate.education.length > 0
              ? application.candidate.education.map(edu => `
                <div class="education-item">
                    <div class="education-degree">${edu.degree} in ${edu.fieldOfStudy}</div>
                    <div class="education-school">${edu.institution}</div>
                    <div class="education-details">
                        ${edu.graduationDate ? `Graduated: ${new Date(edu.graduationDate).getFullYear()}` : ''}
                        ${edu.gpa ? ` • GPA: ${edu.gpa}` : ''}
                    </div>
                </div>
              `).join('')
              : '<div>Education details not provided</div>'
            }
        </div>
    </div>

    <div class="section">
        <div class="section-title">Application Information</div>
        <div class="content">
            <div class="application-details">
                <div class="detail-row">
                    <span class="detail-label">Position Applied:</span>
                    <span>${application?.job?.title || 'N/A'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Application Date:</span>
                    <span>${application?.appliedDate ? new Date(application.appliedDate).toLocaleDateString() : 'N/A'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Expected Salary:</span>
                    <span>$${application?.candidate?.expectedSalary ? Number(application.candidate.expectedSalary).toLocaleString() : 'N/A'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Notice Period:</span>
                    <span>${application?.candidate?.noticePeriod || 'N/A'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Source:</span>
                    <span>${application?.source || application?.candidate?.source || 'N/A'}</span>
                </div>
            </div>
        </div>
    </div>

    <div class="footer">
        <div>This is a generated resume for demonstration purposes.</div>
        <div>Generated on ${new Date().toLocaleDateString()} for ${application?.job?.title || 'Position'}</div>
    </div>
</body>
</html>
    `.trim()

    // Create and download PDF using print functionality
    const printWindow = window.open('', '_blank')
    printWindow.document.write(resumeHTML)
    printWindow.document.close()

    // Wait for content to load, then trigger print dialog
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.document.title = `${candidateName}_Resume`
        printWindow.print()
        printWindow.close()
      }, 500)
    }

    console.log(`Mock resume PDF generated for: ${candidateName}`)
  }

  const handleViewJobDescription = () => {
    setIsJobModalOpen(true)
  }

  const handleBackToApplicationList = () => {
    navigate('/applications')
  }

  // Update form field
  const updateField = (field, value) => {
    setOfferData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Create new offer record
  const handleCreateOffer = async () => {
    if (!offerData.offerDate || !offerData.offerStatus) {
      alert('Please fill in Offer Date and Offer Status before creating offer.')
      return
    }

    setIsCreatingOffer(true)

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      const newOffer = {
        ...offerData,
        id: Date.now(),
        createdBy: 'Current User', // In real app, get from auth
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      setOfferHistory(prev => [...prev, newOffer])
      console.log('Creating offer:', newOffer)

      // Show success message
      alert(`✅ Offer Record Created Successfully!\n\nOffer ID: ${newOffer.offerId}\nStatus: ${newOffer.offerStatus}\nDate: ${new Date(newOffer.offerDate).toLocaleDateString()}\n\nThe offer has been added to the offer history.`)

      // Reset form for new offer
      setOfferData({
        offerId: generateOfferId(),
        offerDate: new Date().toISOString().split('T')[0],
        expectedJoiningDate: '',
        offerStatus: 'draft',
        comments: '',
        isNewOffer: true
      })

      // In real app: API call to create offer and update application stage to "offered"
    } catch (error) {
      console.error('Error creating offer:', error)
      alert('❌ Error creating offer record. Please try again.')
    } finally {
      setIsCreatingOffer(false)
    }
  }

  // Update existing offer status
  const handleUpdateOfferStatus = async () => {
    if (offerHistory.length === 0) {
      alert('⚠️ No offer records found to update. Please create an offer first.')
      return
    }

    if (!offerData.offerStatus) {
      alert('⚠️ Please select an offer status before updating.')
      return
    }

    setIsUpdatingOffer(true)

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800))
      // Update the latest offer in the history
      const updatedHistory = offerHistory.map((offer, index) => {
        if (index === offerHistory.length - 1) { // Update the latest offer
          return {
            ...offer,
            offerStatus: offerData.offerStatus,
            expectedJoiningDate: offerData.expectedJoiningDate || offer.expectedJoiningDate,
            comments: offerData.comments || offer.comments,
            updatedAt: new Date().toISOString()
          }
        }
        return offer
      })

      setOfferHistory(updatedHistory)
      console.log('Updating offer status:', offerData)

      // Show success message
      const latestOffer = updatedHistory[updatedHistory.length - 1]
      alert(`✅ Offer Status Updated Successfully!\n\nOffer ID: ${latestOffer.offerId}\nNew Status: ${latestOffer.offerStatus}\nUpdated: ${new Date(latestOffer.updatedAt).toLocaleString()}\n\nThe offer history has been updated.`)

      // Reset form
      setOfferData({
        offerId: generateOfferId(),
        offerDate: new Date().toISOString().split('T')[0],
        expectedJoiningDate: '',
        offerStatus: 'draft',
        comments: '',
        isNewOffer: true
      })

      // In real app: API call to update offer status
    } catch (error) {
      console.error('Error updating offer status:', error)
      alert('❌ Error updating offer status. Please try again.')
    } finally {
      setIsUpdatingOffer(false)
    }
  }

  // Move to onboarding
  const handleMoveToOnboarding = () => {
    console.log('Moving to onboarding phase')
    // In real app: Update application stage to onboarding
  }

  // Close application
  const handleCloseApplication = () => {
    if (confirm('Are you sure you want to close this application? This action cannot be undone.')) {
      console.log('Closing application')
      // In real app: Update application status to closed/rejected
    }
  }

  // Get status badge
  const getStatusBadge = (status) => {
    const colors = {
      'draft': 'bg-gray-100 text-gray-800',
      'sent': 'bg-blue-100 text-blue-800',
      'accepted': 'bg-green-100 text-green-800',
      'rejected': 'bg-red-100 text-red-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const latestOffer = offerHistory[offerHistory.length - 1]
  const canMoveToOnboarding = latestOffer?.offerStatus === 'accepted'
  const canCloseApplication = latestOffer?.offerStatus === 'rejected'

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <Card className="border-l-4 border-l-purple-500">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-purple-600" />
              Quick Actions
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
              onClick={handleDownloadResume}
            >
              <Download className="h-4 w-4" />
              Download Resume
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
              onClick={handleViewJobDescription}
            >
              <FileText className="h-4 w-4" />
              View Job Description
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
              onClick={handleBackToApplicationList}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Application List
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Current Stage Status */}
      <Card className="border-l-4 border-l-indigo-500">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="font-medium text-sm text-muted-foreground">Current Stage</div>
              <div className="text-lg font-semibold">Offer</div>
            </div>
            <div>
              <div className="font-medium text-sm text-muted-foreground">Application Status</div>
              <Badge className="bg-purple-100 text-purple-800">
                Offer in Progress
              </Badge>
            </div>
            <div>
              <div className="font-medium text-sm text-muted-foreground">Latest Offer Status</div>
              {latestOffer && (
                <Badge className={getStatusBadge(latestOffer.offerStatus)}>
                  {latestOffer.offerStatus.charAt(0).toUpperCase() + latestOffer.offerStatus.slice(1)}
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Offer Tracking Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-blue-600" />
            Create New Offer Record
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Offer ID */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Offer ID <span className="text-red-500">*</span>
              </label>
              <Input
                value={offerData.offerId}
                readOnly
                className="bg-gray-50"
                placeholder="Auto-generated"
              />
              <p className="text-xs text-muted-foreground mt-1">Auto-generated, unique identifier</p>
            </div>

            {/* Offer Date */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Offer Date <span className="text-red-500">*</span>
              </label>
              <Input
                type="date"
                value={offerData.offerDate}
                onChange={(e) => updateField('offerDate', e.target.value)}
                required
              />
            </div>

            {/* Expected Joining Date */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Expected Joining Date
              </label>
              <Input
                type="date"
                value={offerData.expectedJoiningDate}
                onChange={(e) => updateField('expectedJoiningDate', e.target.value)}
              />
            </div>

            {/* Offer Status */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Offer Status <span className="text-red-500">*</span>
              </label>
              <Select
                value={offerData.offerStatus}
                onValueChange={(value) => updateField('offerStatus', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select offer status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Draft
                    </div>
                  </SelectItem>
                  <SelectItem value="sent">
                    <div className="flex items-center gap-2">
                      <Send className="h-4 w-4" />
                      Sent
                    </div>
                  </SelectItem>
                  <SelectItem value="accepted">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4" />
                      Accepted
                    </div>
                  </SelectItem>
                  <SelectItem value="rejected">
                    <div className="flex items-center gap-2">
                      <XCircle className="h-4 w-4" />
                      Rejected
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Comments */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Recruiter Comments & Notes
            </label>
            <Textarea
              placeholder="Add detailed comments about the offer, negotiations, candidate feedback..."
              value={offerData.comments}
              onChange={(e) => updateField('comments', e.target.value)}
              rows={4}
              className="resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2 pt-4 border-t">
            <Button
              onClick={handleCreateOffer}
              disabled={!offerData.offerDate || !offerData.offerStatus || isCreatingOffer}
              className="flex items-center gap-2"
            >
              {isCreatingOffer ? (
                <>
                  <Clock className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Create Offer Record
                </>
              )}
            </Button>

            <Button
              variant="outline"
              onClick={handleUpdateOfferStatus}
              disabled={!offerData.offerStatus || offerHistory.length === 0 || isUpdatingOffer}
              className="flex items-center gap-2"
            >
              {isUpdatingOffer ? (
                <>
                  <Clock className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Update Offer Status
                </>
              )}
            </Button>

            {canMoveToOnboarding && (
              <Button
                onClick={handleMoveToOnboarding}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="h-4 w-4" />
                Move to Onboarding
              </Button>
            )}

            {canCloseApplication && (
              <Button
                variant="destructive"
                onClick={handleCloseApplication}
                className="flex items-center gap-2"
              >
                <XCircle className="h-4 w-4" />
                Close Application
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Offer History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-gray-600" />
            Offer History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {offerHistory.map((offer) => (
              <div key={offer.id} className="border rounded-lg p-4 bg-gray-50">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <div className="font-medium text-sm text-muted-foreground">Offer ID</div>
                    <div className="font-semibold">{offer.offerId}</div>
                  </div>
                  <div>
                    <div className="font-medium text-sm text-muted-foreground">Offer Date</div>
                    <div>{new Date(offer.offerDate).toLocaleDateString()}</div>
                  </div>
                  <div>
                    <div className="font-medium text-sm text-muted-foreground">Status</div>
                    <Badge className={getStatusBadge(offer.offerStatus)}>
                      {offer.offerStatus.charAt(0).toUpperCase() + offer.offerStatus.slice(1)}
                    </Badge>
                  </div>
                  <div>
                    <div className="font-medium text-sm text-muted-foreground">Expected Joining</div>
                    <div>
                      {offer.expectedJoiningDate
                        ? new Date(offer.expectedJoiningDate).toLocaleDateString()
                        : 'Not specified'
                      }
                    </div>
                  </div>
                </div>
                {offer.comments && (
                  <div className="mt-3 pt-3 border-t">
                    <div className="font-medium text-sm text-muted-foreground">Comments</div>
                    <div className="text-sm">{offer.comments}</div>
                  </div>
                )}
                <div className="mt-2 text-xs text-muted-foreground">
                  Created by {offer.createdBy} on {new Date(offer.createdAt).toLocaleString()}
                  {offer.updatedAt !== offer.createdAt && (
                    <span> • Updated {new Date(offer.updatedAt).toLocaleString()}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Business Rules Info */}
      <Card className="border-l-4 border-l-yellow-500">
        <CardHeader>
          <CardTitle className="text-sm">Business Rules</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          <div>• Only recruiters can create and update offers</div>
          <div>• Actual offer letters are managed offline</div>
          <div>• Application stage auto-updates: Offered → Accepted → Rejected</div>
          <div>• Move to Onboarding is only available when offer status = Accepted</div>
          <div>• Close Application is only available when offer status = Rejected</div>
        </CardContent>
      </Card>

      {/* Job Description Modal */}
      <Dialog open={isJobModalOpen} onOpenChange={setIsJobModalOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Job Description
              </DialogTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsJobModalOpen(false)}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <DialogDescription>
              Complete job details and requirements for this position
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Job Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Position Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div>
                    <span className="font-medium text-sm">Job Title:</span>
                    <div className="text-lg font-semibold">{application?.job?.title || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="font-medium text-sm">Department:</span>
                    <div>{application?.job?.department || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="font-medium text-sm">Location:</span>
                    <div>{application?.job?.location || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="font-medium text-sm">Job Type:</span>
                    <div>{application?.job?.type || application?.job?.jobType || 'N/A'}</div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Requirements</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div>
                    <span className="font-medium text-sm">Experience Level:</span>
                    <div>{application?.job?.experienceLevel || application?.job?.experienceRequired || 'N/A'} years</div>
                  </div>
                  <div>
                    <span className="font-medium text-sm">Employment Category:</span>
                    <div>{application?.job?.employmentCategory || 'Full-time'}</div>
                  </div>
                  <div>
                    <span className="font-medium text-sm">Priority:</span>
                    <Badge className={
                      application?.job?.priority === 'High' ? 'bg-red-100 text-red-800' :
                      application?.job?.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }>
                      {application?.job?.priority || 'Medium'}
                    </Badge>
                  </div>
                  <div>
                    <span className="font-medium text-sm">Positions Available:</span>
                    <div>{application?.job?.numberOfPositions || 1}</div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Salary Information */}
            {(application?.job?.salaryMin || application?.job?.salaryMax) && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Compensation</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <div>
                      <span className="font-medium text-sm">Salary Range:</span>
                      <div className="text-lg font-semibold">
                        ${application?.job?.salaryMin ? Number(application.job.salaryMin).toLocaleString() : 'N/A'} - ${application?.job?.salaryMax ? Number(application.job.salaryMax).toLocaleString() : 'N/A'}
                      </div>
                    </div>
                    {application?.job?.expectedJoiningDate && (
                      <div>
                        <span className="font-medium text-sm">Expected Joining Date:</span>
                        <div>{new Date(application.job.expectedJoiningDate).toLocaleDateString()}</div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Job Description */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Job Description</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  <p className="whitespace-pre-wrap">
                    {application?.job?.jobDescription || application?.job?.description || 'No description available.'}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Required Skills */}
            {application?.job?.requiredSkills && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Required Skills</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {(typeof application.job.requiredSkills === 'string'
                      ? application.job.requiredSkills.split(',').map(skill => skill.trim())
                      : application.job.requiredSkills
                    ).map((skill, index) => (
                      <Badge key={index} variant="outline" className="text-sm">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Additional Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {application?.job?.projectClientName && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Project Information</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div>
                      <span className="font-medium text-sm">Project/Client:</span>
                      <div>{application.job.projectClientName}</div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {application?.job?.recommendedInterviewPanel && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Interview Panel</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div>
                      <span className="font-medium text-sm">Recommended Panel:</span>
                      <div>{application.job.recommendedInterviewPanel}</div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Comments */}
            {application?.job?.comments && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Additional Comments</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {application.job.comments}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Requisition Details */}
            <Card className="bg-gray-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Requisition Information</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="font-medium">Requisition ID:</span>
                    <div>{application?.jobId || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="font-medium">Status:</span>
                    <Badge className="bg-green-100 text-green-800">
                      {application?.job?.requisitionStatus || 'Active'}
                    </Badge>
                  </div>
                  {application?.job?.requisitionDate && (
                    <div>
                      <span className="font-medium">Requisition Date:</span>
                      <div>{new Date(application.job.requisitionDate).toLocaleDateString()}</div>
                    </div>
                  )}
                  {application?.job?.lastUpdatedDate && (
                    <div>
                      <span className="font-medium">Last Updated:</span>
                      <div>{new Date(application.job.lastUpdatedDate).toLocaleDateString()}</div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-end pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => setIsJobModalOpen(false)}
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Resume Viewer Modal */}
      <Dialog open={isResumeModalOpen} onOpenChange={setIsResumeModalOpen}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Resume - {application?.candidate?.firstName} {application?.candidate?.lastName}
              </DialogTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsResumeModalOpen(false)}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <DialogDescription>
              Complete candidate profile and resume information
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Candidate Header */}
            <Card className="border-l-4 border-l-blue-500">
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-2xl font-bold">
                        {application?.candidate?.firstName} {application?.candidate?.lastName}
                      </h3>
                      <p className="text-muted-foreground">
                        {application?.candidate?.currentPosition || 'Professional'}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span>{application?.candidate?.email || 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span>{application?.candidate?.phone || 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>{application?.candidate?.location || application?.candidate?.currentLocation || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <span className="font-medium text-sm text-muted-foreground">Total Experience</span>
                      <div className="text-lg font-semibold">
                        {application?.candidate?.experience || application?.candidate?.totalExperience || 'N/A'} years
                      </div>
                    </div>

                    <div>
                      <span className="font-medium text-sm text-muted-foreground">Expected Salary</span>
                      <div className="text-lg font-semibold">
                        ${application?.candidate?.expectedSalary ? Number(application.candidate.expectedSalary).toLocaleString() : 'N/A'}
                      </div>
                    </div>

                    <div>
                      <span className="font-medium text-sm text-muted-foreground">Notice Period</span>
                      <div className="font-semibold">
                        {application?.candidate?.noticePeriod || 'N/A'}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Skills Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Primary Skills */}
              {(application?.candidate?.skills || application?.candidate?.primarySkills) && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Award className="h-4 w-4" />
                      Primary Skills
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {(Array.isArray(application.candidate.skills)
                        ? application.candidate.skills
                        : (application.candidate.primarySkills || application.candidate.skills || '').split(',').map(skill => skill.trim())
                      ).filter(skill => skill).map((skill, index) => (
                        <Badge key={index} className="bg-blue-100 text-blue-800">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Other Skills */}
              {application?.candidate?.otherSkills && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Award className="h-4 w-4" />
                      Additional Skills
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {(typeof application.candidate.otherSkills === 'string'
                        ? application.candidate.otherSkills.split(',').map(skill => skill.trim())
                        : application.candidate.otherSkills
                      ).filter(skill => skill).map((skill, index) => (
                        <Badge key={index} variant="outline" className="text-sm">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Education */}
            {application?.candidate?.education && Array.isArray(application.candidate.education) && application.candidate.education.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" />
                    Education
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {application.candidate.education.map((edu, index) => (
                      <div key={index} className="border-l-2 border-gray-200 pl-4">
                        <div className="font-semibold">
                          {edu.degree} in {edu.fieldOfStudy}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {edu.institution}
                        </div>
                        <div className="text-sm">
                          {edu.graduationDate && `Graduated: ${new Date(edu.graduationDate).getFullYear()}`}
                          {edu.gpa && ` • GPA: ${edu.gpa}`}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Application Information */}
            <Card className="bg-gray-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Application Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Source:</span>
                    <div>{application?.source || application?.candidate?.source || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="font-medium">Application Status:</span>
                    <div>
                      <Badge className="bg-blue-100 text-blue-800">
                        {application?.status || 'N/A'}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <span className="font-medium">Applied Date:</span>
                    <div>
                      {application?.appliedDate
                        ? new Date(application.appliedDate).toLocaleDateString()
                        : application?.createdAt
                        ? new Date(application.createdAt).toLocaleDateString()
                        : 'N/A'
                      }
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Professional Links */}
            {(application?.candidate?.linkedinUrl || application?.candidate?.portfolioUrl) && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Professional Links</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {application.candidate.linkedinUrl && (
                      <div>
                        <span className="font-medium text-sm">LinkedIn:</span>
                        <a
                          href={application.candidate.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-2 text-blue-600 hover:underline"
                        >
                          {application.candidate.linkedinUrl}
                        </a>
                      </div>
                    )}
                    {application.candidate.portfolioUrl && (
                      <div>
                        <span className="font-medium text-sm">Portfolio:</span>
                        <a
                          href={application.candidate.portfolioUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-2 text-blue-600 hover:underline"
                        >
                          {application.candidate.portfolioUrl}
                        </a>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Notes */}
            {application?.candidate?.notes && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Additional Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm whitespace-pre-wrap">
                    {application.candidate.notes}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Resume File Information */}
            <Card className="border-l-4 border-l-green-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Resume File
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">
                      {application?.candidate?.firstName}_{application?.candidate?.lastName}_Resume.pdf
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {application?.candidate?.resumeUrl
                        ? 'Original resume file available'
                        : 'Professional PDF resume will be generated'
                      }
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {application?.candidate?.resumeUrl && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(application.candidate.resumeUrl, '_blank')}
                        className="flex items-center gap-2"
                      >
                        <Eye className="h-4 w-4" />
                        View Original
                      </Button>
                    )}
                    <Button
                      size="sm"
                      onClick={handleActualDownload}
                      className="flex items-center gap-2"
                    >
                      <Download className="h-4 w-4" />
                      {application?.candidate?.resumeUrl ? 'Download Original' : 'Generate PDF'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-between items-center pt-4 border-t">
            <div className="text-sm text-muted-foreground">
              Last updated: {application?.candidate?.updatedAt
                ? new Date(application.candidate.updatedAt).toLocaleString()
                : 'N/A'
              }
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleActualDownload}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                {application?.candidate?.resumeUrl ? 'Download Original Resume' : 'Generate PDF Resume'}
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsResumeModalOpen(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default OfferTab