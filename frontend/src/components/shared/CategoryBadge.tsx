import { CATEGORY_CONFIG } from '@/lib/status';
import { cn } from '@/lib/utils';
import type { EventCategory } from '@/types';

interface CategoryBadgeProps {
  category: EventCategory;
  className?: string;
}

/**
 * Displays event category with BOTH a distinct semantic color and icon.
 */
export function CategoryBadge({ category, className }: CategoryBadgeProps) {
  const config = CATEGORY_CONFIG[category];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        config.badgeClass,
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
}
