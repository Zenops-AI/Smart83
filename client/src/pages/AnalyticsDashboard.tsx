/**
 * Analytics Dashboard
 * Displays user insights and job interaction analytics
 */

import React, { useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Eye, Zap, Bookmark, CheckCircle } from "lucide-react";

interface AnalyticsMetric {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
}

interface JobInteraction {
  jobTitle: string;
  employer: string;
  action: "view" | "swipe" | "apply" | "bookmark";
  timestamp: Date;
}

export function AnalyticsDashboard() {
  // Mock data - will be replaced with tRPC queries
  const analytics = {
    totalJobsViewed: 42,
    totalJobsSwiped: 35,
    totalJobsApplied: 8,
    totalJobsBookmarked: 12,
    swipeAcceptanceRate: 22.86,
    applicationSuccessRate: 0,
    mostViewedJobTitle: "Software Engineer",
    mostViewedEmployer: "Tech Company SA",
    preferredLocation: "Johannesburg",
    preferredEmploymentType: "Full-time",
    lastActivityAt: new Date(),
  };

  const recentActivity: JobInteraction[] = [
    {
      jobTitle: "Senior Developer",
      employer: "TechCorp",
      action: "apply",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    {
      jobTitle: "Product Manager",
      employer: "Innovation Labs",
      action: "bookmark",
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
    },
    {
      jobTitle: "Data Scientist",
      employer: "AI Solutions",
      action: "view",
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
    },
  ];

  const trendingJobs = [
    { title: "Software Engineer", views: 342, applications: 28 },
    { title: "Data Analyst", views: 298, applications: 22 },
    { title: "Product Manager", views: 267, applications: 18 },
    { title: "UX Designer", views: 245, applications: 15 },
    { title: "DevOps Engineer", views: 198, applications: 12 },
  ];

  const metrics: AnalyticsMetric[] = useMemo(
    () => [
      {
        label: "Jobs Viewed",
        value: analytics.totalJobsViewed,
        icon: <Eye className="w-5 h-5 text-blue-500" />,
        trend: "+12% this week",
        trendUp: true,
      },
      {
        label: "Swipe Rate",
        value: `${analytics.swipeAcceptanceRate.toFixed(1)}%`,
        icon: <Zap className="w-5 h-5 text-amber-500" />,
        trend: "Acceptance rate",
      },
      {
        label: "Applications",
        value: analytics.totalJobsApplied,
        icon: <CheckCircle className="w-5 h-5 text-green-500" />,
        trend: "8 submitted",
        trendUp: true,
      },
      {
        label: "Saved Jobs",
        value: analytics.totalJobsBookmarked,
        icon: <Bookmark className="w-5 h-5 text-purple-500" />,
        trend: "For later",
      },
    ],
    [analytics]
  );

  const getActionBadge = (action: string) => {
    const variants: Record<
      string,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      view: "secondary",
      swipe: "outline",
      apply: "default",
      bookmark: "default",
    };
    return variants[action] || "secondary";
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 1) return "Just now";
    if (hours === 1) return "1 hour ago";
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return "Yesterday";
    return `${days} days ago`;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Analytics Dashboard
        </h1>
        <p className="text-gray-600 mt-2">
          Track your job search progress and insights
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <Card key={index}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {metric.label}
                </CardTitle>
                {metric.icon}
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
              {metric.trend && (
                <p
                  className={`text-xs mt-2 ${metric.trendUp ? "text-green-600" : "text-gray-600"}`}
                >
                  {metric.trend}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Profile Summary */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Your Profile</CardTitle>
            <CardDescription>Job search preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-gray-600">Preferred Location</p>
              <p className="font-semibold">{analytics.preferredLocation}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Job Type</p>
              <p className="font-semibold">
                {analytics.preferredEmploymentType}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Most Viewed Role</p>
              <p className="font-semibold text-sm">
                {analytics.mostViewedJobTitle}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Top Employer</p>
              <p className="font-semibold text-sm">
                {analytics.mostViewedEmployer}
              </p>
            </div>
            <Button className="w-full mt-4" variant="outline">
              Update Preferences
            </Button>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
            <CardDescription>Your latest interactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between pb-4 border-b last:border-b-0"
                >
                  <div className="flex-1">
                    <p className="font-medium text-sm">{activity.jobTitle}</p>
                    <p className="text-xs text-gray-600">{activity.employer}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatTime(activity.timestamp)}
                    </p>
                  </div>
                  <Badge
                    variant={getActionBadge(activity.action)}
                    className="ml-2"
                  >
                    {activity.action}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trending Jobs */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            <CardTitle className="text-lg">Trending Jobs This Week</CardTitle>
          </div>
          <CardDescription>Most viewed and applied positions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {trendingJobs.map((job, index) => (
              <div
                key={index}
                className="flex items-center justify-between pb-4 border-b last:border-b-0"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-600">
                      #{index + 1}
                    </span>
                    <p className="font-medium">{job.title}</p>
                  </div>
                  <div className="flex gap-4 mt-2 text-xs text-gray-600">
                    <span>👁 {job.views} views</span>
                    <span>📝 {job.applications} applications</span>
                  </div>
                </div>
                <Button size="sm" variant="outline">
                  View
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            Personalized Recommendations
          </CardTitle>
          <CardDescription>Jobs matched to your preferences</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
            <p className="text-sm">
              Based on your search history, we recommend focusing on{" "}
              <strong>Software Engineer</strong> roles in{" "}
              <strong>Johannesburg</strong>.
            </p>
            <p className="text-sm">
              You have a <strong>22.86% swipe acceptance rate</strong>, which is
              above average. Keep applying to jobs that match your profile!
            </p>
            <div className="flex gap-2 pt-2">
              <Button size="sm">View Recommendations</Button>
              <Button size="sm" variant="outline">
                Dismiss
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
