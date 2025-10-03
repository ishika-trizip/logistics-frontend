import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function Settings() {
  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Settings</h1>
          <p className="text-muted-foreground">Manage your application settings and preferences</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="p-6 border rounded-lg bg-card">
              <h3 className="text-lg font-semibold mb-4">General Settings</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Application Name</label>
                  <Input placeholder="My Application" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Default Language</label>
                  <Input placeholder="English" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Timezone</label>
                  <Input placeholder="UTC" />
                </div>
              </div>
            </div>
            
            <div className="p-6 border rounded-lg bg-card">
              <h3 className="text-lg font-semibold mb-4">Notifications</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span>Email Notifications</span>
                  <input type="checkbox" className="rounded" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <span>Push Notifications</span>
                  <input type="checkbox" className="rounded" />
                </div>
                <div className="flex items-center justify-between">
                  <span>SMS Notifications</span>
                  <input type="checkbox" className="rounded" />
                </div>
              </div>
            </div>
          </div>
          
          <div className="space-y-6">
            <div className="p-6 border rounded-lg bg-card">
              <h3 className="text-lg font-semibold mb-4">Security</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Two-Factor Authentication</label>
                  <Button variant="outline" size="sm">Enable 2FA</Button>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Session Timeout</label>
                  <Input placeholder="30 minutes" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Password Policy</label>
                  <Button variant="outline" size="sm">Configure</Button>
                </div>
              </div>
            </div>
            
            <div className="p-6 border rounded-lg bg-card">
              <h3 className="text-lg font-semibold mb-4">Data & Privacy</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span>Data Collection</span>
                  <input type="checkbox" className="rounded" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <span>Analytics</span>
                  <input type="checkbox" className="rounded" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <span>Cookies</span>
                  <input type="checkbox" className="rounded" />
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex gap-4">
          <Button>Save Changes</Button>
          <Button variant="outline">Reset to Default</Button>
        </div>
      </div>
    </div>
  )
}
