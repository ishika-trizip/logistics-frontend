import { Button } from "@/components/ui/button"

export function AllMasters() {
  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">All Masters</h1>
          <p className="text-muted-foreground">Manage all master data and configurations</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 border rounded-lg bg-card">
            <h3 className="text-lg font-semibold mb-4">User Management</h3>
            <p className="text-muted-foreground mb-4">Manage users, roles, and permissions</p>
            <div className="space-y-2 text-sm">
              <p>• Total Users: 1,234</p>
              <p>• Active Users: 1,100</p>
              <p>• Admin Users: 12</p>
            </div>
            <Button className="w-full mt-4">Manage Users</Button>
          </div>
          
          <div className="p-6 border rounded-lg bg-card">
            <h3 className="text-lg font-semibold mb-4">Product Catalog</h3>
            <p className="text-muted-foreground mb-4">Manage products and categories</p>
            <div className="space-y-2 text-sm">
              <p>• Total Products: 567</p>
              <p>• Active Products: 450</p>
              <p>• Categories: 25</p>
            </div>
            <Button className="w-full mt-4">Manage Products</Button>
          </div>
          
          <div className="p-6 border rounded-lg bg-card">
            <h3 className="text-lg font-semibold mb-4">System Config</h3>
            <p className="text-muted-foreground mb-4">System-wide configurations</p>
            <div className="space-y-2 text-sm">
              <p>• Config Items: 45</p>
              <p>• Active Configs: 42</p>
              <p>• Last Updated: Today</p>
            </div>
            <Button className="w-full mt-4">Manage Config</Button>
          </div>
          
          <div className="p-6 border rounded-lg bg-card">
            <h3 className="text-lg font-semibold mb-4">Locations</h3>
            <p className="text-muted-foreground mb-4">Manage locations and addresses</p>
            <div className="space-y-2 text-sm">
              <p>• Total Locations: 89</p>
              <p>• Active Locations: 75</p>
              <p>• Countries: 12</p>
            </div>
            <Button className="w-full mt-4">Manage Locations</Button>
          </div>
          
          <div className="p-6 border rounded-lg bg-card">
            <h3 className="text-lg font-semibold mb-4">Departments</h3>
            <p className="text-muted-foreground mb-4">Organizational structure</p>
            <div className="space-y-2 text-sm">
              <p>• Total Departments: 15</p>
              <p>• Active Departments: 12</p>
              <p>• Teams: 45</p>
            </div>
            <Button className="w-full mt-4">Manage Departments</Button>
          </div>
          
          <div className="p-6 border rounded-lg bg-card">
            <h3 className="text-lg font-semibold mb-4">Reports</h3>
            <p className="text-muted-foreground mb-4">Master data reports</p>
            <div className="space-y-2 text-sm">
              <p>• Available Reports: 8</p>
              <p>• Scheduled Reports: 3</p>
              <p>• Last Generated: 2h ago</p>
            </div>
            <Button className="w-full mt-4">View Reports</Button>
          </div>
        </div>
        
        <div className="flex gap-4">
          <Button>Add New Master</Button>
          <Button variant="outline">Export All Data</Button>
          <Button variant="outline">Import Data</Button>
        </div>
      </div>
    </div>
  )
}
