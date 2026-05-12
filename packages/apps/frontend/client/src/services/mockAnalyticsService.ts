/**
 * Mock Analytics Service
 * Provides sample analytics data for the dashboard
 * Will be replaced with real API calls once backend is ready
 */

export interface AnalyticsMetrics {
  totalViews: number;
  totalSwipes: number;
  totalApplications: number;
  totalBookmarks: number;
  conversionRate: number;
}

export interface TrendData {
  date: string;
  views: number;
  swipes: number;
  applications: number;
  bookmarks: number;
}

export interface TopJob {
  jobId: string;
  title: string;
  company: string;
  views: number;
  swipes: number;
  applications: number;
}

export interface RecentActivity {
  id: string;
  type: 'job_view' | 'job_swipe' | 'job_apply' | 'job_bookmark' | 'search';
  jobTitle?: string;
  searchQuery?: string;
  swipeDirection?: 'left' | 'right';
  timestamp: Date;
}

export interface AnalyticsDashboard {
  metrics: AnalyticsMetrics;
  trends: TrendData[];
  topJobs: TopJob[];
  recentActivity: RecentActivity[];
}

/**
 * Generate mock trend data for the last 30 days
 */
function generateMockTrends(): TrendData[] {
  const trends: TrendData[] = [];
  const today = new Date();

  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    trends.push({
      date: date.toISOString().split('T')[0],
      views: Math.floor(Math.random() * 150) + 50,
      swipes: Math.floor(Math.random() * 80) + 20,
      applications: Math.floor(Math.random() * 20) + 5,
      bookmarks: Math.floor(Math.random() * 40) + 10,
    });
  }

  return trends;
}

/**
 * Generate mock top jobs
 */
function generateMockTopJobs(): TopJob[] {
  return [
    {
      jobId: 'job_001',
      title: 'Senior Software Engineer',
      company: 'Tech Corp',
      views: 342,
      swipes: 156,
      applications: 28,
    },
    {
      jobId: 'job_002',
      title: 'Data Analyst',
      company: 'Analytics Inc',
      views: 298,
      swipes: 124,
      applications: 22,
    },
    {
      jobId: 'job_003',
      title: 'Product Manager',
      company: 'Innovation Labs',
      views: 267,
      swipes: 98,
      applications: 18,
    },
    {
      jobId: 'job_004',
      title: 'UX Designer',
      company: 'Design Studio',
      views: 245,
      swipes: 87,
      applications: 15,
    },
    {
      jobId: 'job_005',
      title: 'DevOps Engineer',
      company: 'Cloud Systems',
      views: 198,
      swipes: 76,
      applications: 12,
    },
  ];
}

/**
 * Generate mock recent activity
 */
function generateMockRecentActivity(): RecentActivity[] {
  const activities: RecentActivity[] = [];
  const now = new Date();

  const jobTitles = [
    'Software Engineer',
    'Data Analyst',
    'Product Manager',
    'UX Designer',
    'DevOps Engineer',
  ];

  const activityTypes: Array<'job_view' | 'job_swipe' | 'job_apply' | 'job_bookmark'> = [
    'job_view',
    'job_swipe',
    'job_apply',
    'job_bookmark',
  ];

  for (let i = 0; i < 15; i++) {
    const type = activityTypes[Math.floor(Math.random() * activityTypes.length)];
    const timestamp = new Date(now.getTime() - Math.random() * 24 * 60 * 60 * 1000);

    activities.push({
      id: `activity_${i}`,
      type,
      jobTitle: jobTitles[Math.floor(Math.random() * jobTitles.length)],
      swipeDirection: type === 'job_swipe' ? (Math.random() > 0.5 ? 'left' : 'right') : undefined,
      timestamp,
    });
  }

  return activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}

/**
 * Get analytics dashboard data
 */
export async function getMockAnalyticsDashboard(): Promise<AnalyticsDashboard> {
  // Simulate API delay
  await new Promise((r) => setTimeout(r, 800));

  const trends = generateMockTrends();
  const topJobs = generateMockTopJobs();
  const recentActivity = generateMockRecentActivity();

  // Calculate metrics from trends
  const totalViews = trends.reduce((sum, t) => sum + t.views, 0);
  const totalSwipes = trends.reduce((sum, t) => sum + t.swipes, 0);
  const totalApplications = trends.reduce((sum, t) => sum + t.applications, 0);
  const totalBookmarks = trends.reduce((sum, t) => sum + t.bookmarks, 0);

  return {
    metrics: {
      totalViews,
      totalSwipes,
      totalApplications,
      totalBookmarks,
      conversionRate: totalViews > 0 ? (totalApplications / totalViews) * 100 : 0,
    },
    trends,
    topJobs,
    recentActivity,
  };
}

/**
 * Export analytics data as CSV
 */
export async function exportAnalyticsAsCSV(data: AnalyticsDashboard): Promise<string> {
  // Simulate API delay
  await new Promise((r) => setTimeout(r, 500));

  let csv = 'Date,Views,Swipes,Applications,Bookmarks\n';

  data.trends.forEach((trend) => {
    csv += `${trend.date},${trend.views},${trend.swipes},${trend.applications},${trend.bookmarks}\n`;
  });

  return csv;
}

/**
 * Download analytics as CSV file
 */
export async function downloadAnalyticsCSV(data: AnalyticsDashboard): Promise<void> {
  const csv = await exportAnalyticsAsCSV(data);
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `analytics_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Track an analytics event (mock - just logs to console)
 */
export async function trackAnalyticsEvent(
  eventType: 'job_view' | 'job_swipe' | 'job_apply' | 'job_bookmark' | 'search',
  metadata?: Record<string, unknown>
): Promise<void> {
  // Simulate API delay
  await new Promise((r) => setTimeout(r, 100));

  console.log(`[ANALYTICS] Event: ${eventType}`, metadata);
}
