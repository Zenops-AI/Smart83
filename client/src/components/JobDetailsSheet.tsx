import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, DollarSign, Briefcase, X } from "lucide-react";
import { motion } from "framer-motion";

export interface JobDetailsSheetProps {
  job: {
    id: number;
    title: string;
    company: string;
    location: string | null;
    salary: string | null;
    description: string | null;
    requirements: unknown;
    formType: string | null;
  };
  isOpen: boolean;
  onClose: () => void;
  onApply: () => void;
}

/**
 * JobDetailsSheet Component - Displays full job details in a modal sheet
 */
export function JobDetailsSheet({
  job,
  isOpen,
  onClose,
  onApply,
}: JobDetailsSheetProps) {
  const requirements = Array.isArray(job.requirements) ? job.requirements : [];

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="text-left">{job.title}</SheetTitle>
          <button
            onClick={onClose}
            className="absolute right-4 top-4 text-gray-500 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </SheetHeader>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Company & Type */}
          <div>
            <p className="text-sm text-gray-600 mb-2">Company</p>
            <p className="text-lg font-semibold text-gray-900">{job.company}</p>
            {job.formType && (
              <Badge variant="outline" className="mt-2">
                {job.formType}
              </Badge>
            )}
          </div>

          {/* Location & Salary */}
          <div className="grid grid-cols-2 gap-4">
            {job.location && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <MapPin size={16} className="text-blue-600" />
                  <p className="text-xs font-semibold text-gray-600 uppercase">
                    Location
                  </p>
                </div>
                <p className="text-sm text-gray-900">{job.location}</p>
              </div>
            )}
            {job.salary && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign size={16} className="text-green-600" />
                  <p className="text-xs font-semibold text-gray-600 uppercase">
                    Salary
                  </p>
                </div>
                <p className="text-sm font-semibold text-gray-900">
                  {job.salary}
                </p>
              </div>
            )}
          </div>

          {/* Description */}
          {job.description && (
            <div>
              <p className="text-xs font-semibold text-gray-600 uppercase mb-2">
                Description
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">
                {job.description}
              </p>
            </div>
          )}

          {/* Requirements */}
          {requirements.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Briefcase size={16} className="text-gray-600" />
                <p className="text-xs font-semibold text-gray-600 uppercase">
                  Requirements
                </p>
              </div>
              <ul className="space-y-2">
                {(requirements as string[]).map((req: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="text-blue-600 mt-1 flex-shrink-0">•</span>
                    <span className="text-sm text-gray-700">{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Close
            </Button>
            <Button
              onClick={onApply}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
            >
              Apply Now
            </Button>
          </div>
        </motion.div>
      </SheetContent>
    </Sheet>
  );
}
