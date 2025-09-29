import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const PipelinePage = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Application Pipeline</h1>
      <Card>
        <CardHeader>
          <CardTitle>Hiring Pipeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground">
            Application pipeline view will be implemented in the next phase
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default PipelinePage