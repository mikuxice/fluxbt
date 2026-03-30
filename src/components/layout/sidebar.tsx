'use client';

import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/i18n-context';
import { useBackground } from '@/contexts/background-context';
import { usePreferences } from '@/contexts/preferences-context';
import { getSurfaceBackgroundStyle } from '@/lib/surface-opacity';
import { formatServerVersion } from '@/lib/formatters';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Server,
  LayoutDashboard,
  Download,
  Upload,
  Pause,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  List,
  Menu,
  X,
  Plus,
  Pencil,
} from 'lucide-react';
import { StatusFilter, TorrentStatus, Torrent, ServerStats } from '@/lib/types';
import { useState } from 'react';
import { ServerDialog, ServerConfig } from '@/components/servers/server-dialog';
import { AnimatePresence, motion } from 'framer-motion';

interface SidebarProps {
  servers: ServerStats[];
  torrents: Torrent[];
  activeFilter: StatusFilter | null;
  onFilterChange: (filter: StatusFilter) => void;
  onDashboardClick: () => void;
  isDashboard: boolean;
  selectedServerId?: string;
  onServerChange?: (serverId: string) => void;
  onSaveServer?: (server: ServerConfig) => Promise<void> | void;
  onDeleteServer?: (serverId: string) => Promise<void> | void;
  // Mobile sheet state
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  // Tablet collapse state
  isCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}

const statusIcons: Record<TorrentStatus, React.ElementType> = {
  downloading: Download,
  seeding: Upload,
  paused: Pause,
  error: AlertCircle,
};

const statusColors: Record<TorrentStatus, string> = {
  downloading: 'text-blue-500',
  seeding: 'text-emerald-500',
  paused: 'text-slate-500',
  error: 'text-red-500',
};

