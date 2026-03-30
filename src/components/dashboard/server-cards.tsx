'use client';

import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/i18n-context';
import { useBackground } from '@/contexts/background-context';
import { usePreferences } from '@/contexts/preferences-context';
import { getSurfaceBackgroundStyle } from '@/lib/surface-opacity';
import { ServerStats } from '@/lib/types';
import { formatBytes, formatServerVersion, formatSpeed } from '@/lib/formatters';
import { ArrowDown, ArrowUp, Server } from 'lucide-react';
import { Sparkline } from '@/components/ui/sparkline';

interface ServerCardsProps {
  servers: ServerStats[];
  selectedServerId?: string;
  onServerChange?: (serverId: string) => void;
  isMobile?: boolean;
  isTablet?: boolean;
}

interface ServerCardProps {
  server: ServerStats;
  isSelected?: boolean;
  onClick?: () => void;
  isMobile?: boolean;
  hasBackground?: boolean;
}

function ServerCard({ server, isSelected, onClick, isMobile, hasBackground = false }: ServerCardProps) {
  const { t } = useI18n();
  const { hideServerAddress } = usePreferences();
  const isOnline = server.status === 'online';
  const cardBorderClass = hasBackground ? 'border-white/15' : 'border-border';
  const dividerBorderClass = hasBackground ? 'border-white/10' : 'border-border';
  const cardSurfaceStyle = getSurfaceBackgroundStyle('card', hasBackground);

  return (
    <div
      onClick={onClick}
      className={cn(
        'relative overflow-hidden rounded-xl border',
        isMobile ? 'p-3' : 'p-4',
        cardBorderClass,
        hasBackground ? 'backdrop-blur-xl supports-[backdrop-filter]:backdrop-blur-xl' : 'bg-card',
        'transition-all duration-200',
        isOnline && onClick && 'cursor-pointer hover:border-primary/20',
        !isOnline && 'opacity-70',
        isSelected && 'ring-2 ring-primary/60 border-primary/40',
        'card-highlight'
      )}
      style={cardSurfaceStyle}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2 sm:mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={cn(
            'rounded-xl flex-shrink-0 relative',
            isMobile ? 'p-1.5' : 'p-2',
            isOnline ? 'bg-emerald-500/10' : 'bg-red-500/10'
          )}>
            <Server className={cn(
              isMobile ? 'w-3.5 h-3.5' : 'w-4 h-4',
              isOnline ? 'text-emerald-500' : 'text-red-500'
            )} />
            <span className={cn(
              'absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2',
              hasBackground ? 'border-white/10' : 'border-card',
              isOnline ? 'bg-emerald-500 status-dot-active' : 'bg-red-500'
            )} />
          </div>
          <div className="min-w-0">
            <h3 className={cn(
              'font-semibold text-foreground truncate',
              isMobile ? 'text-xs' : 'text-sm'
            )}>
              {server.name}
            </h3>
            <p className={cn(
              'text-muted-foreground/70 font-mono truncate',
              isMobile ? 'text-[10px]' : 'text-[11px]',
              hideServerAddress && 'blur-[3px] hover:blur-none transition-[filter] duration-200 select-none hover:select-auto'
            )}>
              {server.host}:{server.port}
            </p>
          </div>
        </div>
        <span className={cn(
          'text-muted-foreground/50 font-mono flex-shrink-0',
          isMobile ? 'text-[10px]' : 'text-[11px]'
        )}>
          {formatServerVersion(server.version)}
        </span>
      </div>

      {/* Speed */}
      {isOnline ? (
        <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-2 sm:mb-4">
          <div className={cn(
            'flex items-center gap-1.5 sm:gap-2 rounded-lg',
            isMobile ? 'p-1.5' : 'p-2.5',
            'bg-blue-500/8 border border-blue-500/10'
          )}>
            <div className="p-1 rounded-md bg-blue-500/15 flex-shrink-0">
              <ArrowDown className="w-3 h-3 text-blue-500" />
            </div>
            <span className={cn(
              'font-bold text-blue-500 font-mono whitespace-nowrap tabular-nums',
              isMobile ? 'text-xs' : 'text-sm'
            )}>
              {formatSpeed(server.downloadSpeed)}
            </span>
            <div className="flex-1 min-w-0 self-end pb-0.5">
              <Sparkline
                data={server.downloadSpeedHistory}
                color="#3b82f6"
                height={isMobile ? 16 : 20}
                fillOpacity={0.12}
              />
            </div>
          </div>
          <div className={cn(
            'flex items-center gap-1.5 sm:gap-2 rounded-lg',
            isMobile ? 'p-1.5' : 'p-2.5',
            'bg-emerald-500/8 border border-emerald-500/10'
          )}>
            <div className="p-1 rounded-md bg-emerald-500/15 flex-shrink-0">
              <ArrowUp className="w-3 h-3 text-emerald-500" />
            </div>
            <span className={cn(
              'font-bold text-emerald-500 font-mono whitespace-nowrap tabular-nums',
              isMobile ? 'text-xs' : 'text-sm'
            )}>
              {formatSpeed(server.uploadSpeed)}
            </span>
            <div className="flex-1 min-w-0 self-end pb-0.5">
              <Sparkline
                data={server.uploadSpeedHistory}
                color="#10b981"
                height={isMobile ? 16 : 20}
                fillOpacity={0.12}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-2 sm:mb-4">
          <div className={cn(
            'flex items-center justify-center rounded-lg',
            isMobile ? 'p-2' : 'p-3',
            'bg-red-500/8 border border-red-500/15 col-span-2'
          )}>
            <span className={cn(
              'font-semibold text-red-500/80',
              isMobile ? 'text-xs' : 'text-sm'
            )}>
              {t('server.offline')}
            </span>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className={cn(
        'gap-2 text-xs',
        isMobile ? 'hidden' : 'grid grid-cols-2'
      )}>
        <div className="flex flex-col">
          <span className="text-muted-foreground">{t('dashboard.downloaded')}</span>
          <span className="font-mono text-foreground">{formatBytes(server.totalDownloaded)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-muted-foreground">{t('dashboard.uploaded')}</span>
          <span className="font-mono text-foreground">{formatBytes(server.totalUploaded)}</span>
        </div>
      </div>

      {/* Footer */}
      <div className={cn(
        'items-center justify-between',
        isMobile ? 'hidden' : 'flex mt-4 pt-3 border-t',
        dividerBorderClass,
      )}>
        <span className="text-xs text-muted-foreground">
          {server.torrentsCount} {t('dashboard.torrentsCount')}
        </span>
        {isOnline && (
          <span className="text-xs text-muted-foreground">
            <span className="text-blue-500">{server.downloadingCount}↓</span>
            {' '}
            <span className="text-emerald-500">{server.seedingCount}↑</span>
          </span>
        )}
      </div>
    </div>
  );
}

export function ServerCards({ servers, selectedServerId, onServerChange, isMobile = false, isTablet = false }: ServerCardsProps) {
  const { t } = useI18n();
  const { backgroundImage } = useBackground();

  return (
    <div>
      <h2 className={cn(
        'font-semibold text-foreground mb-3 sm:mb-4 flex items-center gap-2 section-heading',
        isMobile ? 'text-xs' : 'text-sm'
      )}>
        {t('dashboard.serverOverview')}
      </h2>
      <div className={cn(
        'gap-3 sm:gap-4',
        isMobile 
          ? 'grid grid-cols-1 gap-2' 
          : isTablet 
            ? 'grid grid-cols-2' 
            : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      )}>
        {servers.map((server) => (
          <ServerCard 
            key={server.id} 
            server={server} 
            isSelected={server.id === selectedServerId}
            onClick={onServerChange ? () => onServerChange(server.id) : undefined}
            isMobile={isMobile}
            hasBackground={Boolean(backgroundImage)}
          />
        ))}
      </div>
    </div>
  );
}
