import { motion } from 'motion/react';
import { STATUS_CONFIG } from '@/lib/status';
import { cn } from '@/lib/utils';
import type { WorkflowStatus } from '@/types';

interface StatusBadgeProps {
  status: WorkflowStatus;
  compact?: boolean;
  className?: string;
}

/**
 * Displays workflow state using BOTH color and icon (never color alone),
 * with a subtle animated transition when status updates.
 */
export function StatusBadge({ status, compact = false, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <motion.span
      key={status}
      initial={{ opacity: 0.75, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors duration-200',
        config.badgeClass,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{compact ? config.shortLabel : config.label}</span>
    </motion.span>
  );
}
