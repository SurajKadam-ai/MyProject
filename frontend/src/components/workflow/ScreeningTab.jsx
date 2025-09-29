import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  Plus,
  Minus,
  Star,
  StarHalf,
  Save,
  Send,
  ArrowLeft,
  User,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react'

const ScreeningTab = ({ application }) => {
  // Sample users for dropdowns - in real app, fetch from API
  const sampleUsers = [
    { id: '1', name: 'John Smith', role: 'Hiring Manager' },
    { id: '2', name: 'Sarah Johnson', role: 'Senior Developer' },
    { id: '3', name: 'Mike Wilson', role: 'Tech Lead' },
    { id: '4', name: 'Lisa Chen', role: 'HR Manager' }
  ]

  const [screeningData, setScreeningData] = useState({
    assignedTo: '1', // Default to first user (Hiring Manager)
    criteria: [
      { id: 1, criteria: 'Technical Skills', rating: 0, notes: '' },
      { id: 2, criteria: 'Communication Skills', rating: 0, notes: '' },
      { id: 3, criteria: 'Experience Level', rating: 0, notes: '' }
    ],
    overallRating: '',
    recommendation: '',
    recommendedInterviewer: '',
    comments: '',
    isDraft: true
  })

  const [nextCriteriaId, setNextCriteriaId] = useState(4)

  // Rating component with clickable stars
  const StarRating = ({ rating, onRatingChange, size = 'h-5 w-5' }) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onRatingChange(star)}
            className="text-yellow-400 hover:text-yellow-500 transition-colors"
          >
            <Star
              className={`${size} ${
                star <= rating ? 'fill-current' : 'stroke-current fill-transparent'
              }`}
            />
          </button>
        ))}
        <span className="ml-2 text-sm text-muted-foreground">
          {rating > 0 ? `${rating}/5` : 'Not rated'}
        </span>
      </div>
    )
  }

  // Add new criteria row
  const addCriteria = () => {
    setScreeningData(prev => ({
      ...prev,
      criteria: [
        ...prev.criteria,
        { id: nextCriteriaId, criteria: '', rating: 0, notes: '' }
      ]
    }))
    setNextCriteriaId(prev => prev + 1)
  }

  // Remove criteria row
  const removeCriteria = (id) => {
    setScreeningData(prev => ({
      ...prev,
      criteria: prev.criteria.filter(c => c.id !== id)
    }))
  }

  // Update criteria
  const updateCriteria = (id, field, value) => {
    setScreeningData(prev => ({
      ...prev,
      criteria: prev.criteria.map(c =>
        c.id === id ? { ...c, [field]: value } : c
      )
    }))
  }

  // Update form field
  const updateField = (field, value) => {
    setScreeningData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Save as draft
  const handleSaveDraft = () => {
    console.log('Saving draft:', { ...screeningData, isDraft: true })
    // In real app: API call to save draft
  }

  // Submit final screening
  const handleSubmit = () => {
    if (!screeningData.overallRating || !screeningData.recommendation) {
      alert('Please fill in Overall Rating and Recommendation before submitting.')
      return
    }
    console.log('Submitting screening:', { ...screeningData, isDraft: false })
    // In real app: API call to submit final screening
  }

  // Get recommendation badge color
  const getRecommendationBadge = (recommendation) => {
    const colors = {
      'shortlist': 'bg-green-100 text-green-800',
      'hold': 'bg-yellow-100 text-yellow-800',
      'reject': 'bg-red-100 text-red-800'
    }
    return colors[recommendation] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="space-y-6">
      {/* Screening Details Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" />
            Screening Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Assigned To */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Assigned To <span className="text-red-500">*</span>
            </label>
            <Select
              value={screeningData.assignedTo}
              onValueChange={(value) => updateField('assignedTo', value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select screening assignee" />
              </SelectTrigger>
              <SelectContent>
                {sampleUsers.map(user => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name} - {user.role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Criteria Table */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <label className="block text-sm font-medium">
                Screening Criteria
              </label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addCriteria}
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Criteria
              </Button>
            </div>

            <div className="border rounded-lg overflow-hidden">
              <div className="bg-gray-50 grid grid-cols-12 gap-4 p-4 text-sm font-medium">
                <div className="col-span-4">Criteria</div>
                <div className="col-span-3">Rating</div>
                <div className="col-span-4">Notes/Comments</div>
                <div className="col-span-1">Action</div>
              </div>

              {screeningData.criteria.map((item, index) => (
                <div key={item.id} className="grid grid-cols-12 gap-4 p-4 border-t">
                  <div className="col-span-4">
                    <Input
                      placeholder="Enter screening criteria"
                      value={item.criteria}
                      onChange={(e) => updateCriteria(item.id, 'criteria', e.target.value)}
                    />
                  </div>
                  <div className="col-span-3">
                    <StarRating
                      rating={item.rating}
                      onRatingChange={(rating) => updateCriteria(item.id, 'rating', rating)}
                      size="h-4 w-4"
                    />
                  </div>
                  <div className="col-span-4">
                    <Input
                      placeholder="Add notes or comments"
                      value={item.notes}
                      onChange={(e) => updateCriteria(item.id, 'notes', e.target.value)}
                    />
                  </div>
                  <div className="col-span-1">
                    {screeningData.criteria.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeCriteria(item.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Overall Rating & Recommendation Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">
                Overall Rating <span className="text-red-500">*</span>
              </label>
              <Select
                value={screeningData.overallRating}
                onValueChange={(value) => updateField('overallRating', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select overall rating" />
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
              <label className="block text-sm font-medium mb-2">
                Recommendation <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-4">
                {[
                  { value: 'shortlist', label: 'Shortlist', icon: CheckCircle, color: 'text-green-600' },
                  { value: 'hold', label: 'Hold', icon: Clock, color: 'text-yellow-600' },
                  { value: 'reject', label: 'Reject', icon: XCircle, color: 'text-red-600' }
                ].map(option => {
                  const Icon = option.icon
                  return (
                    <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="recommendation"
                        value={option.value}
                        checked={screeningData.recommendation === option.value}
                        onChange={(e) => updateField('recommendation', e.target.value)}
                        className="sr-only"
                      />
                      <div className={`flex items-center gap-2 px-3 py-2 rounded-md border transition-colors ${
                        screeningData.recommendation === option.value
                          ? `border-current ${option.color} bg-opacity-10`
                          : 'border-gray-300 hover:border-gray-400'
                      }`}>
                        <Icon className={`h-4 w-4 ${
                          screeningData.recommendation === option.value ? option.color : 'text-gray-400'
                        }`} />
                        <span className={`text-sm ${
                          screeningData.recommendation === option.value ? option.color : 'text-gray-600'
                        }`}>
                          {option.label}
                        </span>
                      </div>
                    </label>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Recommended Interviewer */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Recommended Interviewer
            </label>
            <Select
              value={screeningData.recommendedInterviewer}
              onValueChange={(value) => updateField('recommendedInterviewer', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select recommended interviewer" />
              </SelectTrigger>
              <SelectContent>
                {sampleUsers.map(user => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name} - {user.role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Comments & Notes */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Comments & Notes
            </label>
            <Textarea
              placeholder="Add detailed screening comments and notes..."
              value={screeningData.comments}
              onChange={(e) => updateField('comments', e.target.value)}
              rows={4}
              className="resize-none"
            />
          </div>
        </CardContent>
      </Card>

      {/* Screening Summary */}
      {(screeningData.overallRating || screeningData.recommendation) && (
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader>
            <CardTitle className="text-lg">Screening Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {screeningData.overallRating && (
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {screeningData.overallRating}/5
                  </div>
                  <div className="text-sm text-muted-foreground">Overall Rating</div>
                </div>
              )}

              {screeningData.recommendation && (
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Badge className={getRecommendationBadge(screeningData.recommendation)}>
                    {screeningData.recommendation.charAt(0).toUpperCase() + screeningData.recommendation.slice(1)}
                  </Badge>
                  <div className="text-sm text-muted-foreground mt-1">Recommendation</div>
                </div>
              )}

              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {screeningData.criteria.filter(c => c.rating > 0).length}
                </div>
                <div className="text-sm text-muted-foreground">Criteria Evaluated</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Footer Action Buttons */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-between">
            <Button variant="outline" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Cancel / Back to List
            </Button>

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
                onClick={handleSubmit}
                disabled={!screeningData.overallRating || !screeningData.recommendation}
                className="flex items-center gap-2"
              >
                <Send className="h-4 w-4" />
                Submit Screening
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ScreeningTab