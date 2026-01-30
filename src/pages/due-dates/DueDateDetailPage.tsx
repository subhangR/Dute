import { Link, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react'
import { mockDueDates, mockClients, mockCompliances } from '@/data/mockData'
import { formatDate } from '@/lib/utils'

export default function DueDateDetailPage() {
  const { id } = useParams()
  const dueDate = mockDueDates.find(d => d.id === id)
  const client = mockClients.find(c => c.id === dueDate?.clientId)
  const compliance = mockCompliances.find(c => c.id === dueDate?.complianceId)

  if (!dueDate || !client || !compliance) {
    return <div>Due date not found</div>
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          to="/due-dates"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Due Dates
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">{compliance.name}</h1>
        <p className="text-muted-foreground">{dueDate.period}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Due Date Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <span className="text-sm font-medium">Due Date:</span>
              <p className="text-lg font-bold mt-1">{formatDate(dueDate.dueDate)}</p>
              {dueDate.daysUntilDue !== undefined && (
                <Badge variant={dueDate.daysUntilDue < 0 ? 'destructive' : 'outline'} className="mt-2">
                  {dueDate.daysUntilDue < 0 ? 'Overdue' : `${dueDate.daysUntilDue} days remaining`}
                </Badge>
              )}
            </div>
            <div>
              <span className="text-sm font-medium">Period:</span>
              <p className="text-sm text-muted-foreground">{dueDate.period}</p>
            </div>
            <div>
              <span className="text-sm font-medium">Status:</span>
              <p className="text-sm text-muted-foreground">{dueDate.status}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Client Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <span className="text-sm font-medium">Client Name:</span>
              <p className="text-sm text-muted-foreground">
                <Link to={`/clients/${client.id}`} className="hover:underline">
                  {client.name}
                </Link>
              </p>
            </div>
            <div>
              <span className="text-sm font-medium">Email:</span>
              <p className="text-sm text-muted-foreground">{client.email}</p>
            </div>
            <div>
              <span className="text-sm font-medium">Mobile:</span>
              <p className="text-sm text-muted-foreground">{client.mobile}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Compliance Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <span className="text-sm font-medium">Name:</span>
            <p className="text-sm text-muted-foreground">{compliance.name}</p>
          </div>
          <div>
            <span className="text-sm font-medium">Category:</span>
            <p className="text-sm text-muted-foreground">{compliance.category}</p>
          </div>
          <div>
            <span className="text-sm font-medium">Frequency:</span>
            <p className="text-sm text-muted-foreground">{compliance.frequency}</p>
          </div>
          <div>
            <span className="text-sm font-medium">Description:</span>
            <p className="text-sm text-muted-foreground">{compliance.description}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reminder Status</CardTitle>
        </CardHeader>
        <CardContent>
          {dueDate.reminderSent ? (
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="h-5 w-5" />
              <span className="text-sm">Reminder sent successfully</span>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No reminder sent yet</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Button>
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Mark as Completed
            </Button>
            <Button variant="outline">
              <Mail className="mr-2 h-4 w-4" />
              Resend Reminder
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
