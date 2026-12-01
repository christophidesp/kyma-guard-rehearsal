import clsx from 'clsx';
import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';

const variants = {
  'primary/small': 'bg-accent-fill text-white px-2.5 py-1 text-sm',
  'secondary/small': 'border border-grid-bright text-text-bright px-2.5 py-1 text-sm hover:bg-background-hover',
  'tertiary/small': 'text-text-dimmed px-2 py-1 text-sm hover:text-text-bright',
} as const;
type Variant = keyof typeof variants;

export function Button({ variant, children, onClick, type = 'button', disabled }: { variant: Variant; children: ReactNode; onClick?: () => void; type?: 'button' | 'submit'; disabled?: boolean }) {
  return <button type={type} onClick={onClick} disabled={disabled} className={clsx('inline-flex items-center gap-1.5 disabled:opacity-50', variants[variant])}>{children}</button>;
}

export function LinkButton({ variant, to, children }: { variant: Variant; to: string; children: ReactNode }) {
  return <Link to={to} className={clsx('inline-flex items-center gap-1.5', variants[variant])}>{children}</Link>;
}
