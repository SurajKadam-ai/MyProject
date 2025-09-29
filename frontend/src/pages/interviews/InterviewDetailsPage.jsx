import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const InterviewDetailsPage = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Interview Details</h1>
      <Card>
        <CardHeader>
          <CardTitle>Interview Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground">
            Interview details and feedback will be implemented in the next phase
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default InterviewDetailsPage