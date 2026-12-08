import clsx from 'clsx';
import { type ReactNode } from 'react';

const variants = { base: 'text-sm text-text-bright', 'small/dimmed': 'text-xs text-text-dimmed' } as const;

export function Paragraph({ variant = 'base', children }: { variant?: keyof typeof variants; children: ReactNode }) {
  return <p className={clsx(variants[variant])}>{children}</p>;
}

const header2Tones = { default: 'text-text-bright', warning: 'text-warning' } as const;

export function Header2({ tone = 'default', children }: { tone?: keyof typeof header2Tones; children: ReactNode }) {
  return <h2 className={clsx('text-base font-medium', header2Tones[tone])}>{children}</h2>;
}
