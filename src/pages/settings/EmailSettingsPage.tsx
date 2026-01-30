import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Mail } from 'lucide-react'

export default function EmailSettingsPage() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Email settings updated')
  }

  const handleTestEmail = () => {
    console.log('Sending test email...')
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Email Configuration</h1>
        <p className="text-muted-foreground">
          Configure how reminders are sent to your clients
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sender Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="fromName">From Name</Label>
              <Input
                id="fromName"
                placeholder="John Doe, CA"
                className="mt-1"
                defaultValue="John Doe, CA"
              />
              <p className="text-xs text-muted-foreground mt-1">
                This name will appear in the &quot;From&quot; field of reminder emails
              </p>
            </div>

            <div>
              <Label htmlFor="fromEmail">From Email</Label>
              <Input
                id="fromEmail"
                type="email"
                placeholder="noreply@clockwork.app"
                className="mt-1"
                defaultValue="noreply@clockwork.app"
                disabled
              />
              <p className="text-xs text-muted-foreground mt-1">
                Currently using system email. Custom domain setup coming soon.
              </p>
            </div>

            <div>
              <Label htmlFor="replyTo">Reply-To Email (Optional)</Label>
              <Input
                id="replyTo"
                type="email"
                placeholder="your-email@example.com"
                className="mt-1"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Where clients can reply to reminders
              </p>
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-3">
                <Label htmlFor="signature">Email Signature</Label>
                <div className="flex items-center gap-2">
                  <input
                    id="includeSignature"
                    type="checkbox"
                    className="h-4 w-4 text-primary rounded border-gray-300"
                    defaultChecked
                  />
                  <label htmlFor="includeSignature" className="text-sm">
                    Include signature in reminders
                  </label>
                </div>
              </div>
              <textarea
                id="signature"
                rows={6}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="Best regards,&#10;John Doe, CA&#10;ABC Associates&#10;+91 9876543210"
                defaultValue="Best regards,&#10;John Doe, CA&#10;ABC Associates&#10;+91 9876543210"
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline">
                Cancel
              </Button>
              <Button type="submit">Save Settings</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Test Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Send a test email to verify your configuration is working correctly
          </p>
          <div className="flex gap-4">
            <Input
              type="email"
              placeholder="test@example.com"
              className="max-w-sm"
            />
            <Button onClick={handleTestEmail}>
              <Mail className="mr-2 h-4 w-4" />
              Send Test Email
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Email Provider</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border rounded-md">
              <div>
                <p className="font-medium">Firebase Email Extension</p>
                <p className="text-sm text-muted-foreground">
                  Current email delivery service
                </p>
              </div>
              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                Active
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Custom SMTP and other providers available in advanced settings
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
