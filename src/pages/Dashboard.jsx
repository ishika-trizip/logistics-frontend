import { Button } from "@/components/ui/button"

export function Dashboard() {
  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Welcome to your dashboard overview</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 border rounded-lg bg-card">
            <h3 className="text-lg font-semibold mb-2">Total Users</h3>
            <p className="text-3xl font-bold text-primary">1,234</p>
            <p className="text-sm text-muted-foreground">+12% from last month</p>
          </div>
          
          <div className="p-6 border rounded-lg bg-card">
            <h3 className="text-lg font-semibold mb-2">Revenue</h3>
            <p className="text-3xl font-bold text-primary">$45,678</p>
            <p className="text-sm text-muted-foreground">+8% from last month</p>
          </div>
          
          <div className="p-6 border rounded-lg bg-card">
            <h3 className="text-lg font-semibold mb-2">Orders</h3>
            <p className="text-3xl font-bold text-primary">567</p>
            <p className="text-sm text-muted-foreground">+15% from last month</p>
          </div>
        </div>
        
        <div className="flex gap-4">
          <Button>View Reports</Button>
          <Button variant="outline">Export Data</Button>
        </div>
      </div>
    </div>
  )
}
