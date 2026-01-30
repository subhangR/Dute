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
import { Search, Download } from 'lucide-react'
import { mockReminderLogs } from '@/data/mockData'
import { formatDate } from '@/lib/utils'

export default function ReminderHistoryPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reminder History</h1>
          <p className="text-muted-foreground">
            View all sent reminders and their delivery status
          </p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search reminders..."
            className="pl-10"
          />
        </div>
        <select className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
          <option value="">All Status</option>
          <option value="sent">Sent</option>
          <option value="failed">Failed</option>
          <option value="bounced">Bounced</option>
        </select>
        <select className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
          <option value="">Last 30 days</option>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
      </div>

      {/* Reminder Logs Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Sent On</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Compliance</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Recipient</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockReminderLogs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>{formatDate(log.sentAt)}</TableCell>
                <TableCell className="font-medium">{log.clientName}</TableCell>
                <TableCell>{log.complianceName}</TableCell>
                <TableCell>{formatDate(log.dueDate)}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {log.recipientEmail}
                </TableCell>
                <TableCell>
                  {log.status === 'SENT' && (
                    <Badge variant="success">Delivered</Badge>
                  )}
                  {log.status === 'FAILED' && (
                    <Badge variant="destructive">Failed</Badge>
                  )}
                  {log.status === 'BOUNCED' && (
                    <Badge variant="warning">Bounced</Badge>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {mockReminderLogs.length} reminders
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
