import type { TorrentStatus } from '@/lib/types';

export function mapQbittorrentStateToStatus(state: string): TorrentStatus {
  if (state.startsWith('paused') || state.startsWith('queued')) {
    return 'paused';
  }

  if (
    state === 'uploading' ||
    state === 'stalledUP' ||
    state === 'forcedUP' ||
    state === 'checkingUP'
  ) {
    return 'seeding';
  }

  if (
    state === 'downloading' ||
    state === 'metaDL' ||
    state === 'forcedDL' ||
    state === 'stalledDL' ||
    state === 'checkingDL' ||
    state === 'allocating' ||
    state === 'moving' ||
    state === 'checkingResumeData'
  ) {
    return 'downloading';
  }

  if (state === 'missingFiles' || state === 'error' || state === 'unknown') {
    return 'error';
  }

  return 'paused';
}

export function getStatusBgColor(status: TorrentStatus): string {
  switch (status) {
    case 'downloading':
      return 'bg-blue-500/8 text-blue-500 border-blue-500/15';
    case 'seeding':
      return 'bg-emerald-500/8 text-emerald-500 border-emerald-500/15';
    case 'paused':
      return 'bg-slate-500/8 text-slate-400 border-slate-500/15';
    case 'error':
      return 'bg-red-500/8 text-red-500 border-red-500/15';
    default:
      return 'bg-muted text-muted-foreground border-border';
  }
}

export function getProgressColor(status: TorrentStatus, progress: number): string {
  if (progress >= 100) {
    return 'bg-emerald-500';
  }

  switch (status) {
    case 'downloading':
      return 'bg-blue-500';
    case 'seeding':
      return 'bg-emerald-500';
    case 'paused':
      return 'bg-slate-500';
    case 'error':
      return 'bg-red-500';
    default:
      return 'bg-primary';
  }
}
