/**
 * AnalyticsDashboard Component
 * Displays job search analytics and statistics
 */

import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getMockAnalyticsDashboard, exportAnalyticsAsCSV } from '@/services/mockAnalyticsService';
import { TrendingUp, Eye, Heart, Send, Download, Calendar } from 'lucide-react';

export function AnalyticsDashboard() {
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'all'>('month');
  
  const [analytics, setAnalytics] = useState<any>(null);

  useMemo(() => {
    getMockAnalyticsDashboard().then(setAnalytics);
  }, [dateRange]);

  const handleExport = async () => {
    if (!analytics) return;
    const csv = await exportAnalyticsAsCSV(analytics);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Analytics</h1>
            <p className="text-slate-600">Track your job search activity and engagement</p>
          </div>
          <Button
            onClick={handleExport}
            className="bg-amber-600 hover:bg-amber-700 text-white"
          >
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>

        {/* Date Range Selector */}
        <div className="mb-8 flex gap-2">
          {(['week', 'month', 'all'] as const).map((range) => (
            <Button
              key={range}
              variant={dateRange === range ? 'default' : 'outline'}
              onClick={() => setDateRange(range)}
              className={dateRange === range ? 'bg-amber-600 hover:bg-amber-700' : ''}
            >
              <Calendar className="mr-2 h-4 w-4" />
              {range === 'week' ? 'This Week' : range === 'month' ? 'This Month' : 'All Time'}
            </Button>
          ))}
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Views</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">
                  {analytics.totalViews.toLocaleString()}
                </p>
              </div>
              <Eye className="h-8 w-8 text-blue-500 opacity-20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Bookmarks</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">
                  {analytics.bookmarks.toLocaleString()}
                </p>
              </div>
              <Heart className="h-8 w-8 text-red-500 opacity-20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Applications</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">
                  {analytics.applications.toLocaleString()}
                </p>
              </div>
              <Send className="h-8 w-8 text-green-500 opacity-20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Conversion Rate</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">
                  {analytics.conversionRate.toFixed(1)}%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-amber-500 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Top Jobs */}
        <Card className="p-6 mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Top 10 Jobs Viewed</h2>
          <div className="space-y-3">
            {analytics?.topJobs?.map((job: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">{job.title}</p>
                  <p className="text-sm text-slate-600">{job.company}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900">{job.views}</p>
                  <p className="text-xs text-slate-500">views</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Activity */}
        <Card className="p-6">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Recent Activity</h2>
          <div className="space-y-2">
            {analytics?.recentActivity?.slice(0, 10).map((activity: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-3 border-b border-slate-200 last:border-b-0">
                <div className="flex-1">
                  <p className="text-slate-900">{activity.action}</p>
                  <p className="text-xs text-slate-500">{activity.timestamp}</p>
                </div>
                <span className="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                  {activity.type}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Tips */}
        <Card className="mt-8 p-6 bg-amber-50 border-amber-200">
          <h3 className="font-semibold text-amber-900 mb-2">💡 Analytics Tips</h3>
          <ul className="text-sm text-amber-800 space-y-1">
            <li>• Monitor your conversion rate to optimize your job search strategy</li>
            <li>• Focus on jobs with high engagement rates</li>
            <li>• Track which job categories get the most views</li>
            <li>• Use this data to refine your profile and applications</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

export default AnalyticsDashboard;
