import { Link, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Edit, MoreVertical, Mail, Phone } from 'lucide-react'
import { mockClients, mockDueDates } from '@/data/mockData'
import { ORGANIZATION_TYPE_LABELS } from '@/types'
import { formatDate } from '@/lib/utils'

export default function ClientDetailPage() {
  const { id } = useParams()
  const client = mockClients.find(c => c.id === id)
  const clientDueDates = mockDueDates.filter(d => d.clientId === id)

  if (!client) {
    return <div>Client not found</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/clients"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Clients
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{client.name}</h1>
            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Mail className="h-4 w-4" />
                {client.email}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="h-4 w-4" />
                {client.mobile}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to={`/clients/${id}/edit`}>
              <Button>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Button>
            </Link>
            <Button variant="outline" size="icon">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Organization Type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <Badge variant="secondary">{ORGANIZATION_TYPE_LABELS[client.organizationType]}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Compliances</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{client.totalCompliances}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Financial Year End</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">31-Mar</div>
          </CardContent>
        </Card>
      </div>

      {/* Details */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Client Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {client.pan && (
              <div>
                <span className="text-sm font-medium">PAN:</span>
                <span className="ml-2 text-sm text-muted-foreground">{client.pan}</span>
              </div>
            )}
            {client.registrationNumber && (
              <div>
                <span className="text-sm font-medium">Registration Number:</span>
                <span className="ml-2 text-sm text-muted-foreground">{client.registrationNumber}</span>
              </div>
            )}
            {client.address && (
              <div>
                <span className="text-sm font-medium">Address:</span>
                <p className="text-sm text-muted-foreground mt-1">
                  {client.address.line1}
                  {client.address.line2 && `, ${client.address.line2}`}
                  <br />
                  {client.address.city}, {client.address.state} - {client.address.pincode}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {client.contactPerson && (
          <Card>
            <CardHeader>
              <CardTitle>Contact Person</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <span className="text-sm font-medium">Name:</span>
                <span className="ml-2 text-sm text-muted-foreground">{client.contactPerson.name}</span>
              </div>
              {client.contactPerson.email && (
                <div>
                  <span className="text-sm font-medium">Email:</span>
                  <span className="ml-2 text-sm text-muted-foreground">{client.contactPerson.email}</span>
                </div>
              )}
              {client.contactPerson.mobile && (
                <div>
                  <span className="text-sm font-medium">Mobile:</span>
                  <span className="ml-2 text-sm text-muted-foreground">{client.contactPerson.mobile}</span>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Due Dates */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Upcoming Due Dates</CardTitle>
            <Link to="/due-dates">
              <Button variant="outline" size="sm">View All</Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {clientDueDates.slice(0, 5).map(dueDate => (
              <div key={dueDate.id} className="flex items-center justify-between p-3 border rounded-md">
                <div>
                  <p className="font-medium">{dueDate.complianceName}</p>
                  <p className="text-sm text-muted-foreground">{dueDate.period}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{formatDate(dueDate.dueDate)}</p>
                  <Badge variant={dueDate.daysUntilDue! < 0 ? 'destructive' : 'outline'} className="text-xs">
                    {dueDate.daysUntilDue! < 0 ? 'Overdue' : `${dueDate.daysUntilDue} days`}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Link to={`/compliances/client/${id}`}>
              <Button variant="outline">Manage Compliances</Button>
            </Link>
            <Button variant="outline">View Reports</Button>
            <Button variant="outline" className="text-destructive">Deactivate Client</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
