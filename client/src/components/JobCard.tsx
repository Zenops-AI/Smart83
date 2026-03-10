import { motion } from 'framer-motion';
import { MapPin, DollarSign, Briefcase, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export interface JobCardProps {
  id: number;
  title: string;
  company: string;
  location: string | null;
  salary: string | null;
  description: string | null;
  requirements: unknown;
  formType: string | null;
  onApply: () => void;
  onDismiss: () => void;
  onViewDetails: () => void;
  isExpanded?: boolean;
  swipeOffset?: number;
  swipeDirection?: 'left' | 'right' | 'none';
}

/**
 * JobCard Component - Displays a single job listing with swipe gestures
 * Supports expand/collapse for detailed view
 */
export function JobCard({
  id,
  title,
  company,
  location,
  salary,
  description,
  requirements,
  formType,
  onApply,
  onDismiss,
  onViewDetails,
  isExpanded = false,
  swipeOffset = 0,
  swipeDirection = 'none',
}: JobCardProps) {
  const [expanded, setExpanded] = useState(isExpanded);

  // Calculate rotation and opacity based on swipe
  const rotation = (swipeOffset / 100) * 10;
  const opacity = Math.max(0.3, 1 - Math.abs(swipeOffset) / 200);

  // Determine card tint based on swipe direction
  const bgTint =
    swipeDirection === 'right'
      ? 'bg-gradient-to-br from-green-50 to-emerald-50'
      : swipeDirection === 'left'
        ? 'bg-gradient-to-br from-red-50 to-rose-50'
        : 'bg-white';

  return (
    <motion.div
      className={`relative w-full h-full rounded-2xl shadow-lg overflow-hidden transition-all duration-200 ${bgTint}`}
      style={{
        rotate: rotation,
        opacity,
      }}
      layout
    >
      {/* Swipe Indicators */}
      {swipeDirection === 'right' && (
        <motion.div
          className="absolute top-4 left-4 z-10"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
        >
          <Badge className="bg-green-500 text-white text-sm font-semibold">
            APPLY
          </Badge>
        </motion.div>
      )}
      {swipeDirection === 'left' && (
        <motion.div
          className="absolute top-4 right-4 z-10"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
        >
          <Badge className="bg-red-500 text-white text-sm font-semibold">
            PASS
          </Badge>
        </motion.div>
      )}

      {/* Card Content */}
      <div className="h-full flex flex-col p-6 sm:p-8">
        {/* Header Section */}
        <div className="flex-1 overflow-y-auto">
          {/* Company Badge */}
          <div className="mb-4">
            <Badge variant="outline" className="text-xs font-medium">
              {formType || 'Z83'}
            </Badge>
          </div>

          {/* Job Title */}
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2 line-clamp-2">
            {title}
          </h2>

          {/* Company Name */}
          <p className="text-lg text-gray-600 mb-4 font-medium">{company}</p>

          {/* Location & Salary */}
          <div className="flex flex-col gap-3 mb-6">
            {location && (
              <div className="flex items-center gap-2 text-gray-700">
                <MapPin size={18} className="text-blue-600 flex-shrink-0" />
                <span className="text-sm sm:text-base">{location}</span>
              </div>
            )}
            {salary && (
              <div className="flex items-center gap-2 text-gray-700">
                <DollarSign size={18} className="text-green-600 flex-shrink-0" />
                <span className="text-sm sm:text-base font-semibold">{salary}</span>
              </div>
            )}
          </div>

          {/* Description Preview */}
          {description && (
            <div className="mb-6">
              <p className="text-gray-600 text-sm sm:text-base line-clamp-3">
                {description}
              </p>
            </div>
          )}

          {/* Requirements Preview */}
          {Array.isArray(requirements) && requirements.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <Briefcase size={16} className="text-gray-600" />
                <p className="text-xs font-semibold text-gray-700 uppercase">
                  Key Requirements
                </p>
              </div>
              <ul className="space-y-1">
                {(requirements as string[]).slice(0, 3).map((req: string, idx: number) => (
                  <li key={idx} className="text-xs text-gray-600 flex items-start gap-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span className="line-clamp-1">{req}</span>
                  </li>
                ))}
              </ul>
              {(requirements as string[]).length > 3 && (
                <p className="text-xs text-gray-500 mt-2">
                  +{(requirements as string[]).length - 3} more requirements
                </p>
              )}
            </div>
          )}
        </div>

        {/* Expand Button */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center justify-center gap-1 text-blue-600 hover:text-blue-700 text-xs font-semibold mb-4 transition-colors"
        >
          <span>{expanded ? 'Show Less' : 'View Details'}</span>
          <motion.div animate={{ rotate: expanded ? 180 : 0 }}>
            <ChevronUp size={16} />
          </motion.div>
        </button>

        {/* Expanded Content */}
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200"
          >
            {description && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-700 uppercase mb-2">
                  Full Description
                </p>
                <p className="text-sm text-gray-600">{description}</p>
              </div>
            )}
            {Array.isArray(requirements) && requirements.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-700 uppercase mb-2">
                  All Requirements
                </p>
                <ul className="space-y-1">
                  {(requirements as string[]).map((req: string, idx: number) => (
                    <li key={idx} className="text-xs text-gray-600 flex items-start gap-2">
                      <span className="text-blue-600 mt-0.5">•</span>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 mt-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={onDismiss}
            className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
          >
            Pass
          </Button>
          <Button
            size="sm"
            onClick={onApply}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white"
          >
            Apply
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
