import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Shield, ThumbsUp, ThumbsDown } from "lucide-react";

interface JobCardProps {
  job: any;
  isActive: boolean;
  onApply?: () => void;
  onDismiss?: () => void;
}

/**
 * Smart83 Job Card Component
 *
 * Design Philosophy: Civic Minimalism
 * - Clear visual hierarchy with serif headings
 * - Eligibility indicators (Z83 requirement, verification status)
 * - Minimal, distraction-free layout
 * - Accessibility-first: high contrast, clear focus states
 */
export function JobCard({ job, isActive, onApply, onDismiss }: JobCardProps) {
  return (
    <div
      className={`
        w-full h-full smart83-card flex flex-col justify-between
        transition-shadow duration-200
        ${isActive ? "shadow-md" : "shadow-sm"}
      `}
    >
      {/* Header: Employer & Location */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <h3 className="text-sm text-muted-foreground font-sans font-medium">
              {job.employer}
            </h3>
            <h2 className="text-2xl font-serif font-bold text-foreground mt-1">
              {job.title}
            </h2>
          </div>

          {/* Verification Badge */}
          {job.isVerified && (
            <div className="flex-shrink-0">
              <Shield className="w-5 h-5 text-primary" />
            </div>
          )}
        </div>

        {/* Location */}
        <p className="text-sm text-foreground font-sans">📍 {job.location}</p>

        {/* Salary */}
        <p className="text-lg font-serif font-bold text-primary">
          {job.salary}
        </p>
      </div>

      {/* Divider */}
      <div className="smart83-divider" />

      {/* Description */}
      <p className="text-sm text-foreground font-sans leading-relaxed line-clamp-3">
        {job.description}
      </p>

      {/* Footer: Compliance Badges */}
      <div className="flex flex-wrap gap-2 pt-4">
        {job.isGovernment && (
          <Badge variant="secondary" className="font-sans text-xs">
            Government Role
          </Badge>
        )}

        {job.requiresZ83 && (
          <Badge
            variant="outline"
            className="font-sans text-xs border-primary text-primary"
          >
            Z83 Required
          </Badge>
        )}

        {job.isVerified && (
          <Badge
            variant="default"
            className="font-sans text-xs bg-primary text-primary-foreground flex items-center gap-1"
          >
            <CheckCircle2 className="w-3 h-3" />
            Verified
          </Badge>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4 mt-auto">
        <Button
          variant="outline"
          size="sm"
          className="flex-1 font-sans text-sm"
          onClick={() => onDismiss?.()}
          title="Dismiss this job"
        >
          <ThumbsDown className="w-4 h-4" />
        </Button>
        <Button
          size="sm"
          className="flex-1 font-sans text-sm"
          onClick={() => onApply?.()}
          title="Apply for this job"
        >
          <ThumbsUp className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
