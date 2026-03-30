'use client';

import { Progress } from '@/components/ui/progress';
import { TorrentStatus } from '@/lib/types';
import { getProgressColor } from '@/lib/torrent-status';
import { cn } from '@/lib/utils';

interface ProgressBarProps {
  progress: number; // 0-100
  status: TorrentStatus;
  className?: string;
  showLabel?: boolean;
  size?: 'default' | 'sm';
}

export function ProgressBar({
  progress,
  status,
  className,
  showLabel = false,
  size = 'default',
}: ProgressBarProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress));

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className={cn(
        'relative flex-1 rounded-full overflow-hidden',
        'bg-secondary/40',
        size === 'default' ? 'h-[5px]' : 'h-1'
      )}>
        <div
          className={cn(
            'absolute inset-y-0 left-0 rounded-full transition-all duration-500 ease-out',
            getProgressColor(status, progress),
            status === 'downloading' && 'animate-progress-pulse progress-shimmer'
          )}
          style={{ width: `${clampedProgress}%` }}
        />
      </div>
      {showLabel && (
        <span className={cn(
          'text-muted-foreground w-10 text-right font-mono tabular-nums',
          size === 'default' ? 'text-xs' : 'text-[10px]'
        )}>
          {progress}%
        </span>
      )}
    </div>
  );
}
