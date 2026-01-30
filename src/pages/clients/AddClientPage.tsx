import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { OrganizationType, ORGANIZATION_TYPE_LABELS } from '@/types'
import { mockCompliances } from '@/data/mockData'

export default function AddClientPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [selectedOrgType, setSelectedOrgType] = useState<OrganizationType | ''>('')
  const [selectedCompliances, setSelectedCompliances] = useState<string[]>([])

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault()
    if (step === 1) {
      setStep(2)
    } else {
      // Save client
      console.log('Client saved with compliances:', selectedCompliances)
      navigate('/clients')
    }
  }

  const handleBack = () => {
    if (step === 2) {
      setStep(1)
    } else {
      navigate('/clients')
    }
  }

  const toggleCompliance = (complianceId: string) => {
    setSelectedCompliances(prev =>
      prev.includes(complianceId)
        ? prev.filter(id => id !== complianceId)
        : [...prev, complianceId]
    )
  }

  const toggleAll = () => {
    if (selectedCompliances.length === mockCompliances.length) {
      setSelectedCompliances([])
    } else {
      setSelectedCompliances(mockCompliances.map(c => c.id))
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          {step === 1 ? 'Back to Clients' : 'Back'}
        </button>
        <h1 className="text-3xl font-bold tracking-tight">Add New Client</h1>
        <p className="text-muted-foreground">
          Step {step} of 2: {step === 1 ? 'Client Information' : 'Select Compliances'}
        </p>
      </div>

      {/* Progress indicator */}
      <div className="flex items-center gap-2">
        <div className={`flex-1 h-2 rounded-full ${step >= 1 ? 'bg-primary' : 'bg-gray-200'}`} />
        <div className={`flex-1 h-2 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-gray-200'}`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {step === 1 ? 'Client Information' : 'Select Applicable Compliances'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {step === 1 ? (
            <form onSubmit={handleNextStep} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="name">Client Name *</Label>
                  <Input id="name" required className="mt-1" placeholder="ABC Private Limited" />
                </div>
                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input id="email" type="email" required className="mt-1" placeholder="contact@company.com" />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="mobile">Mobile Number *</Label>
                  <Input id="mobile" required className="mt-1" placeholder="9876543210" pattern="[0-9]{10}" />
                </div>
                <div>
                  <Label htmlFor="orgType">Organization Type *</Label>
                  <select
                    id="orgType"
                    required
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={selectedOrgType}
                    onChange={(e) => setSelectedOrgType(e.target.value as OrganizationType)}
                  >
                    <option value="">Select type</option>
                    {Object.entries(ORGANIZATION_TYPE_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="pan">PAN</Label>
                  <Input id="pan" className="mt-1" placeholder="AAAAA1234A" pattern="[A-Z]{5}[0-9]{4}[A-Z]{1}" />
                </div>
                <div>
                  <Label htmlFor="regNumber">CIN/LLPIN/Reg No.</Label>
                  <Input id="regNumber" className="mt-1" placeholder="U12345MH2020PTC123456" />
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">Contact Person (Optional)</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="contactName">Name</Label>
                    <Input id="contactName" className="mt-1" placeholder="Rajesh Kumar" />
                  </div>
                  <div>
                    <Label htmlFor="contactEmail">Email</Label>
                    <Input id="contactEmail" type="email" className="mt-1" placeholder="rajesh@company.com" />
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">Address (Optional)</h3>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="addressLine1">Address Line 1</Label>
                    <Input id="addressLine1" className="mt-1" placeholder="123 Main Street" />
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <Label htmlFor="city">City</Label>
                      <Input id="city" className="mt-1" placeholder="Mumbai" />
                    </div>
                    <div>
                      <Label htmlFor="state">State</Label>
                      <Input id="state" className="mt-1" placeholder="Maharashtra" />
                    </div>
                    <div>
                      <Label htmlFor="pincode">Pincode</Label>
                      <Input id="pincode" className="mt-1" placeholder="400001" pattern="[0-9]{6}" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Link to="/clients">
                  <Button type="button" variant="outline">Cancel</Button>
                </Link>
                <Button type="submit">
                  Next: Compliances
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <p className="text-sm text-blue-900">
                  <strong>Organization Type:</strong> {selectedOrgType && ORGANIZATION_TYPE_LABELS[selectedOrgType as OrganizationType]}
                </p>
                <p className="text-sm text-blue-700 mt-1">
                  Select all compliances that apply to this client. You can modify these later.
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Button type="button" variant="outline" size="sm" onClick={toggleAll}>
                    {selectedCompliances.length === mockCompliances.length ? 'Deselect All' : 'Select All'}
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {selectedCompliances.length} of {mockCompliances.length} compliances selected
                  </span>
                </div>
                <Input
                  placeholder="Search compliances..."
                  className="max-w-xs"
                />
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {mockCompliances.map((compliance) => (
                  <div
                    key={compliance.id}
                    className="flex items-start gap-3 p-3 border rounded-md hover:bg-gray-50 cursor-pointer"
                    onClick={() => toggleCompliance(compliance.id)}
                  >
                    <input
                      type="checkbox"
                      checked={selectedCompliances.includes(compliance.id)}
                      onChange={() => toggleCompliance(compliance.id)}
                      className="mt-1 h-4 w-4 text-primary rounded border-gray-300"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{compliance.name}</h4>
                        <span className="text-xs text-muted-foreground">({compliance.frequency})</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{compliance.description}</p>
                      <div className="mt-1">
                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                          {compliance.category}
                        </span>
                      </div>
                    </div>
                    {selectedCompliances.includes(compliance.id) && (
                      <Check className="h-5 w-5 text-primary" />
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-between pt-4 border-t">
                <Button type="button" variant="outline" onClick={handleBack}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button onClick={handleNextStep}>
                  Save Client
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
