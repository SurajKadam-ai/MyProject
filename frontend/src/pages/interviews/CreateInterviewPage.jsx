import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const CreateInterviewPage = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Schedule Interview</h1>
      <Card>
        <CardHeader>
          <CardTitle>Interview Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground">
            Interview scheduling form will be implemented in the next phase
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default CreateInterviewPage