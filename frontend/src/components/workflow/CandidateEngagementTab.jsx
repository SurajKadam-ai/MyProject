import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import {
  Users,
  Plus,
  Edit,
  SquarePen,
  Trash2,
  Phone,
  Mail,
  MessageSquare,
  UserPlus,
  Clock,
  Calendar,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertCircle
} from 'lucide-react'

const CandidateEngagementTab = ({ application }) => {
  const [engagements, setEngagements] = useState([
    {
      id: 1,
      contactDate: '2025-09-21T10:00:00Z',
      mode: 'call',
      outcome: 'positive',
      nextFollowupDate: '2025-09-25',
      recruiterNotes: 'Candidate confirmed interest in the role and asked about benefits package',
      createdBy: 'John Smith',
      createdAt: '2025-09-21T10:05:00Z'
    },
    {
      id: 2,
      contactDate: '2025-09-25T14:30:00Z',
      mode: 'email',
      outcome: 'neutral',
      nextFollowupDate: '2025-10-05',
      recruiterNotes: 'Sent detailed benefits information. Candidate mentioned they need to discuss with spouse',
      createdBy: 'John Smith',
      createdAt: '2025-09-25T14:35:00Z'
    }
  ])

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingEngagement, setEditingEngagement] = useState(null)
  const [formData, setFormData] = useState({
    contactDate: '',
    contactTime: '',
    mode: '',
    outcome: '',
    nextFollowupDate: '',
    recruiterNotes: ''
  })

  // Reset form
  const resetForm = () => {
    setFormData({
      contactDate: new Date().toISOString().split('T')[0],
      contactTime: new Date().toTimeString().slice(0, 5),
      mode: '',
      outcome: '',
      nextFollowupDate: '',
      recruiterNotes: ''
    })
    setEditingEngagement(null)
  }

  // Open dialog for new engagement
  const handleAddEngagement = () => {
    resetForm()
    setIsDialogOpen(true)
  }

  // Open dialog for editing
  const handleEditEngagement = (engagement) => {
    const contactDateTime = new Date(engagement.contactDate)
    setFormData({
      contactDate: contactDateTime.toISOString().split('T')[0],
      contactTime: contactDateTime.toTimeString().slice(0, 5),
      mode: engagement.mode,
      outcome: engagement.outcome,
      nextFollowupDate: engagement.nextFollowupDate || '',
      recruiterNotes: engagement.recruiterNotes || ''
    })
    setEditingEngagement(engagement)
    setIsDialogOpen(true)
  }

  // Save engagement
  const handleSaveEngagement = () => {
    if (!formData.contactDate || !formData.contactTime || !formData.mode || !formData.outcome) {
      alert('Please fill in all required fields: Contact Date/Time, Mode, and Outcome.')
      return
    }

    const contactDateTime = new Date(`${formData.contactDate}T${formData.contactTime}:00Z`)

    const engagementData = {
      contactDate: contactDateTime.toISOString(),
      mode: formData.mode,
      outcome: formData.outcome,
      nextFollowupDate: formData.nextFollowupDate || null,
      recruiterNotes: formData.recruiterNotes,
      createdBy: 'Current User', // In real app, get from auth
      createdAt: new Date().toISOString()
    }

    if (editingEngagement) {
      // Update existing engagement
      setEngagements(prev => prev.map(eng =>
        eng.id === editingEngagement.id
          ? { ...eng, ...engagementData, updatedAt: new Date().toISOString() }
          : eng
      ))
    } else {
      // Add new engagement
      const newEngagement = {
        id: Date.now(),
        ...engagementData
      }
      setEngagements(prev => [...prev, newEngagement])
    }

    setIsDialogOpen(false)
    resetForm()
  }

  // Delete engagement
  const handleDeleteEngagement = (id) => {
    if (confirm('Are you sure you want to delete this engagement log?')) {
      setEngagements(prev => prev.filter(eng => eng.id !== id))
    }
  }

  // Update form field
  const updateField = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Get mode icon
  const getModeIcon = (mode) => {
    const icons = {
      'call': Phone,
      'email': Mail,
      'sms': MessageSquare,
      'in-person': UserPlus,
      'other': Users
    }
    return icons[mode] || Users
  }

  // Get outcome badge
  const getOutcomeBadge = (outcome) => {
    const colors = {
      'positive': 'bg-green-100 text-green-800',
      'neutral': 'bg-yellow-100 text-yellow-800',
      'negative': 'bg-red-100 text-red-800',
      'follow-up': 'bg-blue-100 text-blue-800'
    }
    return colors[outcome] || 'bg-gray-100 text-gray-800'
  }

  // Get outcome icon
  const getOutcomeIcon = (outcome) => {
    const icons = {
      'positive': TrendingUp,
      'neutral': Minus,
      'negative': TrendingDown,
      'follow-up': Clock
    }
    return icons[outcome] || AlertCircle
  }

  // Calculate engagement stats
  const totalEngagements = engagements.length
  const positiveEngagements = engagements.filter(e => e.outcome === 'positive').length
  const pendingFollowups = engagements.filter(e =>
    e.nextFollowupDate && new Date(e.nextFollowupDate) >= new Date()
  ).length

  // Sort engagements by date (newest first)
  const sortedEngagements = [...engagements].sort((a, b) =>
    new Date(b.contactDate) - new Date(a.contactDate)
  )

  return (
    <div className="space-y-6">
      {/* Engagement Summary */}
      <Card className="border-l-4 border-l-blue-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            Engagement Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{totalEngagements}</div>
              <div className="text-sm text-muted-foreground">Total Contacts</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{positiveEngagements}</div>
              <div className="text-sm text-muted-foreground">Positive Outcomes</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{pendingFollowups}</div>
              <div className="text-sm text-muted-foreground">Pending Follow-ups</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add Engagement Button */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">Engagement Timeline</h3>
              <p className="text-muted-foreground">Track all candidate communications and follow-ups</p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={handleAddEngagement} className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add Engagement
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {editingEngagement ? 'Edit Engagement' : 'Add New Engagement'}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  {/* Contact Date & Time */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Contact Date <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="date"
                        value={formData.contactDate}
                        onChange={(e) => updateField('contactDate', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Contact Time <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="time"
                        value={formData.contactTime}
                        onChange={(e) => updateField('contactTime', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  {/* Mode of Contact */}
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Mode of Contact <span className="text-red-500">*</span>
                    </label>
                    <Select
                      value={formData.mode}
                      onValueChange={(value) => updateField('mode', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select contact mode" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="call">
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4" />
                            Call
                          </div>
                        </SelectItem>
                        <SelectItem value="email">
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            Email
                          </div>
                        </SelectItem>
                        <SelectItem value="sms">
                          <div className="flex items-center gap-2">
                            <MessageSquare className="h-4 w-4" />
                            SMS
                          </div>
                        </SelectItem>
                        <SelectItem value="in-person">
                          <div className="flex items-center gap-2">
                            <UserPlus className="h-4 w-4" />
                            In-Person
                          </div>
                        </SelectItem>
                        <SelectItem value="other">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            Other
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Outcome */}
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Outcome <span className="text-red-500">*</span>
                    </label>
                    <Select
                      value={formData.outcome}
                      onValueChange={(value) => updateField('outcome', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select outcome" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="positive">
                          <div className="flex items-center gap-2">
                            <TrendingUp className="h-4 w-4 text-green-600" />
                            Positive
                          </div>
                        </SelectItem>
                        <SelectItem value="neutral">
                          <div className="flex items-center gap-2">
                            <Minus className="h-4 w-4 text-yellow-600" />
                            Neutral
                          </div>
                        </SelectItem>
                        <SelectItem value="negative">
                          <div className="flex items-center gap-2">
                            <TrendingDown className="h-4 w-4 text-red-600" />
                            Negative
                          </div>
                        </SelectItem>
                        <SelectItem value="follow-up">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-blue-600" />
                            Follow-up Required
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Next Follow-up Date */}
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Next Follow-up Date
                    </label>
                    <Input
                      type="date"
                      value={formData.nextFollowupDate}
                      onChange={(e) => updateField('nextFollowupDate', e.target.value)}
                    />
                  </div>

                  {/* Recruiter Notes */}
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Recruiter Notes
                    </label>
                    <Textarea
                      placeholder="Add detailed notes about the engagement..."
                      value={formData.recruiterNotes}
                      onChange={(e) => updateField('recruiterNotes', e.target.value)}
                      rows={3}
                      className="resize-none"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-4">
                    <Button onClick={handleSaveEngagement} className="flex-1">
                      {editingEngagement ? 'Update' : 'Save'} Engagement
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setIsDialogOpen(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Engagement Timeline Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-gray-600" />
            Engagement Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          {sortedEngagements.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No engagement logs yet. Add your first engagement to start tracking.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-2 text-left">Date & Time</th>
                    <th className="border border-gray-200 px-4 py-2 text-left">Mode</th>
                    <th className="border border-gray-200 px-4 py-2 text-left">Outcome</th>
                    <th className="border border-gray-200 px-4 py-2 text-left">Notes</th>
                    <th className="border border-gray-200 px-4 py-2 text-left">Next Follow-up</th>
                    <th className="border border-gray-200 px-4 py-2 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedEngagements.map((engagement) => {
                    const ModeIcon = getModeIcon(engagement.mode)
                    const OutcomeIcon = getOutcomeIcon(engagement.outcome)

                    return (
                      <tr key={engagement.id} className="hover:bg-gray-50">
                        <td className="border border-gray-200 px-4 py-2">
                          <div className="text-sm">
                            {new Date(engagement.contactDate).toLocaleDateString()}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(engagement.contactDate).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        </td>
                        <td className="border border-gray-200 px-4 py-2">
                          <div className="flex items-center gap-2">
                            <ModeIcon className="h-4 w-4" />
                            <span className="capitalize">{engagement.mode}</span>
                          </div>
                        </td>
                        <td className="border border-gray-200 px-4 py-2">
                          <Badge className={getOutcomeBadge(engagement.outcome)}>
                            <OutcomeIcon className="h-3 w-3 mr-1" />
                            {engagement.outcome.charAt(0).toUpperCase() + engagement.outcome.slice(1)}
                          </Badge>
                        </td>
                        <td className="border border-gray-200 px-4 py-2">
                          <div className="max-w-xs truncate text-sm">
                            {engagement.recruiterNotes || '—'}
                          </div>
                        </td>
                        <td className="border border-gray-200 px-4 py-2">
                          {engagement.nextFollowupDate ? (
                            <div className="text-sm">
                              {new Date(engagement.nextFollowupDate).toLocaleDateString()}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="border border-gray-200 px-4 py-2">
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditEngagement(engagement)}
                              className="h-8 w-8 p-0 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                            >
                              <SquarePen className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteEngagement(engagement.id)}
                              className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Business Rules */}
      <Card className="border-l-4 border-l-yellow-500">
        <CardHeader>
          <CardTitle className="text-sm">Business Rules</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          <div>• At least 1 engagement log is required before marking Offer as Accepted</div>
          <div>• Engagement logs appear in the Application Timeline (Overview Tab)</div>
          <div>• Engagement count is shown at the top (e.g., "{totalEngagements} contacts made since offer")</div>
          <div>• All engagement logs are tracked chronologically with full audit trail</div>
        </CardContent>
      </Card>
    </div>
  )
}

export default CandidateEngagementTab