/**
 * BookmarkButton Component
 * Allows users to bookmark/save jobs
 */

import { Heart } from 'lucide-react';
import { useBookmarksStore } from '@/stores/bookmarksStore';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface BookmarkButtonProps {
  jobId: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export function BookmarkButton({
  jobId,
  size = 'md',
  showLabel = false,
  className,
}: BookmarkButtonProps) {
  const { isBookmarked, addBookmark, removeBookmark } = useBookmarksStore();
  const bookmarked = isBookmarked(jobId);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (bookmarked) {
      removeBookmark(jobId);
    } else {
      addBookmark(jobId);
    }
  };

  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
  };

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleClick}
      className={cn(
        sizeClasses[size],
        'transition-all duration-200',
        bookmarked
          ? 'text-red-500 hover:text-red-600 bg-red-50 hover:bg-red-100'
          : 'text-slate-400 hover:text-red-500 hover:bg-red-50',
        className
      )}
      title={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
    >
      <Heart
        className={cn(iconSizes[size], bookmarked ? 'fill-current' : '')}
        aria-hidden="true"
      />
      {showLabel && (
        <span className="ml-2 text-sm font-medium">
          {bookmarked ? 'Saved' : 'Save'}
        </span>
      )}
    </Button>
  );
}

export default BookmarkButton;
