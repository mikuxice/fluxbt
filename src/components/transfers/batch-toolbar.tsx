'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useI18n } from '@/contexts/i18n-context';
import { cn } from '@/lib/utils';
import type { Category, Tag } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Pause,
  Play,
  Trash2,
  FolderOpen,
  Tags,
  X,
  CheckSquare,
  MoreHorizontal,
  ArrowDown,
  ArrowUp,
} from 'lucide-react';

export type BatchAction = 'pause' | 'resume' | 'delete' | 'setCategory' | 'setTags';

interface BatchToolbarProps {
  selectedCount: number;
  onAction: (action: BatchAction, options?: { deleteFiles?: boolean; category?: string; tags?: string[] }) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onSelectByStatus: (status: 'downloading' | 'seeding') => void;
  categories: Category[];
  tags: Tag[];
  isMobile?: boolean;
  showCategoryAction?: boolean;
}

export function BatchToolbar({
  selectedCount,
  onAction,
  onSelectAll,
  onDeselectAll,
  onSelectByStatus,
  categories,
  tags,
  isMobile = false,
  showCategoryAction = true,
}: BatchToolbarProps) {
  const { t } = useI18n();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteFiles, setDeleteFiles] = useState(false);

  const handleDelete = useCallback(() => {
    onAction('delete', { deleteFiles });
    setDeleteDialogOpen(false);
    setDeleteFiles(false);
  }, [onAction, deleteFiles]);

  const handleCategoryChange = useCallback((value: string) => {
    onAction('setCategory', { category: value === '__clear__' ? '' : value });
  }, [onAction]);

  const handleTagChange = useCallback((value: string) => {
    onAction('setTags', { tags: [value] });
  }, [onAction]);

  if (isMobile) {
    return (
      <>
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur-md px-3 py-2 safe-area-pb"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={onDeselectAll}>
                <X className="w-4 h-4" />
              </Button>
              <span className="text-xs font-medium truncate">
                {t('batch.selected').replace('{count}', String(selectedCount))}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onAction('pause')}>
                <Pause className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onAction('resume')}>
                <Play className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive"
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={onSelectAll}>
                    <CheckSquare className="w-4 h-4 mr-2" />
                    {t('batch.selectAll')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onSelectByStatus('downloading')}>
                    <ArrowDown className="w-4 h-4 mr-2" />
                    {t('batch.selectAllDownloading')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onSelectByStatus('seeding')}>
                    <ArrowUp className="w-4 h-4 mr-2" />
                    {t('batch.selectAllSeeding')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </motion.div>

        <DeleteConfirmDialog
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          count={selectedCount}
          deleteFiles={deleteFiles}
          onDeleteFilesChange={setDeleteFiles}
          onConfirm={handleDelete}
          t={t}
        />
      </>
    );
  }

  return (
    <>
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: 'auto', opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="overflow-hidden border-b border-border"
      >
        <div className="flex items-center gap-3 px-4 py-2 bg-primary/5 border-l-2 border-l-primary">
          {/* Left: selection info */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onDeselectAll}>
              <X className="w-3.5 h-3.5" />
            </Button>
            <span className="text-xs font-medium whitespace-nowrap">
              {t('batch.selected').replace('{count}', String(selectedCount))}
            </span>
          </div>

          <div className="h-4 w-px bg-border" />

          {/* Quick-select buttons */}
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={onSelectAll}>
              {t('batch.selectAll')}
            </Button>
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => onSelectByStatus('downloading')}>
              {t('batch.selectAllDownloading')}
            </Button>
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => onSelectByStatus('seeding')}>
              {t('batch.selectAllSeeding')}
            </Button>
          </div>

          <div className="flex-1" />

          {/* Right: action buttons */}
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => onAction('pause')}>
              <Pause className="w-3.5 h-3.5" />
              {t('batch.pause')}
            </Button>
            <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => onAction('resume')}>
              <Play className="w-3.5 h-3.5" />
              {t('batch.resume')}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs gap-1 text-destructive hover:text-destructive"
              onClick={() => setDeleteDialogOpen(true)}
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t('batch.delete')}
            </Button>

            {showCategoryAction && categories.length > 0 && (
              <Select onValueChange={handleCategoryChange}>
                <SelectTrigger className="h-7 w-auto min-w-[120px] text-xs">
                  <FolderOpen className="w-3.5 h-3.5 mr-1" />
                  <SelectValue placeholder={t('batch.setCategory')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__clear__">—</SelectItem>
                  {categories
                    .filter((c) => c.id !== '__none__')
                    .map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                </SelectContent>
              </Select>
            )}

            {tags.length > 0 && (
              <Select onValueChange={handleTagChange}>
                <SelectTrigger className="h-7 w-auto min-w-[100px] text-xs">
                  <Tags className="w-3.5 h-3.5 mr-1" />
                  <SelectValue placeholder={t('batch.setTags')} />
                </SelectTrigger>
                <SelectContent>
                  {tags.map((tag) => (
                    <SelectItem key={tag.id} value={tag.name}>{tag.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
      </motion.div>

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        count={selectedCount}
        deleteFiles={deleteFiles}
        onDeleteFilesChange={setDeleteFiles}
        onConfirm={handleDelete}
        t={t}
      />
    </>
  );
}

function DeleteConfirmDialog({
  open,
  onOpenChange,
  count,
  deleteFiles,
  onDeleteFilesChange,
  onConfirm,
  t,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  count: number;
  deleteFiles: boolean;
  onDeleteFilesChange: (v: boolean) => void;
  onConfirm: () => void;
  t: (key: string) => string;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t('batch.confirmDelete').replace('{count}', String(count))}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t('batch.confirmDeleteDesc')}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex items-center gap-2 py-2">
          <Checkbox
            id="delete-files"
            checked={deleteFiles}
            onCheckedChange={(checked) => onDeleteFilesChange(checked === true)}
          />
          <label htmlFor="delete-files" className="text-sm cursor-pointer">
            {t('batch.deleteFiles')}
          </label>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>{t('batch.cancel')}</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={cn('bg-destructive text-white hover:bg-destructive/90')}
          >
            {t('batch.confirm')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
