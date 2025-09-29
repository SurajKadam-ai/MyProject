import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Settings } from 'lucide-react'

const AdminPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Administration</h1>
        <p className="text-muted-foreground">System configuration and user management</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="mr-2 h-5 w-5" />
            System Administration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground">
            User management and system configuration features will be implemented in the next phase
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AdminPage