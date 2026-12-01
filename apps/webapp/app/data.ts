import type { RunStatus } from './components/primitives/Badge';

export interface Run { id: string; task: string; status: RunStatus; startedAt: string; durationMs: number; machine: string }
export interface Task { id: string; file: string; runs24h: number; failures24h: number; queue: string }

const tasks = ['send-welcome-email', 'sync-stripe-invoices', 'generate-report', 'resize-image', 'nightly-cleanup'];
const statuses: RunStatus[] = ['completed', 'completed', 'failed', 'executing', 'completed', 'queued', 'canceled'];

export const runs: Run[] = Array.from({ length: 42 }, (_, i) => ({
  id: `run_${(9100 + i).toString(36)}${i}`,
  task: tasks[i % tasks.length],
  status: statuses[i % statuses.length],
  startedAt: new Date(Date.UTC(2026, 11, 1, 9, 0) - i * 7 * 60_000).toISOString(),
  durationMs: 800 + ((i * 7919) % 64000),
  machine: i % 3 === 0 ? 'small-2x' : 'small-1x',
}));

export const taskList: Task[] = tasks.map((t, i) => ({
  id: t, file: `src/trigger/${t}.ts`, runs24h: 120 - i * 17, failures24h: i === 2 ? 9 : i, queue: i % 2 ? 'default' : 'emails',
}));

export const formatDuration = (ms: number) => (ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`);
export const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
