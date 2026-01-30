import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Download, Upload, CheckCircle2 } from 'lucide-react'

export default function BulkImportPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          to="/clients"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Clients
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Import Clients from Excel/CSV</h1>
        <p className="text-muted-foreground">
          Bulk import clients with their compliance assignments
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Step 1: Download Template</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Download our Excel template with sample data to understand the format
          </p>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Download Template
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Step 2: Upload Filled Template</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-primary transition-colors cursor-pointer">
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <div className="mt-4">
              <label htmlFor="file-upload" className="cursor-pointer">
                <span className="text-sm font-medium text-primary">Upload a file</span>
                <span className="text-sm text-muted-foreground"> or drag and drop</span>
              </label>
              <input id="file-upload" type="file" className="hidden" accept=".xlsx,.xls,.csv" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Supported: .xlsx, .xls, .csv (Max size: 5 MB, Max rows: 500)
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Step 3: Review and Import</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-8">
            Upload a file to see validation results
          </div>
        </CardContent>
      </Card>

      {/* Example success state */}
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <CardTitle className="text-green-900">Validation Successful</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p className="text-green-800">
              ✓ Total rows: 50
            </p>
            <p className="text-green-800">
              ✓ Valid rows: 48
            </p>
            <p className="text-orange-700">
              ⚠ Rows with warnings: 2
            </p>
          </div>
          <div className="mt-4 flex gap-2">
            <Button>Import 48 Valid Clients</Button>
            <Button variant="outline">Download Error Report</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
