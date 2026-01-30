import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Users, Calendar, AlertCircle, Clock } from 'lucide-react'
import { mockClients, mockDueDates } from '@/data/mockData'
import { formatDate } from '@/lib/utils'
import { DueDateStatus } from '@/types'

export default function DashboardPage() {
  const totalClients = mockClients.length
  const upcomingDueDates = mockDueDates.filter(d => d.daysUntilDue! >= 0 && d.daysUntilDue! <= 7)
  const dueThisMonth = mockDueDates.filter(d => d.daysUntilDue! >= 0 && d.daysUntilDue! <= 30)
  const overdue = mockDueDates.filter(d => d.status === DueDateStatus.OVERDUE)

  const getDaysUntilDueBadge = (days: number) => {
    if (days < 0) {
      return <Badge variant="destructive">Overdue</Badge>
    } else if (days === 0) {
      return <Badge variant="warning">Due Today</Badge>
    } else if (days <= 3) {
      return <Badge variant="warning">{days} days</Badge>
    } else if (days <= 7) {
      return <Badge variant="outline">{days} days</Badge>
    } else {
      return <Badge variant="secondary">{days} days</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalClients}</div>
            <p className="text-xs text-muted-foreground">Active clients</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Due This Week</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingDueDates.length}</div>
            <p className="text-xs text-muted-foreground">Next 7 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Due This Month</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dueThisMonth.length}</div>
            <p className="text-xs text-muted-foreground">Next 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{overdue.length}</div>
            <p className="text-xs text-muted-foreground">Needs attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Due Dates */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Upcoming Due Dates</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Compliance deadlines in the next 7 days
              </p>
            </div>
            <Link to="/due-dates">
              <Button variant="outline">View All</Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client Name</TableHead>
                <TableHead>Compliance</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Period</TableHead>
                <TableHead>Days Until Due</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockDueDates.slice(0, 10).map((dueDate) => (
                <TableRow key={dueDate.id}>
                  <TableCell className="font-medium">
                    <Link
                      to={`/clients/${dueDate.clientId}`}
                      className="hover:underline"
                    >
                      {dueDate.clientName}
                    </Link>
                  </TableCell>
                  <TableCell>{dueDate.complianceName}</TableCell>
                  <TableCell>{formatDate(dueDate.dueDate)}</TableCell>
                  <TableCell>{dueDate.period}</TableCell>
                  <TableCell>
                    {getDaysUntilDueBadge(dueDate.daysUntilDue!)}
                  </TableCell>
                  <TableCell>
                    {dueDate.reminderSent ? (
                      <span className="text-xs text-muted-foreground">Reminder sent</span>
                    ) : (
                      <span className="text-xs text-gray-400">No reminder</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Link to="/clients/new">
              <Button>Add Client</Button>
            </Link>
            <Link to="/clients/import">
              <Button variant="outline">Import Clients</Button>
            </Link>
            <Link to="/reminders">
              <Button variant="outline">View Reminders</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
