import { memo } from 'react';
import { BrowserIcon } from '@phosphor-icons/react';

interface BrowserSourcePreviewProps {
  name?: string;
  url?: string | null;
}

export const BrowserSourcePreview = memo(
  ({ name, url }: BrowserSourcePreviewProps) => (
    <div className="flex h-full w-full items-center justify-center rounded-md border border-dashed border-white/40 bg-slate-900/30 p-3 text-white">
      <div className="flex min-w-0 max-w-full flex-col items-center gap-1 text-center">
        <BrowserIcon size={28} weight="duotone" className="text-sky-300" />
        <span className="max-w-full truncate text-sm font-semibold">
          {name?.trim() || 'Browser Source'}
        </span>
        <span className="max-w-full truncate text-xs text-white/70">
          {url ?? 'No page set'}
        </span>
      </div>
    </div>
  )
);

BrowserSourcePreview.displayName = 'BrowserSourcePreview';
