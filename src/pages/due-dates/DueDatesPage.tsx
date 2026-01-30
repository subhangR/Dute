import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Search } from 'lucide-react'
import { mockDueDates } from '@/data/mockData'
import { formatDate } from '@/lib/utils'
import { DueDateStatus } from '@/types'

export default function DueDatesPage() {
  const getDaysUntilDueBadge = (days: number, status: DueDateStatus) => {
    if (status === DueDateStatus.OVERDUE || days < 0) {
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
        <h1 className="text-3xl font-bold tracking-tight">Due Dates</h1>
        <p className="text-muted-foreground">
          Track all compliance due dates across your clients
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by client or compliance..."
            className="pl-10"
          />
        </div>
        <select className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="overdue">Overdue</option>
        </select>
        <select className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
          <option value="">All Time</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="custom">Custom Range</option>
        </select>
      </div>

      {/* Due Dates Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client Name</TableHead>
              <TableHead>Compliance</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Period</TableHead>
              <TableHead>Days Until Due</TableHead>
              <TableHead>Reminder Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockDueDates.map((dueDate) => (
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
                  {getDaysUntilDueBadge(dueDate.daysUntilDue!, dueDate.status)}
                </TableCell>
                <TableCell>
                  {dueDate.reminderSent ? (
                    <span className="text-xs text-muted-foreground">Sent</span>
                  ) : (
                    <span className="text-xs text-gray-400">Not sent</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <Link to={`/due-dates/${dueDate.id}`}>
                    <Button variant="ghost" size="sm">
                      View Details
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {mockDueDates.length} due dates
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled>
            Previous
          </Button>
          <Button variant="outline" size="sm">
            Page 1 of 1
          </Button>
          <Button variant="outline" size="sm" disabled>
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}
