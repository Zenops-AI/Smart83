/**
 * ProfileCompletionBar Component
 * Shows user profile completion percentage with visual progress
 */

import { useProfileStore } from '@/stores/profileStore';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProfileCompletionBarProps {
  className?: string;
  showLabel?: boolean;
  showPercentage?: boolean;
}

export function ProfileCompletionBar({
  className,
  showLabel = true,
  showPercentage = true,
}: ProfileCompletionBarProps) {
  const { completionPercentage } = useProfileStore();

  const isComplete = completionPercentage === 100;
  const isNearComplete = completionPercentage >= 80;

  return (
    <div className={cn('space-y-2', className)}>
      {showLabel && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isComplete ? (
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            ) : (
              <AlertCircle className="h-4 w-4 text-amber-600" />
            )}
            <span className="text-sm font-medium text-slate-700">
              {isComplete ? 'Profile Complete' : 'Complete Your Profile'}
            </span>
          </div>
          {showPercentage && (
            <span
              className={cn(
                'text-sm font-semibold',
                isComplete ? 'text-green-600' : isNearComplete ? 'text-amber-600' : 'text-slate-600'
              )}
            >
              {completionPercentage}%
            </span>
          )}
        </div>
      )}

      <Progress
        value={completionPercentage}
        className={cn(
          'h-2',
          isComplete ? 'bg-green-100' : isNearComplete ? 'bg-amber-100' : 'bg-slate-100'
        )}
      />

      {!isComplete && (
        <p className="text-xs text-slate-500">
          {isNearComplete
            ? 'Almost there! Complete the remaining fields to unlock all features.'
            : `Add more information to complete your profile (${completionPercentage}% done)`}
        </p>
      )}
    </div>
  );
}

export default ProfileCompletionBar;
