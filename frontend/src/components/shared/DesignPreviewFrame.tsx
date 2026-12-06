import { useEffect, useState } from 'react';
import { FileImage } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DesignPreviewFrameProps {
  src?: string;
  alt: string;
  format?: string;
  eventTitle?: string;
  className?: string;
}

/**
 * Renders creative submission artwork with an explicit, labeled
 * "Preview unavailable" state if an image fails to load or is missing.
 */
export function DesignPreviewFrame({
  src,
  alt,
  format,
  eventTitle,
  className,
}: DesignPreviewFrameProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center gap-2 bg-muted/60 px-6 py-8 text-center border-b',
          className
        )}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-lg border bg-card text-muted-foreground shadow-xs">
          <FileImage className="h-5 w-5" />
        </div>
        <div className="space-y-0.5">
          <p className="font-display text-sm font-semibold text-foreground">Preview unavailable</p>
          <p className="text-xs text-muted-foreground">
            {eventTitle ? `${eventTitle} · ` : ''}
            <span className="font-mono">{format ?? 'Creative asset'}</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('relative overflow-hidden bg-muted/50 border-b', className)}>
      <img
        src={src}
        alt={alt}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
      {format && (
        <span className="absolute bottom-2.5 right-2.5 rounded-md border border-white/15 bg-black/70 px-2 py-0.5 font-mono text-[10px] font-medium text-white backdrop-blur-sm">
          {format}
        </span>
      )}
    </div>
  );
}
