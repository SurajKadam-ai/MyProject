import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import {
  UserCheck,
  Calendar,
  Mail,
  FileText,
  Star,
  MessageSquare,
  Clock,
  UserPlus,
  Download,
  Upload,
  Phone,
  Video,
  Flag,
  AlertCircle,
  CheckCircle,
  XCircle,
  ArrowRight,
  Zap
} from 'lucide-react'

const QuickActions = ({ application, onStatusUpdate, onAddNote, onSetRating }) => {
  const [selectedAction, setSelectedAction] = useState(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [actionData, setActionData] = useState({
    status: '',
    note: '',
    rating: 0,
    rejectionReason: '',
    interviewType: '',
    scheduledDate: '',
    priority: 'medium'
  })

  const statusFlow = {
    'applied': ['screening', 'interviewed', 'rejected'],
    'screening': ['interviewed', 'assessment', 'rejected'],
    'interviewed': ['assessment', 'offer', 'rejected'],
    'assessment': ['offer', 'final-interview', 'rejected'],
    'offer': ['hired', 'rejected'],
    'hired': [],
    'rejected': [],
    'withdrawn': []
  }

  const priorityColors = {
    'low': 'bg-green-100 text-green-800',
    'medium': 'bg-yellow-100 text-yellow-800',
    'high': 'bg-red-100 text-red-800'
  }

  const quickActionButtons = [
    {
      id: 'advance-status',
      label: 'Advance Status',
      icon: ArrowRight,
      variant: 'default',
      disabled: statusFlow[application.status]?.length === 0,
      description: 'Move to next stage in hiring process'
    },
    {
      id: 'schedule-interview',
      label: 'Schedule Interview',
      icon: Calendar,
      variant: 'outline',
      disabled: false,
      description: 'Schedule phone or video interview'
    },
    {
      id: 'send-email',
      label: 'Send Email',
      icon: Mail,
      variant: 'outline',
      disabled: false,
      description: 'Send update or request information'
    },
    {
      id: 'add-note',
      label: 'Quick Note',
      icon: MessageSquare,
      variant: 'outline',
      disabled: false,
      description: 'Add evaluation or feedback note'
    },
    {
      id: 'rate-candidate',
      label: 'Rate',
      icon: Star,
      variant: 'outline',
      disabled: false,
      description: 'Set overall candidate rating'
    },
    {
      id: 'reject',
      label: 'Reject',
      icon: XCircle,
      variant: 'destructive',
      disabled: ['rejected', 'hired'].includes(application.status),
      description: 'Reject application with reason'
    }
  ]

  const handleActionClick = (actionId) => {
    setSelectedAction(actionId)
    setIsDialogOpen(true)

    // Reset action data
    setActionData({
      status: '',
      note: '',
      rating: 0,
      rejectionReason: '',
      interviewType: '',
      scheduledDate: '',
      priority: 'medium'
    })
  }

  const handleActionSubmit = async () => {
    try {
      switch (selectedAction) {
        case 'advance-status':
          if (actionData.status) {
            await onStatusUpdate(actionData.status, actionData.note)
          }
          break
        case 'reject':
          await onStatusUpdate('rejected', actionData.rejectionReason)
          break
        case 'add-note':
          if (actionData.note) {
            await onAddNote(actionData.note, false)
          }
          break
        case 'rate-candidate':
          if (actionData.rating > 0) {
            await onSetRating(actionData.rating)
          }
          break
        case 'schedule-interview':
          // This would integrate with calendar/interview scheduling
          console.log('Schedule interview:', actionData)
          break
        case 'send-email':
          // This would integrate with email service
          console.log('Send email:', actionData)
          break
      }

      setIsDialogOpen(false)
      setSelectedAction(null)
    } catch (error) {
      console.error('Action failed:', error)
    }
  }

  const renderActionDialog = () => {
    switch (selectedAction) {
      case 'advance-status':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Next Status</label>
              <Select value={actionData.status} onValueChange={(value) => setActionData({...actionData, status: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select next status" />
                </SelectTrigger>
                <SelectContent>
                  {statusFlow[application.status]?.map(status => (
                    <SelectItem key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Note (Optional)</label>
              <Textarea
                placeholder="Add a note about this status change..."
                value={actionData.note}
                onChange={(e) => setActionData({...actionData, note: e.target.value})}
                rows={3}
              />
            </div>
          </div>
        )

      case 'reject':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Rejection Reason</label>
              <Select value={actionData.rejectionReason} onValueChange={(value) => setActionData({...actionData, rejectionReason: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select rejection reason" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Skills not matching requirements">Skills not matching requirements</SelectItem>
                  <SelectItem value="Experience level insufficient">Experience level insufficient</SelectItem>
                  <SelectItem value="Cultural fit concerns">Cultural fit concerns</SelectItem>
                  <SelectItem value="Salary expectations mismatch">Salary expectations mismatch</SelectItem>
                  <SelectItem value="Position filled by another candidate">Position filled by another candidate</SelectItem>
                  <SelectItem value="Interview performance">Interview performance</SelectItem>
                  <SelectItem value="Background check issues">Background check issues</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {actionData.rejectionReason === 'Other' && (
              <div>
                <label className="block text-sm font-medium mb-2">Custom Reason</label>
                <Textarea
                  placeholder="Please specify the reason..."
                  value={actionData.note}
                  onChange={(e) => setActionData({...actionData, note: e.target.value})}
                  rows={3}
                />
              </div>
            )}
          </div>
        )

      case 'schedule-interview':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Interview Type</label>
              <Select value={actionData.interviewType} onValueChange={(value) => setActionData({...actionData, interviewType: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select interview type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="phone">Phone Screen</SelectItem>
                  <SelectItem value="video">Video Interview</SelectItem>
                  <SelectItem value="technical">Technical Interview</SelectItem>
                  <SelectItem value="final">Final Interview</SelectItem>
                  <SelectItem value="panel">Panel Interview</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Preferred Date & Time</label>
              <Input
                type="datetime-local"
                value={actionData.scheduledDate}
                onChange={(e) => setActionData({...actionData, scheduledDate: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Notes</label>
              <Textarea
                placeholder="Interview requirements, topics to cover..."
                value={actionData.note}
                onChange={(e) => setActionData({...actionData, note: e.target.value})}
                rows={3}
              />
            </div>
          </div>
        )

      case 'add-note':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Note</label>
              <Textarea
                placeholder="Add your note here..."
                value={actionData.note}
                onChange={(e) => setActionData({...actionData, note: e.target.value})}
                rows={4}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Priority</label>
              <Select value={actionData.priority} onValueChange={(value) => setActionData({...actionData, priority: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low Priority</SelectItem>
                  <SelectItem value="medium">Medium Priority</SelectItem>
                  <SelectItem value="high">High Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )

      case 'rate-candidate':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Overall Rating</label>
              <Select value={actionData.rating.toString()} onValueChange={(value) => setActionData({...actionData, rating: parseInt(value)})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select rating" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">⭐ 1 - Poor</SelectItem>
                  <SelectItem value="2">⭐⭐ 2 - Below Average</SelectItem>
                  <SelectItem value="3">⭐⭐⭐ 3 - Average</SelectItem>
                  <SelectItem value="4">⭐⭐⭐⭐ 4 - Good</SelectItem>
                  <SelectItem value="5">⭐⭐⭐⭐⭐ 5 - Excellent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Rating Notes</label>
              <Textarea
                placeholder="Explain your rating..."
                value={actionData.note}
                onChange={(e) => setActionData({...actionData, note: e.target.value})}
                rows={3}
              />
            </div>
          </div>
        )

      case 'send-email':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email Template</label>
              <Select value={actionData.status} onValueChange={(value) => setActionData({...actionData, status: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select email template" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="interview-invitation">Interview Invitation</SelectItem>
                  <SelectItem value="status-update">Status Update</SelectItem>
                  <SelectItem value="request-documents">Request Documents</SelectItem>
                  <SelectItem value="rejection">Rejection Notice</SelectItem>
                  <SelectItem value="offer">Job Offer</SelectItem>
                  <SelectItem value="custom">Custom Email</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Subject</label>
              <Input
                placeholder="Email subject line..."
                value={actionData.note}
                onChange={(e) => setActionData({...actionData, note: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Message</label>
              <Textarea
                placeholder="Email content..."
                rows={4}
              />
            </div>
          </div>
        )

      default:
        return <div>Action not implemented yet.</div>
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-blue-600" />
              <CardTitle className="text-base">Quick Actions</CardTitle>
            </div>
            <Badge className={priorityColors[actionData.priority] || priorityColors.medium} variant="outline">
              {application.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {/* Horizontal Action Buttons */}
          <div className="flex flex-wrap gap-2">
            {quickActionButtons.map((action) => {
              const Icon = action.icon
              return (
                <Button
                  key={action.id}
                  variant={action.variant}
                  size="sm"
                  disabled={action.disabled}
                  onClick={() => handleActionClick(action.id)}
                  className="flex items-center gap-1.5 h-8 text-xs"
                  title={action.description}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{action.label}</span>
                </Button>
              )
            })}
          </div>

          {/* Compact Recommendation */}
          <div className="mt-3 p-2 bg-blue-50 rounded-md flex items-start gap-2">
            <AlertCircle className="h-3.5 w-3.5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-blue-700">
              <span className="font-medium">Next: </span>
              {application.status === 'applied' && "Review & move to screening"}
              {application.status === 'screening' && "Phone screen & technical interview"}
              {application.status === 'interviewed' && "Evaluate feedback & next round"}
              {application.status === 'assessment' && "Review results & prepare offer"}
              {application.status === 'offer' && "Follow up & negotiate"}
              {application.status === 'hired' && "Begin onboarding"}
              {application.status === 'rejected' && "Send rejection notice"}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {quickActionButtons.find(a => a.id === selectedAction)?.label}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {renderActionDialog()}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleActionSubmit}>
                Confirm Action
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default QuickActions