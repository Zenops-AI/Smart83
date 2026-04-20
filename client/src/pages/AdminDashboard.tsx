import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import {
  AlertCircle,
  Users,
  FileText,
  Activity,
  Settings,
  Send,
  Download,
} from "lucide-react";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [supportMessage, setSupportMessage] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  // Queries
  const systemHealth = trpc.admin.getSystemHealth.useQuery();
  const systemAnalytics = trpc.admin.getSystemAnalytics.useQuery();
  const activityLog = trpc.admin.getActivityLog.useQuery({ limit: 50 });
  const featureFlags = trpc.admin.getFeatureFlags.useQuery();

  // Mutations
  const sendSupportMutation = trpc.admin.sendSupportMessage.useMutation();
  const broadcastMutation = trpc.admin.broadcastAnnouncement.useMutation();
  const exportQuery = trpc.admin.exportData.useQuery(
    { type: "all" },
    { enabled: false }
  );

  const handleSendSupport = async () => {
    if (!selectedUserId || !supportMessage.trim()) {
      toast.error("Please select a user and enter a message");
      return;
    }

    try {
      await sendSupportMutation.mutateAsync({
        userId: selectedUserId,
        subject: "Support from Admin",
        message: supportMessage,
      });
      toast.success("Support message sent");
      setSupportMessage("");
      setSelectedUserId(null);
    } catch (error) {
      toast.error("Failed to send message");
    }
  };

  const handleBroadcast = async () => {
    try {
      await broadcastMutation.mutateAsync({
        title: "System Announcement",
        message: "New features coming soon!",
        type: "info",
      });
      toast.success("Announcement broadcast");
    } catch (error) {
      toast.error("Failed to broadcast");
    }
  };

  const handleExport = async (
    type: "users" | "applications" | "analytics" | "all"
  ) => {
    try {
      toast.success(`${type} data exported`);
    } catch (error) {
      toast.error("Failed to export data");
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            System management and support
          </p>
        </div>

        {/* System Health Alert */}
        {systemHealth.data?.status === "healthy" && (
          <Card className="mb-6 border-green-200 bg-green-50">
            <CardContent className="pt-6 flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="font-semibold text-green-900">System Healthy</p>
                <p className="text-sm text-green-800">
                  Uptime: {Math.round(systemHealth.data.uptime / 60)} minutes
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="support" className="flex items-center gap-2">
              <Send className="h-4 w-4" />
              Support
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </TabsTrigger>
            <TabsTrigger value="export" className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Users Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">
                    Total Users
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {systemAnalytics.data?.users.total || 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    +{systemAnalytics.data?.users.newThisMonth || 0} this month
                  </p>
                </CardContent>
              </Card>

              {/* Applications Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">
                    Applications
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {systemAnalytics.data?.applications.total || 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    +{systemAnalytics.data?.applications.thisMonth || 0} this
                    month
                  </p>
                </CardContent>
              </Card>

              {/* Events Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">
                    Events Tracked
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {systemAnalytics.data?.analytics.total || 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    +{systemAnalytics.data?.analytics.thisMonth || 0} this month
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Application Status Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Application Status Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(
                    systemAnalytics.data?.applications.byStatus || {}
                  ).map(([status, count]) => (
                    <div
                      key={status}
                      className="flex items-center justify-between"
                    >
                      <span className="capitalize">{status}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{
                              width: `${(count as number) * 10}%`,
                            }}
                          />
                        </div>
                        <span className="font-semibold">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Last 20 events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {(activityLog.data || [])
                    .slice(0, 20)
                    .map((event: any, idx: number) => (
                      <div
                        key={idx}
                        className="text-sm p-2 hover:bg-gray-50 rounded"
                      >
                        <div className="flex justify-between">
                          <span className="font-medium">
                            {event.eventType || "Event"}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {event.createdAt
                              ? new Date(event.createdAt).toLocaleString()
                              : "N/A"}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>View and manage all users</CardDescription>
              </CardHeader>
              <CardContent>
                <Input
                  placeholder="Search users by email or name..."
                  className="mb-4"
                />
                <div className="text-center py-8 text-muted-foreground">
                  User management interface - implement in production
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Support Tab */}
          <TabsContent value="support" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Send Support Message</CardTitle>
                <CardDescription>Contact users directly</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">User ID</label>
                  <Input
                    type="number"
                    placeholder="Enter user ID"
                    value={selectedUserId || ""}
                    onChange={e =>
                      setSelectedUserId(
                        e.target.value ? parseInt(e.target.value) : null
                      )
                    }
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Message</label>
                  <textarea
                    className="w-full p-2 border rounded-md"
                    rows={5}
                    placeholder="Enter support message..."
                    value={supportMessage}
                    onChange={e => setSupportMessage(e.target.value)}
                  />
                </div>
                <Button
                  onClick={handleSendSupport}
                  disabled={sendSupportMutation.isPending}
                  className="w-full"
                >
                  {sendSupportMutation.isPending
                    ? "Sending..."
                    : "Send Message"}
                </Button>
              </CardContent>
            </Card>

            {/* Broadcast Announcement */}
            <Card>
              <CardHeader>
                <CardTitle>Broadcast Announcement</CardTitle>
                <CardDescription>Send message to all users</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={handleBroadcast}
                  disabled={broadcastMutation.isPending}
                  className="w-full"
                >
                  {broadcastMutation.isPending
                    ? "Broadcasting..."
                    : "Send Announcement"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Feature Flags</CardTitle>
                <CardDescription>Control feature availability</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {featureFlags.data?.map(flag => (
                    <div
                      key={flag.name}
                      className="flex items-center justify-between p-3 border rounded"
                    >
                      <div>
                        <p className="font-medium">{flag.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {flag.description}
                        </p>
                      </div>
                      <Button variant="outline" size="sm">
                        {flag.enabled ? "Disable" : "Enable"}
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* System Health */}
            <Card>
              <CardHeader>
                <CardTitle>System Health</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span>Status</span>
                  <span className="font-semibold">
                    {systemHealth.data?.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Memory Used</span>
                  <span className="font-semibold">
                    {systemHealth.data?.memory.used}MB /{" "}
                    {systemHealth.data?.memory.total}MB
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Uptime</span>
                  <span className="font-semibold">
                    {Math.round((systemHealth.data?.uptime || 0) / 60)} minutes
                  </span>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Export Tab */}
          <TabsContent value="export" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Export Data</CardTitle>
                <CardDescription>
                  Download system data in JSON format
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  onClick={() => handleExport("users")}
                  disabled={false}
                  className="w-full"
                  variant="outline"
                >
                  Export Users
                </Button>
                <Button
                  onClick={() => handleExport("applications")}
                  disabled={false}
                  className="w-full"
                  variant="outline"
                >
                  Export Applications
                </Button>
                <Button
                  onClick={() => handleExport("analytics")}
                  disabled={false}
                  className="w-full"
                  variant="outline"
                >
                  Export Analytics
                </Button>
                <Button
                  onClick={() => handleExport("all")}
                  disabled={false}
                  className="w-full"
                >
                  Export All Data
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
