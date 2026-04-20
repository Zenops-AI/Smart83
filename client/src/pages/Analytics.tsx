import { useAuth } from "@/_core/hooks/useAuth";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, Target, CheckCircle, AlertCircle } from "lucide-react";

/**
 * Analytics Page - Comprehensive dashboard with all metrics
 */
export default function Analytics() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <p className="text-foreground">Please log in to view analytics</p>
      </div>
    );
  }

  // Sample data for charts (in production, fetch from backend)
  const applicationTrend = [
    { date: "Mon", applications: 4, accepted: 2, rejected: 1 },
    { date: "Tue", applications: 3, accepted: 1, rejected: 1 },
    { date: "Wed", applications: 5, accepted: 3, rejected: 1 },
    { date: "Thu", applications: 6, accepted: 2, rejected: 2 },
    { date: "Fri", applications: 8, accepted: 4, rejected: 2 },
    { date: "Sat", applications: 5, accepted: 2, rejected: 1 },
    { date: "Sun", applications: 3, accepted: 1, rejected: 0 },
  ];

  const applicationStatus = [
    { name: "Submitted", value: 34, fill: "#d4af37" },
    { name: "Accepted", value: 15, fill: "#22c55e" },
    { name: "Rejected", value: 8, fill: "#ef4444" },
    { name: "Pending", value: 12, fill: "#f59e0b" },
  ];

  const jobSearchMetrics = [
    { category: "Viewed", count: 156 },
    { category: "Swiped Right", count: 89 },
    { category: "Applied", count: 34 },
    { category: "Saved", count: 23 },
  ];

  const COLORS = ["#d4af37", "#22c55e", "#ef4444", "#f59e0b"];

  return (
    <DashboardLayout currentPage="analytics">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gradient-rich-gold mb-2">
            Analytics Dashboard
          </h1>
          <p className="text-amber-100/70 text-lg">
            Track your job search progress and performance metrics
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="card-premium p-6 border-accent/40">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-amber-200 uppercase font-semibold">
                  Total Applications
                </p>
                <p className="text-3xl font-bold text-gradient-rich-gold mt-2">
                  34
                </p>
                <p className="text-xs text-amber-100/60 mt-2">This week</p>
              </div>
              <div className="p-3 bg-accent/20 rounded-lg shadow-lg shadow-amber-500/20">
                <Target size={24} className="text-yellow-400" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                <TrendingUp size={14} className="mr-1" />
                +12% from last week
              </Badge>
            </div>
          </Card>

          <Card className="card-premium p-6 border-green-500/40">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-amber-200 uppercase font-semibold">
                  Acceptance Rate
                </p>
                <p className="text-3xl font-bold text-green-400 mt-2">44%</p>
                <p className="text-xs text-amber-100/60 mt-2">15 accepted</p>
              </div>
              <div className="p-3 bg-green-500/20 rounded-lg shadow-lg shadow-green-500/20">
                <CheckCircle size={24} className="text-green-400" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                Above average
              </Badge>
            </div>
          </Card>

          <Card className="card-premium p-6 border-accent/40">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-amber-200 uppercase font-semibold">
                  Jobs Viewed
                </p>
                <p className="text-3xl font-bold text-yellow-400 mt-2">156</p>
                <p className="text-xs text-amber-100/60 mt-2">
                  Unique listings
                </p>
              </div>
              <div className="p-3 bg-accent/20 rounded-lg shadow-lg shadow-amber-500/20">
                <TrendingUp size={24} className="text-yellow-400" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                Avg 22/day
              </Badge>
            </div>
          </Card>

          <Card className="card-premium p-6 border-red-500/40">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-amber-200 uppercase font-semibold">
                  Rejection Rate
                </p>
                <p className="text-3xl font-bold text-red-400 mt-2">24%</p>
                <p className="text-xs text-amber-100/60 mt-2">8 rejected</p>
              </div>
              <div className="p-3 bg-red-500/20 rounded-lg shadow-lg shadow-red-500/20">
                <AlertCircle size={24} className="text-red-400" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-500/30">
                32% pending
              </Badge>
            </div>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Application Trend */}
          <Card className="card-premium p-6 border-accent/40">
            <h2 className="text-lg font-semibold text-gradient-rich-gold mb-4">
              Application Trend
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={applicationTrend}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(212, 175, 55, 0.1)"
                />
                <XAxis dataKey="date" stroke="rgba(255, 255, 255, 0.5)" />
                <YAxis stroke="rgba(255, 255, 255, 0.5)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(20, 20, 30, 0.9)",
                    border: "1px solid rgba(212, 175, 55, 0.3)",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="applications"
                  stroke="#d4af37"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="accepted"
                  stroke="#22c55e"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="rejected"
                  stroke="#ef4444"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Application Status */}
          <Card className="card-premium p-6 border-accent/40">
            <h2 className="text-lg font-semibold text-gradient-rich-gold mb-4">
              Application Status
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={applicationStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {applicationStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(20, 20, 30, 0.9)",
                    border: "1px solid rgba(212, 175, 55, 0.3)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Job Search Metrics */}
        <Card className="card-premium p-6 border-accent/40">
          <h2 className="text-lg font-semibold text-gradient-rich-gold mb-4">
            Job Search Funnel
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={jobSearchMetrics}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(212, 175, 55, 0.1)"
              />
              <XAxis dataKey="category" stroke="rgba(255, 255, 255, 0.5)" />
              <YAxis stroke="rgba(255, 255, 255, 0.5)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(20, 20, 30, 0.9)",
                  border: "1px solid rgba(212, 175, 55, 0.3)",
                }}
              />
              <Bar dataKey="count" fill="#d4af37" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Performance Insights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="card-premium p-6 border-accent/40">
            <h3 className="text-sm font-semibold text-amber-200 uppercase mb-3">
              Best Performing Day
            </h3>
            <p className="text-2xl font-bold text-yellow-400">Friday</p>
            <p className="text-sm text-amber-100/60 mt-2">
              8 applications submitted
            </p>
          </Card>

          <Card className="card-premium p-6 border-accent/40">
            <h3 className="text-sm font-semibold text-amber-200 uppercase mb-3">
              Avg Time to Apply
            </h3>
            <p className="text-2xl font-bold text-yellow-400">2.3 min</p>
            <p className="text-sm text-amber-100/60 mt-2">Per job listing</p>
          </Card>

          <Card className="card-premium p-6 border-accent/40">
            <h3 className="text-sm font-semibold text-amber-200 uppercase mb-3">
              Response Time
            </h3>
            <p className="text-2xl font-bold text-yellow-400">3.2 days</p>
            <p className="text-sm text-amber-100/60 mt-2">
              Average from submission
            </p>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
