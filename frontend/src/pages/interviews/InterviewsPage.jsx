import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Link } from 'react-router-dom'
import { Plus, Calendar } from 'lucide-react'

const InterviewsPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Interviews</h1>
          <p className="text-muted-foreground">Schedule and manage interviews</p>
        </div>
        <Button asChild>
          <Link to="/interviews/create">
            <Plus className="mr-2 h-4 w-4" />
            Schedule Interview
          </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="mr-2 h-5 w-5" />
            Interview Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground">
            Interview scheduling and management features will be implemented in the next phase
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default InterviewsPage