function SidebarContent({
  servers,
  torrents,
  activeFilter,
  onFilterChange,
  onDashboardClick,
  isDashboard,
  selectedServerId,
  onServerChange,
  onSaveServer,
  onDeleteServer,
  isCollapsed = false,
  onCollapsedChange,
  onOpenChange,
}: SidebarProps & {
  isCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  onOpenChange?: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const { backgroundImage } = useBackground();
  const { hideServerAddress } = usePreferences();
  const [serverDropdownOpen, setServerDropdownOpen] = useState(false);
  const [serverDialogOpen, setServerDialogOpen] = useState(false);
  const [editingServer, setEditingServer] = useState<ServerConfig | null>(null);
  const sidebarSurfaceStyle = getSurfaceBackgroundStyle('sidebar', Boolean(backgroundImage));
  const cardSurfaceStyle = getSurfaceBackgroundStyle('card', Boolean(backgroundImage));
  const sidebarBorderClass = backgroundImage ? 'border-white/10' : 'border-sidebar-border';
  const panelBorderClass = backgroundImage ? 'border-white/15' : 'border-border';

  const statuses: TorrentStatus[] = ['downloading', 'seeding', 'paused', 'error'];

  const getCount = (status: TorrentStatus | 'all'): number => {
    if (status === 'all') return torrents.length;
    return torrents.filter((t) => t.status === status).length;
  };

  const selectedServer = servers.find((server) => server.id === selectedServerId)
    ?? servers.find((server) => server.status === 'online')
    ?? servers[0]
    ?? null;

  const handleServerSelect = (serverId: string) => {
    onServerChange?.(serverId);
    setServerDropdownOpen(false);
  };

  const handleAddServer = () => {
    setEditingServer(null);
    setServerDialogOpen(true);
    setServerDropdownOpen(false);
  };

  const handleEditServer = (server: ServerStats) => {
    setEditingServer({
      id: server.id,
      name: server.name,
      type: server.type,
      host: server.host,
      port: server.port,
      username: server.username,
      password: '',
    });
    setServerDialogOpen(true);
    setServerDropdownOpen(false);
  };

  const handleSaveServer = async (server: ServerConfig) => {
    await onSaveServer?.(server);
    setServerDialogOpen(false);
    setEditingServer(null);
  };

  const handleDeleteServer = async (serverId: string) => {
    await onDeleteServer?.(serverId);
    setServerDialogOpen(false);
    setEditingServer(null);
  };

  const handleNavClick = (callback: () => void) => {
    callback();
    // Close mobile sheet after navigation
    onOpenChange?.(false);
  };

  // Single unified sidebar with transitions
  return (
    <>
      <aside 
        className={cn(
          'flex-shrink-0 border-r flex flex-col h-full',
          sidebarBorderClass,
          backgroundImage ? 'backdrop-blur-xl supports-[backdrop-filter]:backdrop-blur-xl' : 'bg-sidebar',
          'transition-all duration-200 ease-in-out',
          isCollapsed ? 'w-16' : 'w-56'
        )}
        style={sidebarSurfaceStyle}
      >
        {/* Brand Section */}
        <div className={cn(
          'h-14 border-b flex items-center px-3',
          sidebarBorderClass,
          isCollapsed ? 'justify-center' : ''
        )}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 overflow-hidden flex-shrink-0">
              <Image
                src="/logo.svg"
                alt="FluxBT logo"
                width={32}
                height={32}
                priority
                className="h-8 w-8"
              />
            </div>
            <div className={cn(
              'transition-all duration-200',
              isCollapsed ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'
            )}>
              <h1 className="text-sm font-bold text-sidebar-foreground whitespace-nowrap tracking-tight">
                {t('app.name')}
              </h1>
              <p className="text-[11px] text-muted-foreground whitespace-nowrap">{t('app.subtitle')}</p>
            </div>
          </div>
        </div>

        {/* Server Selector - only show when expanded */}
        <div className={cn(
          'mx-2 mt-3 transition-opacity duration-200',
          isCollapsed ? 'opacity-0 h-0 overflow-hidden' : 'opacity-100'
        )}>
          {selectedServer ? (
            <button
              onClick={() => setServerDropdownOpen(!serverDropdownOpen)}
              className={cn(
                'w-full px-3 py-2.5 rounded-lg border text-left',
                'transition-all duration-200',
                backgroundImage ? 'backdrop-blur-xl supports-[backdrop-filter]:backdrop-blur-xl' : 'bg-card',
                selectedServer.status === 'online'
                  ? 'border-emerald-500/30 hover:border-emerald-500/50'
                  : 'border-red-500/30 hover:border-red-500/50',
                'card-highlight hover-lift'
              )}
              style={cardSurfaceStyle}
            >
              <div className="flex items-center gap-2 mb-1">
                <div className={cn(
                  'w-2 h-2 rounded-full flex-shrink-0',
                  selectedServer.status === 'online'
                    ? 'bg-emerald-500 status-dot-active'
                    : 'bg-red-500'
                )} />
                <span className="text-sm font-semibold text-card-foreground truncate">
                  {selectedServer.name}
                </span>
                <ChevronDown className={cn(
                  'w-3.5 h-3.5 text-muted-foreground ml-auto transition-transform duration-200 flex-shrink-0',
                  serverDropdownOpen && 'rotate-180'
                )} />
              </div>
              <div className="flex items-center gap-2 pl-4">
                <span className={cn(
                  'text-[11px] text-muted-foreground font-mono truncate',
                  hideServerAddress && 'blur-[3px] hover:blur-none transition-[filter] duration-200 select-none hover:select-auto'
                )}>
                  {selectedServer.host}:{selectedServer.port}
                </span>
              </div>
            </button>
          ) : (
            <button
              onClick={handleAddServer}
              className={cn(
                'w-full px-3 py-3 rounded-lg border-2 text-left text-sm font-medium text-card-foreground',
                backgroundImage ? 'backdrop-blur-xl supports-[backdrop-filter]:backdrop-blur-xl' : 'bg-card',
                'border-dashed border-primary/40 hover:border-primary/60 transition-colors',
              )}
              style={cardSurfaceStyle}
            >
              {t('serverDialog.addServer')}
            </button>
          )}

          {/* Server Dropdown */}
          <AnimatePresence>
            {serverDropdownOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div
                className={cn(
                    'mt-2 border rounded-lg',
                    panelBorderClass,
                    backgroundImage ? 'backdrop-blur-xl supports-[backdrop-filter]:backdrop-blur-xl' : 'bg-card',
                  )}
                  style={cardSurfaceStyle}
                >
                  {servers.map((server) => (
                    <div
                      key={server.id}
                      className={cn(
                        'flex items-center text-xs hover:bg-accent transition-colors',
                        server.id === selectedServer?.id && 'bg-accent/50'
                      )}
                    >
                      <button
                        onClick={() => handleServerSelect(server.id)}
                        className="flex-1 p-2 flex items-center gap-2 text-left"
                      >
                        <span
                          className={cn(
                            'w-2 h-2 rounded-full flex-shrink-0',
                            server.status === 'online' ? 'bg-emerald-500' : 'bg-red-500'
                          )}
                        />
                        <span className="flex-1 truncate">{server.name}</span>
                      </button>
                      <button
                        onClick={() => handleEditServer(server)}
                        className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {/* Add Server Button */}
                  <button
                    onClick={handleAddServer}
                    className={cn(
                      'w-full p-2 text-left text-xs hover:bg-accent transition-colors',
                      'flex items-center gap-2 border-t text-primary',
                      panelBorderClass,
                    )}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t('serverDialog.addServer')}</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Server indicator when collapsed */}
        {isCollapsed && selectedServer && (
          <div className="p-2 flex justify-center">
            <div className={cn(
              'w-8 h-8 rounded-lg flex items-center justify-center',
              selectedServer.status === 'online' ? 'bg-emerald-500/20' : 'bg-red-500/20'
            )}>
              <Server className={cn(
                'w-4 h-4',
                selectedServer.status === 'online' ? 'text-emerald-500' : 'text-red-500'
              )} />
            </div>
          </div>
        )}

        {/* Navigation */}
        <ScrollArea className="flex-1 px-2 py-3">
          <div className="space-y-0.5">
            <Button
              variant="ghost"
              onClick={() => handleNavClick(onDashboardClick)}
              className={cn(
                isCollapsed ? 'w-full justify-center' : 'w-full justify-start gap-2.5',
                'h-9 text-sm rounded-lg relative',
                isDashboard
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground'
              )}
            >
              {isDashboard && !isCollapsed && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-primary" />
              )}
              <LayoutDashboard className={cn('w-4 h-4 flex-shrink-0', isDashboard && 'text-primary')} />
              {!isCollapsed && <span>{t('navigation.dashboard')}</span>}
            </Button>
          </div>

          <Separator className="my-3 opacity-50" />

          {/* Status Section */}
          <div className="space-y-0.5">
            {!isCollapsed && (
              <p className="text-[10px] font-semibold text-muted-foreground/70 uppercase tracking-widest px-2 mb-2">
                {t('navigation.status')}
              </p>
            )}

            {/* All */}
            <Button
              variant="ghost"
              onClick={() => handleNavClick(() => onFilterChange('all'))}
              className={cn(
                isCollapsed ? 'w-full justify-center' : 'w-full justify-between',
                'h-9 text-sm rounded-lg relative',
                activeFilter === 'all'
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground'
              )}
            >
              {activeFilter === 'all' && !isCollapsed && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-primary" />
              )}
              <div className={cn('flex items-center', isCollapsed ? '' : 'gap-2.5')}>
                <List className={cn('w-4 h-4 flex-shrink-0', activeFilter === 'all' ? 'text-primary' : 'text-muted-foreground')} />
                {!isCollapsed && <span>{t('status.all')}</span>}
              </div>
              {!isCollapsed && (
                <Badge variant="secondary" className="h-5 min-w-[1.5rem] justify-center px-1.5 text-[10px] font-semibold flex-shrink-0">
                  {getCount('all')}
                </Badge>
              )}
            </Button>

            {/* Status Filters */}
            {statuses.map((status) => {
              const Icon = statusIcons[status];
              const count = getCount(status);
              const isActive = activeFilter === status;

              return (
                <Button
                  key={status}
                  variant="ghost"
                  onClick={() => handleNavClick(() => onFilterChange(status))}
                  className={cn(
                    isCollapsed ? 'w-full justify-center' : 'w-full justify-between',
                    'h-9 text-sm rounded-lg relative',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground'
                  )}
                >
                  {isActive && !isCollapsed && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-primary" />
                  )}
                  <div className={cn('flex items-center', isCollapsed ? '' : 'gap-2.5')}>
                    <Icon className={cn('w-4 h-4 flex-shrink-0', statusColors[status])} />
                    {!isCollapsed && <span>{t(`status.${status}`)}</span>}
                  </div>
                  {!isCollapsed && (
                    <Badge variant="secondary" className="h-5 min-w-[1.5rem] justify-center px-1.5 text-[10px] font-semibold flex-shrink-0">
                      {count}
                    </Badge>
                  )}
                </Button>
              );
            })}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className={cn('p-3 border-t', sidebarBorderClass)}>
          {!isCollapsed ? (
            <p className="text-[11px] text-muted-foreground/60 text-center font-mono">
              {selectedServer ? formatServerVersion(selectedServer.version) : t('server.connecting')}
            </p>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onCollapsedChange?.(false)}
              className="w-full h-8 text-muted-foreground hover:text-foreground"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </aside>

      {/* Server Dialog */}
      <ServerDialog
        open={serverDialogOpen}
        onOpenChange={setServerDialogOpen}
        server={editingServer}
        onSave={handleSaveServer}
        onDelete={handleDeleteServer}
      />
    </>
  );
}

// Mobile Sidebar (Sheet)
export function MobileSidebar({ 
  isOpen, 
  onOpenChange, 
  ...props 
}: SidebarProps) {
  const { backgroundImage } = useBackground();
  const sidebarSurfaceStyle = getSurfaceBackgroundStyle('sidebar', Boolean(backgroundImage));
  const sidebarBorderClass = backgroundImage ? 'border-white/10' : 'border-sidebar-border';

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className={cn(
          'p-0 w-56',
          sidebarBorderClass,
          backgroundImage ? 'backdrop-blur-xl supports-[backdrop-filter]:backdrop-blur-xl' : 'bg-sidebar',
        )}
        style={sidebarSurfaceStyle}
      >
        <SheetHeader className="sr-only">
          <SheetTitle>Navigation Menu</SheetTitle>
        </SheetHeader>
        <SidebarContent
          {...props}
          onOpenChange={onOpenChange}
        />
      </SheetContent>
    </Sheet>
  );
}

// Desktop Sidebar (with collapse)
export function DesktopSidebar({ 
  isCollapsed, 
  ...props 
}: SidebarProps & {
  isCollapsed: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}) {
  return (
    <SidebarContent
      {...props}
      isCollapsed={isCollapsed}
    />
  );
}

// Main Sidebar export with responsive behavior
export function Sidebar({
  servers,
  torrents,
  activeFilter,
  onFilterChange,
  onDashboardClick,
  isDashboard,
  selectedServerId,
  onServerChange,
  isOpen,
  onOpenChange,
  isCollapsed,
  onCollapsedChange,
}: SidebarProps & {
  isCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}) {
  return (
    <SidebarContent
      servers={servers}
      torrents={torrents}
      activeFilter={activeFilter}
      onFilterChange={onFilterChange}
      onDashboardClick={onDashboardClick}
      isDashboard={isDashboard}
      selectedServerId={selectedServerId}
      onServerChange={onServerChange}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isCollapsed={isCollapsed}
      onCollapsedChange={onCollapsedChange}
    />
  );
}
