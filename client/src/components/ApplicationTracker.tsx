import { CheckCircle2, Clock, XCircle, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export type ApplicationStatus =
  | "submitted"
  | "viewed"
  | "shortlisted"
  | "rejected"
  | "action_required";

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  employer: string;
  status: ApplicationStatus;
  submittedAt: Date;
  lastUpdated: Date;
}

interface ApplicationTrackerProps {
  applications: Application[];
}

/**
 * Smart83 Application Tracker Component
 *
 * Design Philosophy: Civic Minimalism
 * - Timeline-style status display
 * - Clear visual indicators for each status
 * - Immutable submission records
 * - Real-time status updates
 */
export function ApplicationTracker({ applications }: ApplicationTrackerProps) {
  const getStatusIcon = (status: ApplicationStatus) => {
    switch (status) {
      case "submitted":
        return <Clock className="w-5 h-5 text-muted-foreground" />;
      case "viewed":
        return <CheckCircle2 className="w-5 h-5 text-primary" />;
      case "shortlisted":
        return <CheckCircle2 className="w-5 h-5 text-primary" />;
      case "rejected":
        return <XCircle className="w-5 h-5 text-destructive" />;
      case "action_required":
        return <AlertCircle className="w-5 h-5 text-primary" />;
    }
  };

  const getStatusLabel = (status: ApplicationStatus) => {
    switch (status) {
      case "submitted":
        return "Submitted";
      case "viewed":
        return "Viewed by Employer";
      case "shortlisted":
        return "Shortlisted";
      case "rejected":
        return "Not Selected";
      case "action_required":
        return "Action Required";
    }
  };

  const getStatusBadgeVariant = (
    status: ApplicationStatus
  ): "default" | "secondary" | "outline" | "destructive" => {
    switch (status) {
      case "submitted":
        return "secondary";
      case "viewed":
        return "default";
      case "shortlisted":
        return "default";
      case "rejected":
        return "destructive";
      case "action_required":
        return "outline";
    }
  };

  if (applications.length === 0) {
    return (
      <div className="smart83-card text-center py-12">
        <p className="text-muted-foreground font-sans">
          No applications yet. Start swiping to apply!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-serif font-bold text-foreground">
        Application Status
      </h2>

      <div className="space-y-3">
        {applications.map(app => (
          <div
            key={app.id}
            className="smart83-card flex items-start justify-between gap-4 hover:shadow-md transition-shadow"
          >
            {/* Left: Icon & Details */}
            <div className="flex gap-4 flex-1 min-w-0">
              <div className="flex-shrink-0 mt-1">
                {getStatusIcon(app.status)}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-serif font-bold text-foreground truncate">
                  {app.jobTitle}
                </h3>
                <p className="text-sm text-muted-foreground truncate">
                  {app.employer}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Submitted{" "}
                  {app.submittedAt
                    ? new Date(app.submittedAt).toLocaleDateString()
                    : "N/A"}
                </p>
              </div>
            </div>

            {/* Right: Status Badge */}
            <div className="flex-shrink-0">
              <Badge
                variant={getStatusBadgeVariant(app.status)}
                className="font-sans text-xs whitespace-nowrap"
              >
                {getStatusLabel(app.status)}
              </Badge>
            </div>
          </div>
        ))}
      </div>

      {/* Status Legend */}
      <div className="border-t border-border pt-6 mt-6">
        <h3 className="font-serif font-bold text-foreground mb-3">
          Status Guide
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">
              <strong>Submitted:</strong> Application queued
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-primary" />
            <span className="text-muted-foreground">
              <strong>Viewed:</strong> Employer reviewed
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-primary" />
            <span className="text-muted-foreground">
              <strong>Shortlisted:</strong> Moving forward
            </span>
          </div>
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-destructive" />
            <span className="text-muted-foreground">
              <strong>Not Selected:</strong> Position filled
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
