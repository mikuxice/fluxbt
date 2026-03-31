'use client';

import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/i18n-context';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FolderOpen, Search, Tag as TagIcon } from 'lucide-react';
import { useBackground } from '@/contexts/background-context';
import { getSurfaceBackgroundStyle } from '@/lib/surface-opacity';
import type { Category, Tag } from '@/lib/types';

export interface TransferFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  selectedTag: string;
  onTagChange: (tag: string) => void;
  categories: Category[];
  tags: Tag[];
  supportsTorrentMetadata: boolean;
  resultCount?: number;
}

export function TransferFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedTag,
  onTagChange,
  categories,
  tags,
  supportsTorrentMetadata,
  resultCount,
}: TransferFiltersProps) {
  const { t } = useI18n();
  const { backgroundImage } = useBackground();
  const chipSurfaceStyle = getSurfaceBackgroundStyle('background', Boolean(backgroundImage));
  const surfaceBorderClass = backgroundImage ? 'border-white/15' : 'border-border';

  const iconTriggerClass = (active: boolean) =>
    cn(
      'size-9 shrink-0',
      surfaceBorderClass,
      backgroundImage ? 'supports-backdrop-filter:backdrop-blur-xl' : 'bg-background',
      active && 'border-primary/60 bg-primary/10 text-primary',
    );

  return (
    <div
      data-transfer-filters
      className={cn(
        'shrink-0 border-b px-3 py-2.5 sm:px-4',
        backgroundImage ? 'border-white/10' : 'border-border/60',
      )}
    >
      <div className="flex flex-row flex-nowrap items-center gap-2 overflow-hidden sm:flex-wrap sm:gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-md">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t('transfers.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className={cn(
              'h-9 pl-9 text-sm',
              surfaceBorderClass,
              backgroundImage
                ? 'supports-backdrop-filter:backdrop-blur-xl'
                : 'bg-background',
            )}
            style={chipSurfaceStyle}
          />
        </div>

        {supportsTorrentMetadata && (
          <>
            <div className="flex shrink-0 items-center gap-1 sm:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className={iconTriggerClass(selectedCategory !== 'all')}
                    style={chipSurfaceStyle}
                    title={t('transfers.category')}
                    aria-label={t('transfers.category')}
                  >
                    <FolderOpen className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="max-h-64 min-w-44 overflow-y-auto">
                  <DropdownMenuRadioGroup value={selectedCategory} onValueChange={onCategoryChange}>
                    <DropdownMenuRadioItem value="all">
                      {t('transfers.allCategories')}
                    </DropdownMenuRadioItem>
                    {categories.map((cat) => (
                      <DropdownMenuRadioItem key={cat.id} value={cat.id}>
                        {cat.id === '__none__' ? t('addTorrent.noCategory') : cat.name}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className={iconTriggerClass(selectedTag !== 'all')}
                    style={chipSurfaceStyle}
                    title={t('transfers.tags')}
                    aria-label={t('transfers.tags')}
                  >
                    <TagIcon className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="max-h-64 min-w-44 overflow-y-auto">
                  <DropdownMenuRadioGroup value={selectedTag} onValueChange={onTagChange}>
                    <DropdownMenuRadioItem value="all">
                      {t('transfers.allTags')}
                    </DropdownMenuRadioItem>
                    {tags.map((tag) => (
                      <DropdownMenuRadioItem key={tag.id} value={tag.id}>
                        {tag.name}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="hidden min-w-0 flex-wrap items-center gap-2 sm:flex sm:shrink-0">
              <Select value={selectedCategory} onValueChange={onCategoryChange}>
                <SelectTrigger
                  className={cn(
                    'h-9 w-36 min-w-34 text-sm lg:w-36',
                    surfaceBorderClass,
                    backgroundImage
                      ? 'supports-backdrop-filter:backdrop-blur-xl'
                      : 'bg-background',
                  )}
                  style={chipSurfaceStyle}
                >
                  <SelectValue placeholder={t('transfers.category')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('transfers.allCategories')}</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.id === '__none__' ? t('addTorrent.noCategory') : cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedTag} onValueChange={onTagChange}>
                <SelectTrigger
                  className={cn(
                    'h-9 w-32 min-w-30 text-sm lg:w-32',
                    surfaceBorderClass,
                    backgroundImage
                      ? 'supports-backdrop-filter:backdrop-blur-xl'
                      : 'bg-background',
                  )}
                  style={chipSurfaceStyle}
                >
                  <SelectValue placeholder={t('transfers.tags')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('transfers.allTags')}</SelectItem>
                  {tags.map((tag) => (
                    <SelectItem key={tag.id} value={tag.id}>
                      {tag.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        {resultCount !== undefined && (
          <span className="hidden text-xs text-muted-foreground sm:ml-auto sm:inline-flex sm:shrink-0">
            {resultCount} {t('transfers.items')}
          </span>
        )}
      </div>
    </div>
  );
}
