import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Check } from 'lucide-react'
import { mockClients, mockCompliances } from '@/data/mockData'

export default function ManageClientCompliancesPage() {
  const { clientId } = useParams()
  const client = mockClients.find(c => c.id === clientId)
  const [selectedCompliances, setSelectedCompliances] = useState<string[]>(['1', '2', '3', '5'])

  if (!client) {
    return <div>Client not found</div>
  }

  const toggleCompliance = (complianceId: string) => {
    setSelectedCompliances(prev =>
      prev.includes(complianceId)
        ? prev.filter(id => id !== complianceId)
        : [...prev, complianceId]
    )
  }

  const handleSave = () => {
    console.log('Saved compliances:', selectedCompliances)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          to={`/clients/${clientId}`}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Client
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Manage Compliances</h1>
        <p className="text-muted-foreground">
          {client.name}
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Select Applicable Compliances</CardTitle>
            <span className="text-sm text-muted-foreground">
              {selectedCompliances.length} selected
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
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
              </div>
              {selectedCompliances.includes(compliance.id) && (
                <Check className="h-5 w-5 text-primary" />
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Link to={`/clients/${clientId}`}>
          <Button variant="outline">Cancel</Button>
        </Link>
        <Button onClick={handleSave}>Save Changes</Button>
      </div>
    </div>
  )
}
