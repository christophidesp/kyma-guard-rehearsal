import clsx from 'clsx';

export type RunStatus = 'completed' | 'failed' | 'executing' | 'queued' | 'canceled';
const tone: Record<RunStatus, string> = { completed: 'text-success', failed: 'text-error', executing: 'text-pending', queued: 'text-text-dimmed', canceled: 'text-text-faint' };
const label: Record<RunStatus, string> = { completed: 'Completed', failed: 'Failed', executing: 'Executing', queued: 'Queued', canceled: 'Canceled' };

export function RunStatusBadge({ status }: { status: RunStatus }) {
  return <span className={clsx('text-xs font-medium', tone[status])}>{label[status]}</span>;
}
