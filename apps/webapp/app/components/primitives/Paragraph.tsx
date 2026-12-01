import clsx from 'clsx';
import { type ReactNode } from 'react';

const variants = { base: 'text-sm text-text-bright', 'small/dimmed': 'text-xs text-text-dimmed' } as const;

export function Paragraph({ variant = 'base', children }: { variant?: keyof typeof variants; children: ReactNode }) {
  return <p className={clsx(variants[variant])}>{children}</p>;
}

export function Header2({ children }: { children: ReactNode }) {
  return <h2 className="text-base font-medium text-text-bright">{children}</h2>;
}
