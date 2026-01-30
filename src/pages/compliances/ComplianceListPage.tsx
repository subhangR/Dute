import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Search } from 'lucide-react'
import { mockCompliances } from '@/data/mockData'

export default function ComplianceListPage() {
  // Group compliances by category
  const groupedCompliances = mockCompliances.reduce((acc, compliance) => {
    if (!acc[compliance.category]) {
      acc[compliance.category] = []
    }
    acc[compliance.category].push(compliance)
    return acc
  }, {} as Record<string, typeof mockCompliances>)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Compliances Master List</h1>
        <p className="text-muted-foreground">
          View all available compliances organized by category
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search compliances..."
          className="pl-10"
        />
      </div>

      <div className="space-y-4">
        {Object.entries(groupedCompliances).map(([category, compliances]) => (
          <Card key={category}>
            <CardHeader>
              <CardTitle>{category} Compliances ({compliances.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {compliances.map((compliance) => (
                <div key={compliance.id} className="p-4 border rounded-md">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{compliance.name}</h3>
                        <Badge variant="outline">{compliance.frequency}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {compliance.description}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                          Code: {compliance.code}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
