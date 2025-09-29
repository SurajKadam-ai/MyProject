import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield } from 'lucide-react'

const AuditPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Audit Trail</h1>
        <p className="text-muted-foreground">Compliance and audit trail management</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="mr-2 h-5 w-5" />
            Compliance & Audit
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground">
            Audit trail and compliance features will be implemented in the next phase
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AuditPage