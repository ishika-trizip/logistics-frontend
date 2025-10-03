import { Button } from "@/components/ui/button"

export function Analytics() {
  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Analytics</h1>
          <p className="text-muted-foreground">Detailed analytics and insights for your business</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 border rounded-lg bg-card">
            <h3 className="text-lg font-semibold mb-4">Traffic Sources</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span>Direct</span>
                <span className="font-semibold">45%</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Search</span>
                <span className="font-semibold">30%</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Social</span>
                <span className="font-semibold">15%</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Referral</span>
                <span className="font-semibold">10%</span>
              </div>
            </div>
          </div>
          
          <div className="p-6 border rounded-lg bg-card">
            <h3 className="text-lg font-semibold mb-4">Performance Metrics</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span>Page Views</span>
                <span className="font-semibold">12,345</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Bounce Rate</span>
                <span className="font-semibold">32%</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Avg. Session</span>
                <span className="font-semibold">2m 45s</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Conversion</span>
                <span className="font-semibold">3.2%</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex gap-4">
          <Button>Generate Report</Button>
          <Button variant="outline">Schedule Report</Button>
        </div>
      </div>
    </div>
  )
}
