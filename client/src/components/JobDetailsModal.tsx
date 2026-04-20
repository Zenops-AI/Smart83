import { motion, AnimatePresence } from "framer-motion";
import { X, ExternalLink, CheckCircle2, Shield, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface JobDetailsModalProps {
  job: any | null;
  isOpen: boolean;
  onClose: () => void;
  onApply?: (job: any) => void;
  onDismiss?: (job: any) => void;
}

/**
 * Job Details Modal Component
 *
 * Design Philosophy: Civic Minimalism
 * - Full job information display
 * - Clear call-to-action buttons
 * - Scrollable content for long descriptions
 * - Accessibility-first with proper focus management
 */
export function JobDetailsModal({
  job,
  isOpen,
  onClose,
  onApply,
  onDismiss,
}: JobDetailsModalProps) {
  const handleApply = (j: any) => onApply?.(j);
  const handleDismiss = (j: any) => onDismiss?.(j);
  if (!job) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/50 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:w-full md:max-w-2xl md:-translate-x-1/2 md:-translate-y-1/2 z-50 bg-background rounded-lg shadow-lg flex flex-col max-h-[90vh] overflow-hidden"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {/* Header */}
            <div className="flex items-start justify-between p-6 border-b border-border">
              <div className="flex-1">
                <h3 className="text-sm text-muted-foreground font-sans font-medium">
                  {job.employer}
                </h3>
                <h2 className="text-2xl font-serif font-bold text-foreground mt-1">
                  {job.title}
                </h2>
              </div>

              {/* Close Button */}
              <button
                onClick={onClose}
                className="ml-4 p-2 hover:bg-muted rounded-md transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
              {/* Key Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground font-sans font-medium uppercase tracking-wide">
                    Location
                  </p>
                  <p className="text-sm text-foreground font-sans mt-1">
                    📍 {job.location}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground font-sans font-medium uppercase tracking-wide">
                    Salary
                  </p>
                  <p className="text-sm font-serif font-bold text-primary mt-1">
                    {job.salary || "Not specified"}
                  </p>
                </div>

                {job.applicationDeadline && (
                  <div className="col-span-2">
                    <p className="text-xs text-muted-foreground font-sans font-medium uppercase tracking-wide">
                      Application Deadline
                    </p>
                    <p className="text-sm text-foreground font-sans mt-1 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {new Date(job.applicationDeadline).toLocaleDateString(
                        "en-ZA"
                      )}
                    </p>
                  </div>
                )}
              </div>

              {/* Divider */}
              <div className="h-px bg-border" />

              {/* Description */}
              <div>
                <p className="text-xs text-muted-foreground font-sans font-medium uppercase tracking-wide mb-3">
                  About This Role
                </p>
                <p className="text-sm text-foreground font-sans leading-relaxed whitespace-pre-wrap">
                  {job.description}
                </p>
              </div>

              {/* Qualifications */}
              {job.qualifications && job.qualifications.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground font-sans font-medium uppercase tracking-wide mb-3">
                    Required Qualifications
                  </p>
                  <ul className="space-y-2">
                    {job.qualifications?.map((qual: any, index: number) => (
                      <li
                        key={index}
                        className="text-sm text-foreground font-sans flex items-start gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                        {qual}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Compliance Badges */}
              <div className="flex flex-wrap gap-2">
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
                    <Shield className="w-3 h-3" />
                    Verified
                  </Badge>
                )}
              </div>

              {/* Source & Posted Date */}
              <div className="text-xs text-muted-foreground font-sans space-y-1 border-t border-border pt-4">
                <p>Source: {job.source}</p>
                {job.postedAt && (
                  <p>
                    Posted: {new Date(job.postedAt).toLocaleDateString("en-ZA")}
                  </p>
                )}
              </div>
            </div>

            {/* Footer - Action Buttons */}
            <div className="flex gap-3 p-6 border-t border-border bg-muted/30">
              <Button
                variant="outline"
                className="flex-1 font-sans"
                onClick={() => {
                  handleDismiss(job);
                  onClose();
                }}
              >
                Dismiss
              </Button>

              <Button
                className="flex-1 font-sans"
                onClick={() => {
                  handleApply(job);
                  onClose();
                }}
              >
                Apply Now
              </Button>

              {job.url && (
                <Button
                  variant="ghost"
                  size="icon"
                  asChild
                  className="flex-shrink-0"
                  title="Open original posting"
                >
                  <a href={job.url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </Button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
