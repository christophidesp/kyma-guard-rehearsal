import clsx from 'clsx';
import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';

const variants = {
  bright: 'bg-background-bright',
  dimmed: 'bg-background-dimmed',
} as const;
export type TableVariant = keyof typeof variants;

export function Table({ variant = 'bright', children, className }: { variant?: TableVariant; children: ReactNode; className?: string }) {
  return (
    <div className={clsx('overflow-x-auto border border-grid-bright', className)}>
      <table className={clsx('w-full border-collapse text-sm', variants[variant])}>{children}</table>
    </div>
  );
}

export function TableHeader({ children }: { children: ReactNode }) {
  return <thead className="border-b border-grid-bright text-text-dimmed">{children}</thead>;
}

export function TableBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-grid-bright">{children}</tbody>;
}

export function TableRow({ children, to }: { children: ReactNode; to?: string }) {
  return <tr className={clsx('text-text-bright', to && 'hover:bg-background-hover')}>{children}</tr>;
}

export type SortDirection = 'asc' | 'desc' | null;

/** A column header. Sortable columns take onSort and show the current direction. */
export function TableHeaderCell({ children, sortable, sortDirection = null, onSort, alignment = 'left', width, onResize }: {
  children: ReactNode; sortable?: boolean; sortDirection?: SortDirection; onSort?: () => void; alignment?: 'left' | 'right';
  width?: number; onResize?: (width: number) => void;
}) {
  const label = <>{children}{sortable && <span aria-hidden className="ml-1 text-text-faint">{sortDirection === 'asc' ? '↑' : sortDirection === 'desc' ? '↓' : '↕'}</span>}</>;
  return (
    <th scope="col" style={width ? { width } : undefined} aria-sort={sortDirection === 'asc' ? 'ascending' : sortDirection === 'desc' ? 'descending' : undefined}
      className={clsx('px-3 py-2 font-medium', alignment === 'right' ? 'text-right' : 'text-left')}>
      {sortable ? <button type="button" onClick={onSort} className="hover:text-text-bright">{label}</button> : label}
      {onResize && <span role="separator" className="ml-2 inline-block h-4 w-1 cursor-col-resize bg-grid-bright" onMouseDown={(e) => { const x = e.clientX; const w = width ?? 160; const move = (m: MouseEvent) => onResize(Math.max(80, w + m.clientX - x)); window.addEventListener('mousemove', move); window.addEventListener('mouseup', () => window.removeEventListener('mousemove', move), { once: true }); }} />}
    </th>
  );
}

export function TableCell({ children, to, alignment = 'left' }: { children: ReactNode; to?: string; alignment?: 'left' | 'right' }) {
  return (
    <td className={clsx('px-3 py-2', alignment === 'right' && 'text-right')}>
      {to ? <Link to={to} className="block">{children}</Link> : children}
    </td>
  );
}

/** The last cell of a row: its actions, in a menu. */
export function TableCellMenu({ children, label = 'Actions' }: { children: ReactNode; label?: string }) {
  return (
    <td className="w-10 px-2 py-2 text-right">
      <details className="relative inline-block">
        <summary aria-label={label} className="cursor-pointer list-none px-1 text-text-dimmed hover:text-text-bright">⋯</summary>
        <div className="absolute right-0 z-10 mt-1 min-w-40 border border-grid-bright bg-background-raised py-1">{children}</div>
      </details>
    </td>
  );
}

export function TableBlankRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return <tr><td colSpan={colSpan} className="px-3 py-8 text-center text-text-dimmed">{children}</td></tr>;
}
