import { Link, useParams, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft } from 'lucide-react'
import { mockClients } from '@/data/mockData'
import { ORGANIZATION_TYPE_LABELS } from '@/types'

export default function EditClientPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const client = mockClients.find(c => c.id === id)

  if (!client) {
    return <div>Client not found</div>
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Client updated')
    navigate(`/clients/${id}`)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <Link
          to={`/clients/${id}`}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Client
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Edit Client</h1>
        <p className="text-muted-foreground">Update client information</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Client Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="name">Client Name *</Label>
                <Input id="name" required className="mt-1" defaultValue={client.name} />
              </div>
              <div>
                <Label htmlFor="email">Email Address *</Label>
                <Input id="email" type="email" required className="mt-1" defaultValue={client.email} disabled />
                <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="mobile">Mobile Number *</Label>
                <Input id="mobile" required className="mt-1" defaultValue={client.mobile} />
              </div>
              <div>
                <Label htmlFor="orgType">Organization Type *</Label>
                <select
                  id="orgType"
                  required
                  className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  defaultValue={client.organizationType}
                >
                  {Object.entries(ORGANIZATION_TYPE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="pan">PAN</Label>
                <Input id="pan" className="mt-1" defaultValue={client.pan} />
              </div>
              <div>
                <Label htmlFor="regNumber">CIN/LLPIN/Reg No.</Label>
                <Input id="regNumber" className="mt-1" defaultValue={client.registrationNumber} />
              </div>
            </div>

            {client.contactPerson && (
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">Contact Person</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="contactName">Name</Label>
                    <Input id="contactName" className="mt-1" defaultValue={client.contactPerson.name} />
                  </div>
                  <div>
                    <Label htmlFor="contactEmail">Email</Label>
                    <Input id="contactEmail" type="email" className="mt-1" defaultValue={client.contactPerson.email} />
                  </div>
                </div>
              </div>
            )}

            {client.address && (
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">Address</h3>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="addressLine1">Address Line 1</Label>
                    <Input id="addressLine1" className="mt-1" defaultValue={client.address.line1} />
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <Label htmlFor="city">City</Label>
                      <Input id="city" className="mt-1" defaultValue={client.address.city} />
                    </div>
                    <div>
                      <Label htmlFor="state">State</Label>
                      <Input id="state" className="mt-1" defaultValue={client.address.state} />
                    </div>
                    <div>
                      <Label htmlFor="pincode">Pincode</Label>
                      <Input id="pincode" className="mt-1" defaultValue={client.address.pincode} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Link to={`/clients/${id}`}>
                <Button type="button" variant="outline">Cancel</Button>
              </Link>
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
