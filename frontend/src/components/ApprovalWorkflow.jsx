import { useState } from 'react'
import { useSelector } from 'react-redux'
import axios from 'axios'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  CheckCircle,
  XCircle,
  Clock,
  Pause,
  FileX,
  AlertCircle,
  User,
  Calendar
} from 'lucide-react'

const ApprovalWorkflow = ({ requisition, onStatusUpdate }) => {
  const [newStatus, setNewStatus] = useState('')
  const [comments, setComments] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { token, user } = useSelector((state) => state.auth)

  const statusOptions = [
    { value: 'Draft', label: 'Draft', icon: FileX, color: 'text-gray-500' },
    { value: 'Pending Approval', label: 'Pending Approval', icon: Clock, color: 'text-yellow-500' },
    { value: 'Approved', label: 'Approved', icon: CheckCircle, color: 'text-green-500' },
    { value: 'Rejected', label: 'Rejected', icon: XCircle, color: 'text-red-500' },
    { value: 'On Hold', label: 'On Hold', icon: Pause, color: 'text-orange-500' },
    { value: 'Cancelled', label: 'Cancelled', icon: FileX, color: 'text-gray-500' }
  ]

  const getStatusIcon = (status) => {
    const statusOption = statusOptions.find(option => option.value === status)
    if (!statusOption) return Clock
    return statusOption.icon
  }

  const getStatusColor = (status) => {
    const statusOption = statusOptions.find(option => option.value === status)
    if (!statusOption) return 'text-gray-500'
    return statusOption.color
  }

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'Draft':
        return 'outline'
      case 'Pending Approval':
        return 'default'
      case 'Approved':
        return 'default'
      case 'Rejected':
        return 'destructive'
      case 'On Hold':
        return 'secondary'
      case 'Cancelled':
        return 'destructive'
      default:
        return 'outline'
    }
  }

  const canUpdateStatus = () => {
    // Only admin, hr_manager, and requisition owner can update status
    const allowedRoles = ['admin', 'hr_manager']
    return allowedRoles.includes(user?.role) || requisition.requisitionOwner === user?.id
  }

  const getValidTransitions = (currentStatus) => {
    const transitions = {
      'Draft': ['Pending Approval', 'Cancelled'],
      'Pending Approval': ['Approved', 'Rejected', 'On Hold', 'Draft'],
      'Approved': ['On Hold', 'Cancelled'],
      'Rejected': ['Draft', 'Pending Approval'],
      'On Hold': ['Pending Approval', 'Cancelled'],
      'Cancelled': ['Draft']
    }

    return transitions[currentStatus] || []
  }

  const handleStatusUpdate = async () => {
    if (!newStatus) {
      setError('Please select a new status')
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await axios.patch(
        `${import.meta.env.VITE_API_URL}/job-requisitions/${requisition.id}/status`,
        {
          requisitionStatus: newStatus,
          comments: comments || undefined
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (onStatusUpdate) {
        onStatusUpdate(response.data.data)
      }

      setNewStatus('')
      setComments('')
    } catch (err) {
      console.error('Error updating status:', err)
      setError(err.response?.data?.message || 'Failed to update status')
    } finally {
      setLoading(false)
    }
  }

  const validTransitions = getValidTransitions(requisition.requisitionStatus)
  const CurrentStatusIcon = getStatusIcon(requisition.requisitionStatus)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CurrentStatusIcon className={`h-5 w-5 ${getStatusColor(requisition.requisitionStatus)}`} />
          Approval Workflow
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Status */}
        <div className="space-y-2">
          <Label>Current Status</Label>
          <div className="flex items-center gap-2">
            <Badge variant={getStatusBadgeVariant(requisition.requisitionStatus)}>
              {requisition.requisitionStatus}
            </Badge>
            {requisition.lastUpdatedDate && (
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Updated {new Date(requisition.lastUpdatedDate).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>

        {/* Requisition Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Created By</Label>
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              <span>{requisition.createdByName || 'Unknown'}</span>
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Requisition Owner</Label>
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              <span>{requisition.ownerName || 'Unknown'}</span>
            </div>
          </div>
        </div>

        {/* Status Update Section - Only show if user can update */}
        {canUpdateStatus() && (
          <div className="space-y-4 border-t pt-4">
            <Label>Update Status</Label>

            {validTransitions.length === 0 ? (
              <div className="text-sm text-muted-foreground">
                No status transitions available from current state.
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="newStatus">New Status</Label>
                  <Select value={newStatus} onValueChange={setNewStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select new status" />
                    </SelectTrigger>
                    <SelectContent>
                      {validTransitions.map(status => {
                        const StatusIcon = getStatusIcon(status)
                        return (
                          <SelectItem key={status} value={status}>
                            <div className="flex items-center gap-2">
                              <StatusIcon className={`h-4 w-4 ${getStatusColor(status)}`} />
                              {status}
                            </div>
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="comments">Comments (Optional)</Label>
                  <Textarea
                    id="comments"
                    placeholder="Add comments about this status change..."
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    rows={3}
                  />
                </div>

                {error && (
                  <div className="bg-destructive/15 border border-destructive/20 rounded-lg p-3 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-destructive" />
                    <p className="text-destructive text-sm">{error}</p>
                  </div>
                )}

                <Button
                  onClick={handleStatusUpdate}
                  disabled={loading || !newStatus}
                  className="w-full"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Updating Status...
                    </>
                  ) : (
                    'Update Status'
                  )}
                </Button>
              </>
            )}
          </div>
        )}

        {/* Status Transition Guide */}
        <div className="space-y-2 border-t pt-4">
          <Label className="text-sm font-medium">Status Workflow Guide</Label>
          <div className="text-xs text-muted-foreground space-y-1">
            <div><strong>Draft:</strong> Initial state, can be submitted for approval</div>
            <div><strong>Pending Approval:</strong> Awaiting management review</div>
            <div><strong>Approved:</strong> Approved for posting and recruitment</div>
            <div><strong>Rejected:</strong> Needs revision before resubmission</div>
            <div><strong>On Hold:</strong> Temporarily suspended</div>
            <div><strong>Cancelled:</strong> No longer needed</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ApprovalWorkflow